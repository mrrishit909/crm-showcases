/**
 * The workflow run model, played back. It follows apps/11-suitecrm/src/server/automation/{dispatch,engine}.ts and README "How it works":
 * outbox event written with the change, relay creates the run (or a Skipped run that says why), one job per step, leases, retries with backoff
 * 30 s, 2 min, 10 min, 1 h, a dead letter after the fifth failure, owner Retry, and the documented e-mail crash window. Nothing here talks to a
 * server: every frame is scripted data, computed once, and the player only steps through it.
 */
export const BACKOFF_SECONDS = [30, 120, 600, 3600] as const;
export const LEASE_SECONDS = 60; // JOB_LEASE_SECONDS default in env.ts

export type Actor = 'db' | 'relay' | 'workerA' | 'workerB' | 'smtp' | 'owner';
export const ACTORS: { id: Actor; label: string }[] = [
  { id: 'db', label: 'Database' },
  { id: 'relay', label: 'Relay' },
  { id: 'workerA', label: 'Worker A' },
  { id: 'workerB', label: 'Worker B' },
  { id: 'smtp', label: 'Mail server' },
  { id: 'owner', label: 'Owner' },
];
export type StepStatus = 'none' | 'PENDING' | 'RUNNING' | 'SUCCEEDED' | 'DEAD' | 'SKIPPED';
export interface Step { status: StepStatus; attempts: number; note: string }
export interface Mail { to: string; messageId: string; copy: number }
export interface State {
  event: 'none' | 'pending' | 'dispatched';
  run: 'none' | 'RUNNING' | 'SUCCEEDED' | 'SKIPPED' | 'FAILED';
  runNote: string;
  steps: [Step, Step];
  tasks: number;
  mails: Mail[];
  job: string;
  workerA: 'idle' | 'busy' | 'dead';
  workerB: 'idle' | 'busy' | 'dead';
}
export type Tone = 'ok' | 'warn' | 'bad' | 'info';
export interface Frame { t: number; actor: Actor; title: string; detail: string; tone: Tone; state: State }
export interface Scenario {
  id: 'qualifying' | 'skipped' | 'killed' | 'retries' | 'window';
  label: string;
  summary: string;
  frames: Frame[];
  /** only for the retry scenario: what happens after the owner presses Retry on the dead letter */
  afterRetry?: Frame[];
}

const none: Step = { status: 'none', attempts: 0, note: '' };
const EMPTY: State = { event: 'none', run: 'none', runNote: '', steps: [none, none], tasks: 0, mails: [], job: 'no job', workerA: 'idle', workerB: 'idle' };

type Patch = Partial<Omit<State, 'steps'>> & { s1?: Partial<Step>; s2?: Partial<Step> };
type Raw = [t: number, actor: Actor, tone: Tone, title: string, detail: string, patch: Patch];

function build(raws: Raw[], from: State = EMPTY): Frame[] {
  let s = from;
  return raws.map(([t, actor, tone, title, detail, p]) => {
    const { s1, s2, ...rest } = p;
    s = { ...s, ...rest, steps: [{ ...s.steps[0], ...s1 }, { ...s.steps[1], ...s2 }] };
    return { t, actor, tone, title, detail, state: s };
  });
}

const OPP = 'Larkspur Freight expansion';
const ACCT = 'Larkspur Freight';
const TASK = `Onboard ${ACCT}: ${OPP}`;
const OWNERS = ['owner-a@example.test', 'owner-b@example.test'] as const;
const MID = (i: number) => `<step2-7f3a.${i}@meridian.test>`;
const mail = (i: 0 | 1, copy = 1): Mail => ({ to: OWNERS[i], messageId: MID(i), copy });

/** The first half of every qualifying run: win, event, relay, run, step 1 creates the task. Times are seconds on the demo's own clock. */
function opening(amount: string, opp: string): Raw[] {
  return [
    [0, 'db', 'info', `${opp} is marked Won`, `One transaction changes the stage to Won and a database trigger writes the outbox event opportunity.won with the change. The event carries the amount as written: ${amount}.`, { event: 'pending' }],
    [1, 'relay', 'info', 'Relay claims the event', `It takes pending events with FOR UPDATE SKIP LOCKED and evaluates the workflow condition against the event as written: amount > $50,000.00 (was ${amount}). Condition met.`, { event: 'dispatched' }],
    [1, 'relay', 'ok', 'Run created, version 1', 'One run per (workflow, event): a unique key makes a replayed event harmless. The run keeps version 1 even if the workflow is edited later. Step 1 is queued as a job.', { run: 'RUNNING', runNote: 'Version 1', s1: { status: 'PENDING', note: 'Create a task' }, s2: { status: 'PENDING', note: 'E-mail the owners' }, job: 'step 1 queued' }],
  ];
}

const step1: Raw[] = [
  [2, 'workerA', 'info', 'Worker A leases step 1', `The job is claimed with a lease of ${LEASE_SECONDS} s. Step 1 attempt 1 begins.`, { workerA: 'busy', job: `step 1, leased by A (${LEASE_SECONDS} s)`, s1: { status: 'RUNNING', attempts: 1 } }],
  [2, 'workerA', 'ok', 'Task created, step 1 done', `"${TASK}" is inserted with a unique key per (run, step), and in the same transaction step 1 is marked done and step 2 is queued.`, { tasks: 1, s1: { status: 'SUCCEEDED', note: 'Task created' }, job: 'step 2 queued' }],
];
const claimStep2 = (who: 'A' | 'B', attempt: number): Raw => [
  3,
  who === 'A' ? 'workerA' : 'workerB',
  'info',
  `Worker ${who} leases step 2${attempt > 1 ? `, attempt ${attempt}` : ''}`,
  'It writes one delivery row per owner with a fixed Message-ID, in a transaction, before any mail is sent. Only recipients not yet SENT are mailed.',
  { [who === 'A' ? 'workerA' : 'workerB']: 'busy', job: `step 2, leased by ${who} (${LEASE_SECONDS} s)`, s2: { status: 'RUNNING', attempts: attempt } } as Patch,
];

function qualifying(): Scenario {
  const frames = build([
    ...opening('$120,000.00', OPP),
    ...step1,
    claimStep2('A', 1),
    [4, 'smtp', 'ok', `Mail to ${OWNERS[0]}`, `Message-ID ${MID(0)} is accepted, then SENT is recorded for that recipient.`, { mails: [mail(0)] }],
    [4, 'smtp', 'ok', `Mail to ${OWNERS[1]}`, `Message-ID ${MID(1)} is accepted, then SENT is recorded.`, { mails: [mail(0), mail(1)] }],
    [5, 'workerA', 'ok', 'Run succeeded: completed 2 actions', 'All recipients are SENT, so step 2 is marked done and the run finishes in one transaction. The history shows version 1, both steps and one attempt each.', { run: 'SUCCEEDED', runNote: 'Completed 2 actions', workerA: 'idle', job: 'none left', s2: { status: 'SUCCEEDED', note: 'E-mail sent to 2 recipient(s)' } }],
  ]);
  return { id: 'qualifying', label: 'Qualifying win', summary: 'A $120,000.00 deal is won: one task, both owners mailed, run Succeeded.', frames };
}

function skipped(): Scenario {
  const frames = build([
    [0, 'db', 'info', 'Quill & Ledger pilot is marked Won', 'The same transaction writes the outbox event opportunity.won. The amount in the event is $31,000.00.', { event: 'pending' }],
    [1, 'relay', 'warn', 'Relay evaluates the condition: not met', 'Condition not met: amount > $50,000.00 (was $31,000.00)', { event: 'dispatched' }],
    [1, 'relay', 'warn', 'Run recorded as Skipped, nothing started', 'The run is stored with that reason and finished at once. No steps, no jobs, no task, no e-mail. The reason is what the Run history page shows.', { run: 'SKIPPED', runNote: 'Condition not met: amount > $50,000.00 (was $31,000.00)', job: 'none: nothing queued' }],
  ]);
  return { id: 'skipped', label: 'Non-qualifying win', summary: 'A $31,000.00 deal is won: the run is Skipped with the reason, and nothing starts.', frames };
}

function killed(): Scenario {
  const frames = build([
    ...opening('$120,000.00', OPP),
    ...step1,
    claimStep2('A', 1),
    [4, 'workerA', 'bad', 'Worker A is killed', 'The process dies (SIGKILL) inside the mail call, before the mail server accepted anything. Nothing is recorded as SENT. The job still says RUNNING, leased to A.', { workerA: 'dead', job: `step 2, lease of A runs out in ${LEASE_SECONDS} s` }],
    [4 + LEASE_SECONDS, 'db', 'warn', 'The lease expires', `Nobody renewed it for ${LEASE_SECONDS} s, so the job is claimable again. Delivery is at least once by design, so every effect is made idempotent.`, { job: 'step 2, lease expired: claimable' }],
    claimStepAt(4 + LEASE_SECONDS + 1, 'B', 2),
    [4 + LEASE_SECONDS + 2, 'smtp', 'ok', `Mail to ${OWNERS[0]}`, `Neither recipient was SENT, so both are still pending. Message-ID ${MID(0)} is accepted and SENT is recorded.`, { mails: [mail(0)] }],
    [4 + LEASE_SECONDS + 2, 'smtp', 'ok', `Mail to ${OWNERS[1]}`, `Message-ID ${MID(1)} is accepted and SENT is recorded.`, { mails: [mail(0), mail(1)] }],
    [4 + LEASE_SECONDS + 3, 'workerB', 'ok', 'Run succeeded with one task', 'Step 2 shows 2 attempts. The task was written once in step 1 and step 1 never ran again, so there is exactly one. If Worker A came back late its attempt would find its lease gone and do nothing.', { run: 'SUCCEEDED', runNote: 'Completed 2 actions', workerB: 'idle', job: 'none left', s2: { status: 'SUCCEEDED', note: 'E-mail sent to 2 recipient(s)' } }],
  ]);
  return { id: 'killed', label: 'Worker killed mid-run', summary: 'Worker A dies during step 2; the lease expires and Worker B finishes. Two attempts, one task.', frames };
}
function claimStepAt(t: number, who: 'A' | 'B', attempt: number): Raw {
  const r = claimStep2(who, attempt);
  r[0] = t;
  return r;
}

function retries(): Scenario {
  const wait = ['30 s', '2 min', '10 min', '1 h'] as const;
  const starts: number[] = [3];
  BACKOFF_SECONDS.forEach((d, i) => starts.push(starts[i]! + 1 + d)); // each attempt takes 1 s on the demo clock, then the backoff
  const attempts: Raw[] = [];
  for (let n = 1; n <= 5; n++) {
    const at = starts[n - 1]!;
    const next = n < 5 ? `in ${wait[n - 1]}` : '';
    if (n > 1) attempts.push([at, 'workerA', 'info', `Worker A leases step 2, attempt ${n}`, `The ${wait[n - 2]} backoff has elapsed.`, { workerA: 'busy', job: 'step 2, leased by A', s2: { status: 'RUNNING', attempts: n } }]);
    attempts.push([
      at + 1,
      'workerA',
      n < 5 ? 'warn' : 'bad',
      `Attempt ${n} fails: SMTP connection timed out`,
      n < 5
        ? `The error is recorded and the job goes back to the queue to run again ${next}. Step 2 stays Pending with the failure in its detail.`
        : 'The backoff list has no further delay, so this is a dead letter: job Dead, step 2 Dead, run Failed. Step 1 had already finished, so its task stays.',
      n < 5
        ? { workerA: 'idle', job: `step 2 queued, next attempt ${next}`, s2: { status: 'PENDING', attempts: n, note: `Attempt ${n} failed; retrying ${next}` } }
        : { workerA: 'idle', job: 'DEAD LETTER', run: 'FAILED', runNote: 'Step 2 failed: SMTP connection timed out', s2: { status: 'DEAD', attempts: n, note: 'SMTP connection timed out' } },
    ]);
  }
  const frames = build([...opening('$120,000.00', OPP), ...step1, claimStep2('A', 1), ...attempts]);
  const last = frames[frames.length - 1]!.state;
  const tr = starts[4]! + 30;
  const after = build(
    [
      [tr, 'owner', 'info', 'Owner presses Retry on the dead letter', 'The job returns to the queue with a fresh set of attempts, now. Step 2, its run and any steps after it are put back as they were before the failure. Step 1 is not touched.', { job: 'step 2 queued (retried)', run: 'RUNNING', runNote: 'Version 1', s2: { status: 'PENDING', note: 'Retried by an owner' } }],
      [tr + 1, 'workerB', 'info', 'Worker B leases step 2', 'The mail server is back. Delivery rows already exist, so only pending recipients are mailed.', { workerB: 'busy', job: 'step 2, leased by B', s2: { status: 'RUNNING', attempts: 6 } }],
      [tr + 2, 'smtp', 'ok', `Mail to ${OWNERS[0]}`, `Message-ID ${MID(0)} is accepted and SENT is recorded.`, { mails: [mail(0)] }],
      [tr + 2, 'smtp', 'ok', `Mail to ${OWNERS[1]}`, `Message-ID ${MID(1)} is accepted and SENT is recorded.`, { mails: [mail(0), mail(1)] }],
      [tr + 3, 'workerB', 'ok', 'Run succeeded, still one task', 'The owner pressed Retry once. The task from step 1 was never repeated.', { run: 'SUCCEEDED', runNote: 'Completed 2 actions', workerB: 'idle', job: 'none left', s2: { status: 'SUCCEEDED', note: 'E-mail sent to 2 recipient(s)' } }],
    ],
    last,
  );
  return {
    id: 'retries',
    label: 'Retries to a dead letter',
    summary: 'The mail server keeps failing: backoff 30 s, 2 min, 10 min, 1 h, then a dead letter that an owner can Retry.',
    frames,
    afterRetry: after,
  };
}

function crashWindow(): Scenario {
  const T = 4 + LEASE_SECONDS;
  const frames = build([
    ...opening('$120,000.00', OPP),
    ...step1,
    claimStep2('A', 1),
    [4, 'smtp', 'warn', `Mail server accepts the message to ${OWNERS[0]}`, `Message-ID ${MID(0)} is delivered. SENT has not been recorded yet.`, { mails: [mail(0)] }],
    [4, 'workerA', 'bad', 'Worker A is killed in the window', 'The crash is after the mail server accepted the message and before SENT was written. This is the one window the database cannot close: plain SMTP has no idempotency token.', { workerA: 'dead', job: `step 2, lease of A runs out in ${LEASE_SECONDS} s` }],
    [T, 'db', 'warn', 'The lease expires', 'The job is claimable again. Recipient A is still not SENT in the database.', { job: 'step 2, lease expired: claimable' }],
    claimStepAt(T + 1, 'B', 2),
    [T + 2, 'smtp', 'bad', `Same mail to ${OWNERS[0]} again`, `The retry sends it again with the same Message-ID ${MID(0)}, so a receiver can recognise it as a repeat. SENT is now recorded.`, { mails: [mail(0), mail(0, 2)] }],
    [T + 2, 'smtp', 'ok', `Mail to ${OWNERS[1]}`, `Message-ID ${MID(1)} is accepted once and SENT is recorded.`, { mails: [mail(0), mail(0, 2), mail(1)] }],
    [T + 3, 'workerB', 'ok', 'Run succeeded: one task, one repeated e-mail', 'The task is still one. The e-mail to recipient A was delivered twice with the same Message-ID. The README and the run page document this instead of hiding it.', { run: 'SUCCEEDED', runNote: 'Completed 2 actions', workerB: 'idle', job: 'none left', s2: { status: 'SUCCEEDED', note: 'E-mail sent to 2 recipient(s)' } }],
  ]);
  return { id: 'window', label: 'E-mail crash window', summary: 'A crash after the mail server accepted a message and before SENT was recorded: the retry sends it again, same Message-ID.', frames };
}

export const SCENARIOS: Scenario[] = [qualifying(), skipped(), killed(), retries(), crashWindow()];
export const EMPTY_STATE = EMPTY;

export function fmtClock(sec: number): string {
  const s = Math.round(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return h ? `+${h}:${p(m)}:${p(r)}` : `+${p(m)}:${p(r)}`;
}
