// Tour model: a small in-page copy of the CRM's real rule semantics (apps/06-krayin/src/server/services/routing.ts and policy.ts)
// running on synthetic data. Self-contained on purpose (no imports) so scripts/model.check.mjs can run it with plain node.

export type TeamId = 'east' | 'west' | 'enterprise';
export type Source = 'WEB' | 'REFERRAL' | 'EVENT' | 'PARTNER' | 'OUTBOUND';
export const SOURCES: Source[] = ['WEB', 'REFERRAL', 'EVENT', 'PARTNER', 'OUTBOUND'];
export const TERRITORIES = ['NY', 'MA', 'CT', 'CA', 'WA', 'OR', 'TX', 'FL'];

export const TEAMS: Record<TeamId, { name: string; reps: string[] }> = {
  east: { name: 'East', reps: ['Marta Manager', 'Eli Agent', 'Ana Alvarez'] },
  enterprise: { name: 'Enterprise', reps: ['Sasha Sokolov'] },
  west: { name: 'West', reps: ['Wes Whitaker', 'Wendy Wong'] },
};
export const TEAM_ORDER: TeamId[] = ['east', 'enterprise', 'west'];
export const FALLBACK: TeamId = 'east';

export interface Rule {
  id: string;
  name: string;
  priority: number;
  territories: string[];
  sizeMin: number | null;
  sources: Source[];
  team: TeamId;
  enabled: boolean;
  /** the what-if rule is not part of the seeded data */
  whatIf?: boolean;
}
export const BASE_RULES: Rule[] = [
  { id: 'ent', name: 'Enterprise accounts', priority: 10, territories: [], sizeMin: 1000, sources: [], team: 'enterprise', enabled: true },
  { id: 'east', name: 'East territories', priority: 20, territories: ['NY', 'MA', 'CT'], sizeMin: null, sources: [], team: 'east', enabled: true },
  { id: 'west', name: 'West territories', priority: 30, territories: ['CA', 'WA', 'OR'], sizeMin: null, sources: [], team: 'west', enabled: true },
];
export const WHAT_IF_RULE: Rule = { id: 'partner', name: 'Partner source', priority: 15, territories: [], sizeMin: null, sources: ['PARTNER'], team: 'enterprise', enabled: true, whatIf: true };

export interface Facts {
  territory: string;
  employees: number | null;
  source: Source;
}
const matches = (r: Rule, l: Facts) =>
  (!r.territories.length || r.territories.includes(l.territory)) &&
  (!r.sources.length || r.sources.includes(l.source)) &&
  (r.sizeMin === null || (l.employees !== null && l.employees >= r.sizeMin));
export const describeRule = (r: Rule) =>
  [
    r.territories.length ? `territory in ${r.territories.join('/')}` : null,
    r.sources.length ? `source in ${r.sources.join('/')}` : null,
    r.sizeMin !== null ? `employees >= ${r.sizeMin}` : null,
  ]
    .filter(Boolean)
    .join(', ') || 'any lead';
const why = (r: Rule, l: Facts) =>
  [
    r.territories.length && !r.territories.includes(l.territory) ? `territory ${l.territory || 'blank'} is not in ${r.territories.join('/')}` : null,
    r.sources.length && !r.sources.includes(l.source) ? `source ${l.source} is not in ${r.sources.join('/')}` : null,
    r.sizeMin !== null && !(l.employees !== null && l.employees >= r.sizeMin) ? `employees ${l.employees ?? 'blank'} is below ${r.sizeMin}` : null,
  ]
    .filter(Boolean)
    .join('; ');

export type StepState = 'off' | 'nomatch' | 'skipped' | 'win' | 'notreached';
export interface Step {
  rule: Rule;
  state: StepState;
  note: string;
}
export interface Decision {
  kind: 'ROUTED' | 'FALLBACK' | 'UNASSIGNED';
  steps: Step[];
  rule: Rule | null;
  team: TeamId | null;
  rep: string | null;
  reason: string;
}
/** cursor = last rep chosen per team (round robin continues after it, in the fixed order) */
export type Cursors = Partial<Record<TeamId, string>>;

const eligible = (t: TeamId, paused: ReadonlySet<string>) => TEAMS[t].reps.filter((r) => !paused.has(r));
const nextAfter = (reps: string[], order: string[], cursor?: string) => {
  const at = cursor ? order.indexOf(cursor) : -1;
  return reps.find((r) => order.indexOf(r) > at) ?? reps[0]!;
};

export const nextRep = (t: TeamId, paused: ReadonlySet<string>, cursors: Cursors) => {
  const reps = eligible(t, paused);
  return reps.length ? nextAfter(reps, TEAMS[t].reps, cursors[t]) : null;
};

export function decide(rules: Rule[], paused: ReadonlySet<string>, cursors: Cursors, lead: Facts): Decision {
  const sorted = [...rules].sort((a, b) => a.priority - b.priority);
  const steps: Step[] = [];
  const skipped: string[] = [];
  let won: Decision | null = null;
  for (const r of sorted) {
    if (won) steps.push({ rule: r, state: 'notreached', note: 'a higher-priority rule already won' });
    else if (!r.enabled) steps.push({ rule: r, state: 'off', note: 'turned off' });
    else if (!matches(r, lead)) steps.push({ rule: r, state: 'nomatch', note: why(r, lead) });
    else {
      const reps = eligible(r.team, paused);
      if (!reps.length) {
        skipped.push(`"${r.name}"`);
        steps.push({ rule: r, state: 'skipped', note: `matched, but ${TEAMS[r.team].name} has no eligible rep, so the rule is skipped` });
      } else {
        const rep = nextAfter(reps, TEAMS[r.team].reps, cursors[r.team]);
        steps.push({ rule: r, state: 'win', note: 'matched; next active rep of the team, round robin' });
        won = {
          kind: 'ROUTED',
          steps,
          rule: r,
          team: r.team,
          rep,
          reason: `Rule "${r.name}" (priority ${r.priority}: ${describeRule(r)}) matched; next active rep of the team, round robin${skipped.length ? `. Skipped for lack of an eligible rep: ${skipped.join(', ')}` : ''}`,
        };
      }
    }
  }
  if (won) return won;
  const reps = eligible(FALLBACK, paused);
  if (reps.length)
    return {
      kind: 'FALLBACK',
      steps,
      rule: null,
      team: FALLBACK,
      rep: nextAfter(reps, TEAMS[FALLBACK].reps, cursors[FALLBACK]),
      reason: `No rule with an eligible rep matched; fallback team, next active rep round robin${skipped.length ? `. Skipped: ${skipped.join(', ')}` : ''}`,
    };
  return { kind: 'UNASSIGNED', steps, rule: null, team: null, rep: null, reason: 'No eligible active rep anywhere; the lead waits in the unassigned queue' };
}

// ------------------------------------------------------------------ access (policy.ts semantics, bootstrap.ts system roles)
export type RoleId = 'rep' | 'manager' | 'analyst';
export type Scope = 'own' | 'team' | 'workspace';
/** a scope for scoped permissions, true for all-or-nothing capabilities, absent when not granted */
export type Grant = Scope | true;

export interface Perm {
  key: string;
  desc: string;
  scoped: boolean;
  sensitive: boolean;
}
const P = (key: string, desc: string, scoped: boolean, sensitive: boolean): Perm => ({ key, desc, scoped, sensitive });
/** the 26-entry permission catalogue (migration `invariants`) */
export const PERMS: Perm[] = [
  P('organization.read', 'See organizations', true, false),
  P('organization.create', 'Create organizations', true, false),
  P('organization.update', 'Edit organizations', true, false),
  P('organization.delete', 'Delete organizations', true, false),
  P('organization.export', 'Export organizations to CSV', false, true),
  P('contact.read', 'See contacts', true, false),
  P('contact.create', 'Create contacts', true, false),
  P('contact.update', 'Edit contacts', true, false),
  P('contact.delete', 'Delete contacts', true, false),
  P('contact.export', 'Export contacts to CSV', false, true),
  P('lead.read', 'See leads', true, false),
  P('lead.create', 'Create leads (they are routed automatically)', true, false),
  P('lead.update', 'Qualify, disqualify and edit leads', true, false),
  P('lead.delete', 'Delete leads', true, false),
  P('lead.reassign', "Change a lead's owner (also in bulk)", true, true),
  P('lead.export', 'Export leads to CSV', false, true),
  P('opportunity.read', 'See opportunities', true, false),
  P('opportunity.create', 'Create opportunities', true, false),
  P('opportunity.update', 'Edit opportunities and move them through stages', true, false),
  P('opportunity.delete', 'Delete opportunities', true, false),
  P('opportunity.reassign', "Change an opportunity's owner", true, true),
  P('opportunity.export', 'Export opportunities to CSV', false, true),
  P('routing.manage', 'Change teams, routing rules and the fallback', false, true),
  P('pipeline.manage', 'Change pipelines and stages', false, true),
  P('access.manage', 'Change roles, permissions and member roles', false, true),
  P('audit.read', 'Read assignment and permission history', false, true),
];

export const ROLES: Record<RoleId, { label: string; system: string; person: string; team: TeamId | null; blurb: string; grants: Record<string, Grant> }> = {
  rep: {
    label: 'Rep',
    system: 'Sales rep',
    person: 'Eli Agent',
    team: 'east',
    blurb: 'Works only the leads and opportunities they own.',
    grants: {
      'organization.read': 'team', 'contact.read': 'team', 'lead.read': 'own', 'opportunity.read': 'own',
      'organization.create': 'own', 'contact.create': 'own', 'lead.create': 'own', 'opportunity.create': 'own',
      'contact.update': 'own', 'organization.update': 'own', 'lead.update': 'own', 'opportunity.update': 'own',
    },
  },
  manager: {
    label: 'Manager',
    system: 'Sales manager',
    person: 'Marta Manager',
    team: 'east',
    blurb: "Sees and works the team's records, hands leads to teammates, exports leads and opportunities.",
    grants: {
      'organization.read': 'workspace', 'contact.read': 'workspace', 'lead.read': 'team', 'opportunity.read': 'team',
      'organization.create': 'team', 'contact.create': 'team', 'lead.create': 'team', 'opportunity.create': 'team',
      'organization.update': 'team', 'contact.update': 'team', 'lead.update': 'team', 'opportunity.update': 'team',
      'lead.reassign': 'team', 'opportunity.reassign': 'team', 'lead.export': true, 'opportunity.export': true,
    },
  },
  analyst: {
    label: 'Analyst',
    system: 'Analyst',
    person: 'Avery Analyst',
    team: null,
    blurb: 'Read-only across the workspace, may export.',
    grants: {
      'organization.read': 'workspace', 'contact.read': 'workspace', 'lead.read': 'workspace', 'opportunity.read': 'workspace',
      'organization.export': true, 'contact.export': true, 'lead.export': true, 'opportunity.export': true, 'audit.read': true,
    },
  },
};
export const ROLE_ORDER: RoleId[] = ['rep', 'manager', 'analyst'];

export interface Lead {
  id: string;
  company: string;
  territory: string;
  source: Source;
  status: 'New' | 'Qualifying' | 'Converted';
  owner: string;
  team: TeamId;
}
/** synthetic rows modelled on the real screenshots (names and owners as shown there) */
export const LEADS: Lead[] = [
  { id: 'l1', company: 'Northwind Foods', territory: 'NY', source: 'WEB', status: 'Converted', owner: 'Marta Manager', team: 'east' },
  { id: 'l2', company: 'Granite Bearings', territory: 'NY', source: 'REFERRAL', status: 'New', owner: 'Marta Manager', team: 'east' },
  { id: 'l3', company: 'Lakeshore Valves', territory: 'MA', source: 'OUTBOUND', status: 'New', owner: 'Ana Alvarez', team: 'east' },
  { id: 'l4', company: 'Juniper Tooling', territory: 'CT', source: 'PARTNER', status: 'New', owner: 'Ana Alvarez', team: 'east' },
  { id: 'l5', company: 'Summit Controls', territory: '', source: 'EVENT', status: 'New', owner: 'Eli Agent', team: 'east' },
  { id: 'l6', company: 'Ember Castings', territory: 'CA', source: 'PARTNER', status: 'New', owner: 'Wendy Wong', team: 'west' },
  { id: 'l7', company: 'Redwood Pumps', territory: 'OR', source: 'WEB', status: 'New', owner: 'Wes Whitaker', team: 'west' },
  { id: 'l8', company: 'Vector Hydraulics', territory: 'FL', source: 'WEB', status: 'New', owner: 'Sasha Sokolov', team: 'enterprise' },
  { id: 'l9', company: 'Titan Rail Group', territory: 'TX', source: 'OUTBOUND', status: 'New', owner: 'Sasha Sokolov', team: 'enterprise' },
];

export const grantOf = (role: RoleId, key: string): Grant | undefined => ROLES[role].grants[key];
/** inScope(): your own records always count; team scope adds the team's; workspace is everything */
export function inScope(role: RoleId, scope: Scope, l: Pick<Lead, 'owner' | 'team'>): boolean {
  if (scope === 'workspace') return true;
  const r = ROLES[role];
  if (l.owner === r.person) return true;
  return scope === 'team' && r.team !== null && l.team === r.team;
}
export const scopeOfLead = (role: RoleId, key: string, l: Lead) => {
  const g = grantOf(role, key);
  return g !== undefined && g !== true && inScope(role, g, l);
};
export const visibleLeads = (role: RoleId, leads: Lead[]) => leads.filter((l) => scopeOfLead(role, 'lead.read', l));

export const SCOPE_TEXT: Record<Scope, string> = { own: 'Own', team: 'Team', workspace: 'Workspace' };
export const grantText = (g: Grant | undefined, p: Perm) => (g === undefined ? 'None' : g === true ? 'Allowed' : p.scoped ? SCOPE_TEXT[g] : 'Allowed');

// ------------------------------------------------------------------ direct API probe (same order of checks as the services)
export interface Probe {
  id: string;
  method: 'GET' | 'POST' | 'PATCH';
  path: string;
  /** record-level request: needs a target lead */
  record: boolean;
  perm: string;
  /** read/update/reassign are record checks (assertReadable, assertCan); cap is requirePermission only */
  kind: 'read' | 'update' | 'reassign' | 'cap';
}
export const PROBES: Probe[] = [
  { id: 'get', method: 'GET', path: '/api/v1/leads/:id', record: true, perm: 'lead.read', kind: 'read' },
  { id: 'patch', method: 'PATCH', path: '/api/v1/leads/:id', record: true, perm: 'lead.update', kind: 'update' },
  { id: 'reassign', method: 'POST', path: '/api/v1/leads/reassign', record: true, perm: 'lead.reassign', kind: 'reassign' },
  { id: 'export', method: 'GET', path: '/api/v1/leads/export', record: false, perm: 'lead.export', kind: 'cap' },
  { id: 'routing', method: 'GET', path: '/api/v1/routing', record: false, perm: 'routing.manage', kind: 'cap' },
  { id: 'audit', method: 'GET', path: '/api/v1/audit', record: false, perm: 'audit.read', kind: 'cap' },
];
export interface ProbeResult {
  status: number;
  error: { code: string; message: string; details?: { reason: string; permission: string } } | null;
  note: string;
  trace: string[];
}
const denied = (perm: string, onRecord: boolean, trace: string[]): ProbeResult => ({
  status: 403,
  error: { code: 'forbidden', message: `Your role does not allow "${perm}"${onRecord ? ' on this record' : ''}`, details: { reason: 'permission', permission: perm } },
  note: '',
  trace,
});
const hidden = (trace: string[]): ProbeResult => ({ status: 404, error: { code: 'not_found', message: 'Lead not found' }, note: '', trace });

export function runProbe(role: RoleId, p: Probe, leads: Lead[], target: Lead): ProbeResult {
  const g = grantOf(role, p.perm);
  const who = ROLES[role].person;
  const trace: string[] = [];
  const need = `1. Capability or permission "${p.perm}": ${g === undefined ? 'not granted' : g === true ? 'granted' : `granted at ${g} scope`}`;
  if (p.kind === 'cap') {
    trace.push(need);
    if (g === undefined) return denied(p.perm, false, trace);
    const n = p.perm === 'lead.export' ? visibleLeads(role, leads).length : 0;
    return { status: 200, error: null, note: p.perm === 'lead.export' ? `CSV of the leads in your read scope: ${n} of ${leads.length} rows, exports are audited` : 'The assignment and permission history', trace };
  }
  if (p.kind === 'reassign') {
    trace.push(need);
    if (g === undefined) return denied(p.perm, false, trace);
  }
  // a record you cannot read does not exist for you
  const readable = scopeOfLead(role, 'lead.read', target);
  const rs = grantOf(role, 'lead.read');
  trace.push(`${p.kind === 'reassign' ? '2' : '1'}. Can ${who} read this lead? lead.read is ${rs === undefined ? 'not granted' : rs === true ? 'granted' : rs}; owner ${target.owner}, team ${TEAMS[target.team].name}: ${readable ? 'inside the scope' : 'outside the scope'}`);
  if (!readable) return hidden(trace);
  if (p.kind === 'read') return { status: 200, error: null, note: `The lead record: "${target.company}", owned by ${target.owner}`, trace };
  const mine = scopeOfLead(role, p.perm, target);
  trace.push(`${p.kind === 'reassign' ? '3' : '2'}. Can ${who} ${p.kind === 'reassign' ? 'reassign' : 'update'} it? ${p.perm} is ${g === undefined ? 'not granted' : g === true ? 'granted' : g}${g !== undefined && g !== true ? `: ${mine ? 'inside the scope' : 'outside the scope'}` : ''}`);
  if (!mine) return denied(p.perm, p.kind === 'update' || p.kind === 'reassign', trace);
  return { status: 200, error: null, note: p.kind === 'update' ? 'The lead is updated (version incremented)' : 'The lead has a new owner; the change is written to the append-only assignment log', trace };
}
