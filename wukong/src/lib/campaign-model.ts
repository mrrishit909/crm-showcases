/**
 * Scripted campaign scenarios for the product tour. This is a model of rules documented in apps/09-wukong/README.md, not the app and not a
 * backend: the clock is virtual and every frame is precomputed here. The tour campaign uses four of the engine's step types (wait, condition,
 * email, task); the seeded app campaign "Trade fair welcome" has wait, email, wait until a local time, task.
 */
export const STAGES = ['Enroll', 'Wait', 'Check', 'Email', 'Task', 'Done'] as const;
export type PState = 'active' | 'cancelled' | 'dead' | 'done';
export interface Person { stage: number; st: PState }
export interface Job { who: string; step: string; status: 'queued' | 'running' | 'succeeded' | 'cancelled' | 'dead letter'; attempts?: number; note?: string }
export interface Snap { people: Record<string, Person>; jobs: Job[]; outbox: string[]; tasks: string[]; suppressed: string[] }
export interface Frame extends Snap { at: string; title: string; text: string; action: string; tone: 'ok' | 'stop' | 'warn' }
export interface Scenario { id: string; label: string; blurb: string; frames: Frame[] }

const FOUR = ['Amélie Fontaine', 'Matteo Ricci', 'Åsa Öberg', 'Zoë Kowalski'];
const mail = (n: string) => `${n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(' ', '.')}@example.test`;

function sim(cast: string[]) {
  const s: Snap = { people: Object.fromEntries(cast.map((n) => [n, { stage: 1, st: 'active' as PState }])), jobs: [], outbox: [], tasks: [], suppressed: [] };
  const frames: Frame[] = [];
  const f = (at: string, title: string, action: string, text: string, tone: Frame['tone'], mut: (s: Snap) => void) => {
    mut(s);
    frames.push({ at, title, action, text, tone, ...structuredClone(s) });
  };
  const all = (stage: number, step: string, status: Job['status'], attempts = 0) => (x: Snap) => {
    cast.forEach((n) => { if (x.people[n].st === 'active') x.people[n].stage = stage; });
    x.jobs = cast.filter((n) => x.people[n].st === 'active').map((who) => ({ who, step, status, attempts }));
  };
  return { cast, s, f, frames, all };
}
type Sim = ReturnType<typeof sim>;

const enroll = (m: Sim, text: string) =>
  m.f('T+0', 'Enroll', 'Enroll the segment', text, 'ok', m.all(1, 'Wait 1 minute', 'queued'));
const wait = (m: Sim) =>
  m.f('T+1 min', 'Wait elapses', 'Let the wait elapse', 'The worker claims each due wait job with a lease, runs it and schedules the next step. The web app is not involved.', 'ok', m.all(2, 'Check condition', 'queued'));
const check = (m: Sim) =>
  m.f('T+1 min', 'Condition', 'Run the condition step', 'A condition step decides to continue, finish or skip. Here it continues, so the email job is queued.', 'ok', m.all(3, 'Send email', 'queued'));
const finishTasks = (m: Sim, text: string) =>
  m.f('T+1 min', 'Task and finish', 'Run the task step', text, 'ok', (x) => {
    m.cast.forEach((n) => {
      if (x.people[n].st !== 'active') return;
      x.people[n].stage = 5;
      x.people[n].st = 'done';
      x.tasks.push(`Call ${n} about the trade fair demo`);
    });
    x.jobs = m.cast.filter((n) => x.people[n].st === 'done').map((who) => ({ who, step: 'Create follow-up task', status: 'succeeded' as const, attempts: 1 }));
  });
const sendAll = (x: Snap, cast: string[]) => {
  cast.forEach((n) => { if (x.people[n].st === 'active') { x.people[n].stage = 4; x.outbox.push(`To ${mail(n)}: Nice to meet you`); } });
  x.jobs = cast.filter((n) => x.people[n].st === 'active').map((who) => ({ who, step: 'Send email', status: 'succeeded' as const, attempts: 1 }));
};

function clean(): Scenario {
  const m = sim(FOUR);
  enroll(m, 'The segment matches 6 leads and 4 can be emailed. Two are skipped and the count says so: one withdrew consent, one has no consent record. The four others each get a durable job.');
  wait(m); check(m);
  m.f('T+1 min', 'Email', 'Run the email step', 'Before every send the worker re-reads the enrollment, the campaign, the consent and the suppression list. All four still pass, so four plain-text emails go to the local mail sink.', 'ok', (x) => sendAll(x, FOUR));
  finishTasks(m, 'One follow-up task per person and step (a unique key makes a second one impossible). The enrollments finish and the run history stays.');
  return { id: 'clean', label: 'Clean run', blurb: 'Four consented contacts go through every step.', frames: m.frames };
}

function unsub(): Scenario {
  const m = sim(FOUR);
  enroll(m, 'Same segment, same four people. Each one has an email address that ends in .test: the app never contacts real people.');
  wait(m); check(m);
  m.f('T+1 min', 'Unsubscribe', 'Matteo confirms his unsubscribe link', 'Matteo opens the signed unsubscribe link from an earlier email of ours and confirms (a plain visit changes nothing; staff can also record an unsubscribe). His address lands on the suppression list, his enrollment is cancelled and his queued email job is cancelled with it.', 'stop', (x) => {
    x.people['Matteo Ricci'] = { stage: 3, st: 'cancelled' };
    x.jobs = x.jobs.map((j) => (j.who === 'Matteo Ricci' ? { ...j, status: 'cancelled' as const, note: 'cancelled by unsubscribe' } : j));
    x.suppressed.push(mail('Matteo Ricci'));
  });
  m.f('T+1 min', 'Email', 'Let the worker run the email step', 'The worker sends three emails. Matteo gets none. Even if his withdrawal had arrived behind the engine’s back and left the job queued, the re-read of consent and suppression before the send would have stopped it.', 'stop', (x) => sendAll(x, FOUR));
  finishTasks(m, 'Three follow-up tasks. There is no task for Matteo: his enrollment ended when he unsubscribed, and he can never be enrolled again.');
  return { id: 'unsub', label: 'Unsubscribe first', blurb: 'A contact unsubscribes while their email is queued: the send does not happen.', frames: m.frames };
}

function dead(): Scenario {
  const m = sim(['Åsa Öberg']);
  const A = 'Åsa Öberg';
  enroll(m, 'One contact this time, so the retry ladder is easy to read.');
  wait(m); check(m);
  const fail = (at: string, n: number, due: string) =>
    m.f(at, `Attempt ${n} fails`, n === 1 ? 'Let the worker try to send' : 'Let the backoff pass', `The mail server cannot be reached (an illustrative outage). The attempt is recorded in the run history and the job goes back to the queue, due in ${due}. Nothing is sent.`, 'warn', (x) => {
      x.jobs = [{ who: A, step: 'Send email', status: 'queued', attempts: n, note: `retry in ${due}` }];
    });
  fail('T+1 min', 1, '30 s');
  fail('T+1 min 30 s', 2, '2 min');
  fail('T+3 min 30 s', 3, '10 min');
  fail('T+13 min 30 s', 4, '1 h');
  m.f('T+1 h 13 min 30 s', 'Dead letter', 'Let the last backoff pass', 'The fifth failure is a dead letter. The job stops retrying, the enrollment stays where it is and the Jobs page shows it for a manager to retry or cancel.', 'stop', (x) => {
    x.people[A] = { stage: 3, st: 'dead' };
    x.jobs = [{ who: A, step: 'Send email', status: 'dead letter', attempts: 5, note: 'five failed attempts' }];
  });
  m.f('later', 'Manager retry', 'A manager retries the dead letter', 'The mail server is back. The retry sends the email (attempts are numbered so a retry never collides with the failed ones) and the sequence carries on.', 'ok', (x) => {
    x.people[A] = { stage: 4, st: 'active' };
    x.outbox.push(`To ${mail(A)}: Nice to meet you`);
    x.jobs = [{ who: A, step: 'Send email', status: 'succeeded', note: 'sent after manager retry' }];
  });
  finishTasks(m, 'The follow-up task is created once and the enrollment finishes.');
  return { id: 'dead', label: 'Retry and dead letter', blurb: 'Five failures with backoff, then a dead letter a manager can retry.', frames: m.frames };
}

function restart(after: boolean): Scenario {
  const m = sim(['Åsa Öberg']);
  const A = 'Åsa Öberg';
  const job = (status: Job['status'], attempts: number, note?: string): Job[] => [{ who: A, step: 'Send email', status, attempts, note }];
  enroll(m, 'One contact, two workers: A and B. Only one may run a job at a time.');
  wait(m); check(m);
  m.f('T+1 min', 'Worker A claims', 'Worker A claims the email job', 'Worker A claims the due job with FOR UPDATE SKIP LOCKED and a lease. Worker B skips it.', 'ok', (x) => { x.jobs = job('running', 1, 'leased by worker A'); });
  if (after) {
    m.f('T+1 min', 'SMTP accepts', 'Worker A hands the message to the mail server', 'The mail sink accepts the message (Message-ID <tour-0001@example.test>). Then worker A is killed before it can record the send as SENT.', 'warn', (x) => {
      x.outbox.push(`To ${mail(A)}: Nice to meet you  [Message-ID <tour-0001@example.test>]`);
      x.jobs = job('running', 1, 'worker A is gone, lease still held');
    });
  } else {
    m.f('T+1 min', 'Worker A crashes', 'Kill worker A before it sends', 'Worker A is killed before it sends anything. The job still says running and holds its lease, so nothing else touches it yet.', 'warn', (x) => { x.jobs = job('running', 1, 'worker A is gone, lease still held'); });
  }
  m.f('lease expiry', 'Lease expires', 'Let the lease expire', 'The lease runs out. The job is claimable again without anyone touching it by hand.', 'warn', (x) => { x.jobs = job('queued', 1, 'lease expired, claimable'); });
  m.f('lease expiry', 'Worker B takes over', 'Worker B claims the job', after
    ? 'The earlier attempt is recorded as failed (“worker stopped before confirming the send”). Worker B sends again with the same Message-ID, so a receiver can recognise the repeat. This is the at-least-once window the app documents.'
    : 'Worker B claims the job, re-reads consent and suppression, and sends the one email. If worker A ever came back and reported a result, its late finish would be ignored.', after ? 'warn' : 'ok', (x) => {
      x.outbox.push(`To ${mail(A)}: Nice to meet you${after ? '  [Message-ID <tour-0001@example.test>, again]' : ''}`);
      x.people[A].stage = 4;
      x.jobs = job('succeeded', 2, 'worker B');
    });
  finishTasks(m, after ? 'The task still exists exactly once. The email, though, reached the inbox twice: the database cannot close the gap between the mail server accepting a message and the send being recorded.' : 'One email, one task, enrollment finished: nothing was sent twice.');
  return after
    ? { id: 'crash-after', label: 'Crash after SMTP accepted', blurb: 'The crash lands after the mail server took the message: it is sent again.', frames: m.frames }
    : { id: 'crash-before', label: 'Crash before send', blurb: 'A worker dies holding a lease; another takes over and sends once.', frames: m.frames };
}

export const SCENARIOS: Scenario[] = [clean(), unsub(), dead(), restart(false), restart(true)];
