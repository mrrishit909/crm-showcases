// The tour's whole data model. One state object; staff and requester views are both derived from it, and the requester view is
// built by a function that picks public columns only. The ticket graph and the actor rules mirror apps/08-idurar/src/server/services
// (policy.ts, tickets.ts): the edges, who may make each one, and the refusal wording are the app's own. Everything else here is
// synthetic and simplified for a page (no database, no clock except the tour clock, no concurrency).

export type PersonId = 'rita' | 'marta' | 'eli' | 'ana';
export type Role = 'requester' | 'manager' | 'agent';
export type Status = 'OPEN' | 'IN_PROGRESS' | 'WAITING' | 'RESOLVED' | 'REOPENED';
export type TaskStatus = 'TODO' | 'DOING' | 'DONE';
export type Priority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
export type Visibility = 'PUBLIC' | 'INTERNAL';

export const PEOPLE: Record<PersonId, { name: string; short: string; role: Role; blurb: string }> = {
  rita: { name: 'Rita Requester', short: 'Rita', role: 'requester', blurb: 'Requester, Harbor Bakery' },
  marta: { name: 'Marta Manager', short: 'Marta', role: 'manager', blurb: 'Manager' },
  eli: { name: 'Eli Agent', short: 'Eli', role: 'agent', blurb: 'Agent' },
  ana: { name: 'Ana Agent', short: 'Ana', role: 'agent', blurb: 'Agent' },
};

export const STATUS_LABEL: Record<Status, string> = {
  OPEN: 'Open',
  IN_PROGRESS: 'In progress',
  WAITING: 'Waiting',
  RESOLVED: 'Resolved',
  REOPENED: 'Reopened',
};

/** The ticket state graph, copied from policy.ts. */
export const TICKET_EDGES: Record<Status, Status[]> = {
  OPEN: ['IN_PROGRESS'],
  IN_PROGRESS: ['WAITING', 'RESOLVED'],
  WAITING: ['IN_PROGRESS', 'RESOLVED'],
  RESOLVED: ['REOPENED'],
  REOPENED: ['IN_PROGRESS'],
};
export const TASK_EDGES: Record<TaskStatus, TaskStatus[]> = { TODO: ['DOING', 'DONE'], DOING: ['TODO', 'DONE'], DONE: ['TODO'] };
/** Hours to the due time, by priority (README). */
export const SLA_HOURS: Record<Priority, number> = { URGENT: 4, HIGH: 24, NORMAL: 72, LOW: 168 };

export interface Ticket {
  no: number;
  subject: string;
  client: string;
  priority: Priority;
  status: Status;
  assignee: PersonId | null;
  /** hours on the tour clock */
  dueAt: number;
  resolutionNote: string | null;
  /** the ticket the journey files; the others are seeded for the My work list */
  tour: boolean;
}
export interface Msg { id: number; by: PersonId; visibility: Visibility; body: string }
export interface Trans { id: number; from: Status | null; to: Status; by: PersonId }
export interface Asg { id: number; from: PersonId | null; to: PersonId | null; by: PersonId }
export interface Task {
  id: number;
  title: string;
  priority: Priority;
  assignee: PersonId | null;
  ticketNo: number | null;
  client: string | null;
  status: TaskStatus;
  /** YYYY-MM-DD, as the app stores a task due date */
  dueDay: string | null;
}
export interface LogLine { id: number; ok: boolean; text: string }
export interface Desk { tickets: Ticket[]; tasks: Task[]; thread: Msg[]; trans: Trans[]; asg: Asg[]; log: LogLine[]; seq: number }

/** Tour clock: hour 0 is this fixed moment; the slider moves it forward. */
const BASE = Date.UTC(2026, 9, 17, 2, 38);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const at = (h: number) => new Date(BASE + h * 3_600_000);
export const today = (h: number) => at(h).toISOString().slice(0, 10);
export function fmtClock(h: number): string {
  const d = at(h);
  const hr = d.getUTCHours();
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}, ${hr % 12 || 12}:${mm} ${hr < 12 ? 'AM' : 'PM'}`;
}
export function fmtDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}
const rel = (hours: number) => {
  const h = Math.max(1, Math.round(hours));
  return h < 48 ? `${h} ${h === 1 ? 'hour' : 'hours'}` : `${Math.round(h / 24)} days`;
};

/** Overdue: not resolved, not waiting for the requester, past due. Same rule as the app. */
export const ticketOverdue = (t: Pick<Ticket, 'status' | 'dueAt'>, now: number) => t.status !== 'RESOLVED' && t.status !== 'WAITING' && t.dueAt < now;
export const taskOverdue = (t: Pick<Task, 'status' | 'dueDay'>, now: number) => t.status !== 'DONE' && t.dueDay !== null && t.dueDay < today(now);
export function ticketDueText(t: Ticket, now: number): string {
  if (t.status === 'RESOLVED') return '-';
  if (t.status === 'WAITING') return 'Waiting for requester';
  return ticketOverdue(t, now) ? `Overdue, due ${rel(now - t.dueAt)} ago` : `in ${rel(t.dueAt - now)}`;
}
export const taskDueText = (t: Task, now: number) => (t.dueDay === null ? '-' : taskOverdue(t, now) ? `Overdue since ${fmtDay(t.dueDay)}` : fmtDay(t.dueDay));

const low = (s: Status) => s.toLowerCase().replace('_', ' ');

/** Mirrors transitionRefusal() in policy.ts. null means the edge is allowed. */
export function transitionRefusal(actor: PersonId, t: Pick<Ticket, 'status' | 'assignee'>, to: Status): string | null {
  if (!TICKET_EDGES[t.status].includes(to)) return `A ticket cannot go from ${low(t.status)} to ${low(to)}`;
  const role = PEOPLE[actor].role;
  if (role === 'manager') return null;
  if (t.status === 'RESOLVED' && to === 'REOPENED')
    return role === 'requester' ? null : 'Only the requester or a manager can reopen a resolved ticket';
  if (role === 'agent' && t.assignee === actor) return null;
  return "Only the assigned agent or a manager can change this ticket's status";
}
/** Mirrors assignTicket() in tickets.ts. */
export function assignRefusal(actor: PersonId, t: Pick<Ticket, 'status' | 'assignee'>, to: PersonId | null): string | null {
  const role = PEOPLE[actor].role;
  if (role === 'requester') return 'Forbidden (403): a requester has no staff route';
  if (t.status === 'RESOLVED') return 'A resolved ticket cannot be assigned; reopen it first';
  if (role !== 'manager' && !(to === actor && t.assignee === null)) return 'Agents can only take an unassigned ticket for themselves; ask a manager to reassign';
  if (t.assignee === to) return 'The ticket is already assigned that way';
  return null;
}
/** Mirrors messageCore() in tickets.ts. */
export function messageRefusal(actor: PersonId, t: Pick<Ticket, 'status' | 'assignee'>, v: Visibility): string | null {
  const role = PEOPLE[actor].role;
  if (role === 'requester' && v === 'INTERNAL') return 'Requesters cannot write internal notes';
  if (role !== 'requester' && v === 'PUBLIC' && role !== 'manager' && t.assignee !== actor)
    return 'Only the assigned agent or a manager replies to the requester; leave an internal note instead';
  if (v === 'PUBLIC' && t.status === 'RESOLVED') return 'This ticket is resolved; reopen it to continue the conversation';
  return null;
}
export function taskRefusal(actor: PersonId, task: Pick<Task, 'status' | 'assignee'>, to: TaskStatus): string | null {
  if (PEOPLE[actor].role === 'requester') return 'Forbidden (403): a requester has no staff route';
  if (!TASK_EDGES[task.status].includes(to)) return `A task cannot go from ${task.status.toLowerCase()} to ${to.toLowerCase()}`;
  return PEOPLE[actor].role === 'manager' || task.assignee === actor ? null : 'Only the assignee or a manager moves a task along';
}

export const TOUR_NO = 6;
export const initialDesk = (): Desk => ({
  tickets: [
    { no: 5, subject: 'Phone call: nobody can log in to the shop PC', client: 'Pike Street Cycles', priority: 'URGENT', status: 'IN_PROGRESS', assignee: 'eli', dueAt: -3, resolutionNote: null, tour: false },
    { no: 3, subject: 'Scanner software asks for a licence key', client: 'Juniper Health', priority: 'NORMAL', status: 'WAITING', assignee: 'ana', dueAt: 72, resolutionNote: null, tour: false },
    { no: 2, subject: 'Add a second user to our shared mailbox', client: 'Harbor Bakery', priority: 'NORMAL', status: 'OPEN', assignee: null, dueAt: 72, resolutionNote: null, tour: false },
    { no: 1, subject: 'Receipt printer prints blank paper', client: 'Harbor Bakery', priority: 'HIGH', status: 'IN_PROGRESS', assignee: 'eli', dueAt: 24, resolutionNote: null, tour: false },
  ],
  tasks: [
    { id: 1, title: 'Send Harbor Bakery the quarterly device list', priority: 'LOW', assignee: 'ana', ticketNo: null, client: 'Harbor Bakery', status: 'TODO', dueDay: '2026-10-15' },
    { id: 2, title: 'Pick up a spare thermal print head', priority: 'HIGH', assignee: 'eli', ticketNo: 1, client: 'Harbor Bakery', status: 'TODO', dueDay: '2026-10-18' },
    { id: 3, title: 'Order two spare power supplies', priority: 'NORMAL', assignee: 'eli', ticketNo: null, client: null, status: 'TODO', dueDay: '2026-10-22' },
    { id: 4, title: 'Renew the Juniper backup licence', priority: 'NORMAL', assignee: 'ana', ticketNo: null, client: 'Juniper Health', status: 'TODO', dueDay: '2026-10-27' },
  ],
  thread: [],
  trans: [],
  asg: [],
  log: [],
  seq: 100,
});

export type Action =
  | { t: 'file' }
  | { t: 'assign'; no: number; to: PersonId | null }
  | { t: 'move'; no: number; to: Status; note?: string }
  | { t: 'say'; visibility: Visibility; body: string }
  | { t: 'task' }
  | { t: 'taskTo'; id: number; to: TaskStatus };

export const tourTicket = (d: Desk) => d.tickets.find((t) => t.tour) ?? null;
const setTicket = (d: Desk, no: number, patch: Partial<Ticket>): Ticket[] => d.tickets.map((t) => (t.no === no ? { ...t, ...patch } : t));

/** Applies one action as one actor. Always returns a new state with a log line: either what happened or the refusal. */
export function apply(d: Desk, now: number, actor: PersonId, a: Action): Desk {
  const who = PEOPLE[actor].short;
  const id = d.seq;
  const refused = (why: string): Desk => ({ ...d, seq: id + 1, log: [...d.log, { id, ok: false, text: `${who} was refused: ${why}` }] });
  const done = (text: string, patch: Partial<Desk>): Desk => ({ ...d, ...patch, seq: id + 2, log: [...d.log, { id, ok: true, text }] });
  const tour = tourTicket(d);

  if (a.t === 'file') {
    if (tour) return refused('this tour files one ticket; reset to file it again');
    const t: Ticket = { no: TOUR_NO, subject: 'Label printer jams on every second sheet', client: 'Harbor Bakery', priority: 'HIGH', status: 'OPEN', assignee: null, dueAt: now + SLA_HOURS.HIGH, resolutionNote: null, tour: true };
    const m: Msg = { id: id + 1, by: 'rita', visibility: 'PUBLIC', body: 'The label printer jams on every second sheet. Both counters are affected.' };
    return done(`Rita filed request #${TOUR_NO} (Open)`, { tickets: [...d.tickets, t], thread: [m], trans: [{ id: id + 1, from: null, to: 'OPEN', by: 'rita' }] });
  }
  if (a.t === 'task') {
    if (!tour) return refused('there is no ticket to link a task to yet');
    if (PEOPLE[actor].role === 'requester') return refused('Forbidden (403): a requester has no staff route');
    const assignee = PEOPLE[actor].role === 'agent' ? actor : tour.assignee;
    const task: Task = { id, title: 'Order a replacement feed roller', priority: 'HIGH', assignee, ticketNo: tour.no, client: tour.client, status: 'TODO', dueDay: today(now + 24) };
    return done(`${who} created a task linked to #${tour.no}`, { tasks: [...d.tasks, task] });
  }
  if (a.t === 'taskTo') {
    const task = d.tasks.find((k) => k.id === a.id);
    if (!task) return refused('no such task');
    const why = taskRefusal(actor, task, a.to);
    if (why) return refused(why);
    return done(`${who} moved a task to ${a.to === 'TODO' ? 'to do' : a.to.toLowerCase()}`, { tasks: d.tasks.map((k) => (k.id === a.id ? { ...k, status: a.to } : k)) });
  }
  if (a.t === 'say') {
    if (!tour) return refused('there is no ticket yet; the requester files one first');
    const why = messageRefusal(actor, tour, a.visibility);
    if (why) return refused(why);
    const body = a.body.trim();
    if (!body) return refused('write something first (form check in this tour)');
    const msgs: Msg[] = [...d.thread, { id, by: actor, visibility: a.visibility, body }];
    // a requester reply on a waiting ticket puts it back in progress (tickets.ts)
    if (PEOPLE[actor].role === 'requester' && tour.status === 'WAITING')
      return done(`${who} replied, and the ticket went back to In progress`, {
        thread: msgs,
        tickets: setTicket(d, tour.no, { status: 'IN_PROGRESS' }),
        trans: [...d.trans, { id: id + 1, from: 'WAITING', to: 'IN_PROGRESS', by: actor }],
      });
    return done(a.visibility === 'INTERNAL' ? `${who} added an internal note (staff only)` : `${who} replied to the requester`, { thread: msgs });
  }
  if (a.t === 'assign') {
    const t = d.tickets.find((x) => x.no === a.no);
    if (!t) return refused('no such ticket');
    const why = assignRefusal(actor, t, a.to);
    if (why) return refused(why);
    return done(`${who} assigned #${t.no} to ${a.to ? PEOPLE[a.to].short : 'nobody'}`, {
      tickets: setTicket(d, t.no, { assignee: a.to }),
      asg: t.tour ? [...d.asg, { id, from: t.assignee, to: a.to, by: actor }] : d.asg,
    });
  }
  const t = d.tickets.find((x) => x.no === a.no);
  if (!t) return refused('no such ticket');
  const why = transitionRefusal(actor, t, a.to);
  if (why) return refused(why);
  const note = (a.note ?? '').trim();
  const patch: Partial<Ticket> = { status: a.to };
  let thread = d.thread;
  if (a.to === 'RESOLVED') {
    if (!note) return refused('say what was done: the requester will see this resolution');
    patch.resolutionNote = note;
  }
  if (a.to === 'REOPENED') {
    if (PEOPLE[actor].role === 'requester') {
      if (!note) return refused('tell us what is still wrong');
      thread = [...thread, { id: id + 1, by: actor, visibility: 'PUBLIC', body: note }];
    }
    patch.dueAt = now + SLA_HOURS[t.priority];
  }
  return done(`${who} moved #${t.no} from ${STATUS_LABEL[t.status]} to ${STATUS_LABEL[a.to]}`, {
    tickets: setTicket(d, t.no, patch),
    thread,
    trans: t.tour ? [...d.trans, { id, from: t.status, to: a.to, by: actor }] : d.trans,
  });
}

// ---- the two views --------------------------------------------------------------------------------------------------------------

/** Staff see the whole thread, assignee, due time, tasks and both histories. */
export function staffView(d: Desk) {
  const t = tourTicket(d);
  return t ? { ticket: t, thread: d.thread, tasks: d.tasks.filter((k) => k.ticketNo === t.no), trans: d.trans, asg: d.asg } : null;
}

export interface RequesterView {
  no: number;
  subject: string;
  status: Status;
  /** the requester learns whether someone is assigned, never who */
  assigned: boolean;
  resolution: string | null;
  messages: { id: number; from: 'You' | 'Support team'; body: string }[];
  progress: string[];
}
/** The requester's projection: public columns only, picked by name (the app does the same with explicit column lists). */
export function requesterView(d: Desk): RequesterView | null {
  const t = tourTicket(d);
  if (!t) return null;
  return {
    no: t.no,
    subject: t.subject,
    status: t.status,
    assigned: t.assignee !== null,
    resolution: t.status === 'RESOLVED' ? t.resolutionNote : null,
    messages: d.thread.filter((m) => m.visibility === 'PUBLIC').map((m) => ({ id: m.id, from: m.by === 'rita' ? 'You' : 'Support team', body: m.body })),
    progress: d.trans.map((x) => (x.from === null ? `Request received (Open)${x.by === 'rita' ? ' (by you)' : ''}` : `${STATUS_LABEL[x.from]} to ${STATUS_LABEL[x.to]}${PEOPLE[x.by].role === 'requester' ? ' (by you)' : ''}`)),
  };
}

/** What the live scan reports: every internal string in the staff thread, searched for in the requester's serialized view. */
export function leakScan(d: Desk) {
  const rv = requesterView(d);
  const payload = JSON.stringify(rv);
  const secrets = d.thread.filter((m) => m.visibility === 'INTERNAL').map((m) => m.body);
  return { bytes: payload.length, checked: secrets.length, found: secrets.filter((s) => payload.includes(s)).length };
}

// ---- My work ----------------------------------------------------------------------------------------------------------------------

export type WorkItem = { kind: 'ticket'; ticket: Ticket; overdue: boolean } | { kind: 'task'; task: Task; overdue: boolean };
export function myWork(d: Desk, person: PersonId, now: number) {
  const items: WorkItem[] = [
    ...d.tickets.filter((t) => t.assignee === person && t.status !== 'RESOLVED').map((ticket): WorkItem => ({ kind: 'ticket', ticket, overdue: ticketOverdue(ticket, now) })),
    ...d.tasks.filter((k) => k.assignee === person && k.status !== 'DONE').map((task): WorkItem => ({ kind: 'task', task, overdue: taskOverdue(task, now) })),
  ];
  const dueKey = (i: WorkItem) => (i.kind === 'ticket' ? i.ticket.dueAt : i.task.dueDay ? Date.parse(i.task.dueDay) / 3_600_000 - BASE / 3_600_000 : Infinity);
  items.sort((a, b) => Number(b.overdue) - Number(a.overdue) || dueKey(a) - dueKey(b));
  return {
    items,
    openTickets: items.filter((i) => i.kind === 'ticket').length,
    openTasks: items.filter((i) => i.kind === 'task').length,
    overdue: items.filter((i) => i.overdue).length,
    unassigned: d.tickets.filter((t) => t.assignee === null && t.status !== 'RESOLVED'),
  };
}
