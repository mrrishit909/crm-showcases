/**
 * The one model behind the report builder. It is a read-only COPY of the rules in apps/11-suitecrm/src/server/reports/catalog.ts and definition.ts
 * (the public site must build standalone, so it cannot import from apps/). The catalogue below describes what may be asked, validate() enforces it,
 * and run() computes results from that same description over a small synthetic dataset generated here from a seed. SQL text is shown only as the
 * catalogue's constant fragments; nothing is executed against a database.
 */
export type Entity = 'CONTACT' | 'ACCOUNT' | 'OPPORTUNITY';
export type FieldKind = 'enum' | 'number' | 'date' | 'text' | 'id';
export type Fn = 'count' | 'sum' | 'avg' | 'min' | 'max';
export const BUCKETS = ['day', 'week', 'month', 'quarter', 'year'] as const;
export type Bucket = (typeof BUCKETS)[number];
export const PRESETS = ['last7', 'last30', 'last90', 'last365', 'thisYear'] as const;
export type Preset = (typeof PRESETS)[number];
export const PRESET_LABEL: Record<Preset, string> = { last7: 'Last 7 days', last30: 'Last 30 days', last90: 'Last 90 days', last365: 'Last 365 days', thisYear: 'This year' };
export const MAX_GROUPS = 500;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
/** The demo's "today" is fixed so every preset gives the same answer on every visit. */
export const AS_OF = '2026-10-17';

export interface FieldDef {
  label: string;
  kind: FieldKind;
  /** the catalogue's SQL constant for this name (copied, shown for transparency, never executed here) */
  sql: string;
  values?: readonly string[];
  group?: boolean;
  filter?: boolean;
  aggregate?: boolean;
}
export interface EntityDef { label: string; fields: Record<string, FieldDef> }

export const INDUSTRY = ['SOFTWARE', 'FINANCE', 'HEALTHCARE', 'RETAIL', 'MANUFACTURING', 'EDUCATION', 'OTHER'] as const;
export const REGION = ['NA', 'EMEA', 'APAC', 'LATAM'] as const;
const SOURCE = ['WEB', 'REFERRAL', 'EVENT', 'OUTBOUND', 'IMPORT'] as const;
const STAGE = ['PROSPECT', 'QUALIFIED', 'PROPOSAL', 'WON', 'LOST'] as const;

const industry = (sql: string): FieldDef => ({ label: 'Industry', kind: 'enum', sql, values: INDUSTRY, group: true, filter: true });
const region = (sql: string): FieldDef => ({ label: 'Region', kind: 'enum', sql, values: REGION, group: true, filter: true });
const created = (sql: string): FieldDef => ({ label: 'Created', kind: 'date', sql, group: true, filter: true });
const owner = (sql: string): FieldDef => ({ label: 'Owner', kind: 'id', sql, group: true, filter: true });

export const CATALOG: Record<Entity, EntityDef> = {
  CONTACT: {
    label: 'Contacts',
    fields: {
      source: { label: 'Source', kind: 'enum', sql: 'c."source"', values: SOURCE, group: true, filter: true },
      createdAt: created('c."createdAt"'),
      accountIndustry: { ...industry('a."industry"'), label: 'Account industry' },
      accountRegion: { ...region('a."region"'), label: 'Account region' },
      ownerId: owner('c."ownerId"'),
    },
  },
  ACCOUNT: {
    label: 'Accounts',
    fields: { industry: industry('a."industry"'), region: region('a."region"'), createdAt: created('a."createdAt"'), ownerId: owner('a."ownerId"') },
  },
  OPPORTUNITY: {
    label: 'Opportunities',
    fields: {
      stage: { label: 'Stage', kind: 'enum', sql: 'o."stage"', values: STAGE, group: true, filter: true },
      amountCents: { label: 'Amount (cents)', kind: 'number', sql: 'o."amountCents"', filter: true, aggregate: true },
      createdAt: created('o."createdAt"'),
      closeDate: { label: 'Close date', kind: 'date', sql: 'o."closeDate"', group: true, filter: true },
      wonAt: { label: 'Won at', kind: 'date', sql: 'o."wonAt"', group: true, filter: true },
      accountIndustry: { ...industry('a."industry"'), label: 'Account industry' },
      accountRegion: { ...region('a."region"'), label: 'Account region' },
      accountName: { label: 'Account', kind: 'text', sql: 'a."name"', group: true },
      ownerId: owner('o."ownerId"'),
    },
  },
};
export const ENTITIES = Object.keys(CATALOG) as Entity[];

export type Scalar = string | number;
export type Op = 'eq' | 'ne' | 'in' | 'gt' | 'gte' | 'lt' | 'lte';
export interface ReportDef {
  entity: Entity;
  filters: { field: string; op: Op; value: Scalar | Scalar[] }[];
  groupBy: { field: string; bucket?: Bucket }[];
  metrics: { fn: Fn; field?: string }[];
  timeRange?: { field: string; preset?: Preset; from?: string; to?: string };
  sort?: { by: 'group' | 'metric'; dir: 'asc' | 'desc' };
  limit: number;
}
export interface Problem { path: string; message: string }

/** Same checks, same wording, as validateAgainstCatalog in definition.ts. Every problem is returned at once. */
export function validate(d: ReportDef): Problem[] {
  const out: Problem[] = [];
  const fields = CATALOG[d.entity]?.fields;
  if (!fields) return [{ path: 'entity', message: `"${String(d.entity)}" is not an entity in the catalogue` }];
  const label = CATALOG[d.entity].label;
  const need = (path: string, key: string, can: 'group' | 'filter' | 'aggregate') => {
    const f = Object.hasOwn(fields, key) ? fields[key] : undefined;
    if (!f) out.push({ path, message: `"${key}" is not a field of ${label}` });
    else if (!f[can]) out.push({ path, message: `"${key}" cannot be used to ${can}` });
    return f;
  };
  d.filters.forEach((flt, i) => {
    const f = need(`filters.${i}.field`, flt.field, 'filter');
    if (!f) return;
    const vals = Array.isArray(flt.value) ? flt.value : [flt.value];
    if ((flt.op === 'in') !== Array.isArray(flt.value)) out.push({ path: `filters.${i}.value`, message: 'Use a list with "in" and a single value otherwise' });
    if (f.kind === 'enum') {
      if (!['eq', 'ne', 'in'].includes(flt.op)) out.push({ path: `filters.${i}.op`, message: 'Enum fields support is, is not and is one of' });
      for (const v of vals) if (typeof v !== 'string' || !f.values!.includes(v)) out.push({ path: `filters.${i}.value`, message: `"${String(v)}" is not one of ${f.values!.join(', ')}` });
    } else if (f.kind === 'number') {
      if (flt.op === 'in') out.push({ path: `filters.${i}.op`, message: 'Numeric fields compare with =, !=, >, >=, <, <=' });
      for (const v of vals) if (typeof v !== 'number') out.push({ path: `filters.${i}.value`, message: 'Expected a whole number' });
    } else if (f.kind === 'date') {
      if (flt.op === 'in' || flt.op === 'ne') out.push({ path: `filters.${i}.op`, message: 'Dates compare with =, >, >=, <, <=' });
      for (const v of vals) if (typeof v !== 'string' || !ISO_DATE.test(v) || Number.isNaN(Date.parse(v))) out.push({ path: `filters.${i}.value`, message: 'Expected a date as YYYY-MM-DD' });
    } else if (f.kind === 'id') {
      if (!['eq', 'ne', 'in'].includes(flt.op)) out.push({ path: `filters.${i}.op`, message: 'Use is, is not or is one of' });
      for (const v of vals) if (typeof v !== 'string' || v.length > 64) out.push({ path: `filters.${i}.value`, message: 'Expected an id' });
    }
  });
  d.groupBy.forEach((g, i) => {
    const f = need(`groupBy.${i}.field`, g.field, 'group');
    if (!f) return;
    if (g.bucket && f.kind !== 'date') out.push({ path: `groupBy.${i}.bucket`, message: 'Only date fields can be grouped into time buckets' });
    if (f.kind === 'date' && !g.bucket) out.push({ path: `groupBy.${i}.bucket`, message: 'Group a date field by day, week, month, quarter or year' });
  });
  if (d.groupBy.length > 2) out.push({ path: 'groupBy', message: 'At most two groupings' });
  if (new Set(d.groupBy.map((g) => g.field)).size !== d.groupBy.length) out.push({ path: 'groupBy', message: 'Each field can be grouped once' });
  d.metrics.forEach((m, i) => {
    if (m.fn === 'count') {
      if (m.field) out.push({ path: `metrics.${i}.field`, message: 'Count does not take a field' });
      return;
    }
    if (!m.field) out.push({ path: `metrics.${i}.field`, message: `${m.fn} needs a numeric field` });
    else need(`metrics.${i}.field`, m.field, 'aggregate');
  });
  if (d.metrics.length < 1 || d.metrics.length > 4) out.push({ path: 'metrics', message: 'Choose one to four measures' });
  if (d.timeRange) {
    const t = d.timeRange;
    const f = need('timeRange.field', t.field, 'filter');
    if (f && f.kind !== 'date') out.push({ path: 'timeRange.field', message: 'The time range needs a date field' });
    if (!t.preset && !t.from && !t.to) out.push({ path: 'timeRange', message: 'Choose a preset or a from/to date' });
    if (t.preset && (t.from || t.to)) out.push({ path: 'timeRange', message: 'Use either a preset or from/to dates, not both' });
    if (t.from && t.to && t.from > t.to) out.push({ path: 'timeRange', message: 'The start date is after the end date' });
  }
  return out;
}

/* ---------- synthetic data: a seeded deterministic generator, nothing random at run time ---------- */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const OWNERS = ['u-aria', 'u-bede', 'u-cato', 'u-dara', 'u-elio', 'u-fern'] as const;
/** Access scopes mirror the app: owners see everything; a member sees what they own plus what nobody owns. */
export const SCOPES = ['owner', ...OWNERS.slice(0, 2).map((o) => `member:${o}`)] as const;
export type Scope = (typeof SCOPES)[number];

export interface Row { id: string; ownerId: string | null; [k: string]: string | number | null }
export interface Dataset { CONTACT: Row[]; ACCOUNT: Row[]; OPPORTUNITY: Row[] }

const DAY = 86400000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const ADJ = ['Amber', 'Birch', 'Cobalt', 'Dune', 'Ember', 'Fjord', 'Garnet', 'Harbor', 'Indigo', 'Juniper', 'Kestrel', 'Lantern', 'Marlow', 'Nimbus', 'Onyx', 'Pallas'];
const NOUN = ['Works', 'Foods', 'Logistics', 'Clinics', 'Systems', 'Analytics', 'Labs', 'Textiles', 'Partners', 'Supply'];

export function generate(seed = 20261017): Dataset {
  const rnd = mulberry32(seed);
  const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)]!;
  const asOf = Date.parse(AS_OF);
  const when = (maxDays: number) => asOf - Math.floor(Math.pow(rnd(), 0.85) * maxDays) * DAY;
  const ownerOrNull = () => (rnd() < 0.12 ? null : pick(OWNERS));
  const ACCOUNT: Row[] = [];
  const used = new Set<string>();
  while (ACCOUNT.length < 40) {
    const name = `${pick(ADJ)} ${pick(NOUN)}`;
    if (used.has(name)) continue;
    used.add(name);
    ACCOUNT.push({ id: `a-${ACCOUNT.length}`, name, industry: pick(INDUSTRY), region: pick(REGION), createdAt: iso(when(900)), ownerId: ownerOrNull() });
  }
  const CONTACT: Row[] = Array.from({ length: 320 }, (_, i) => {
    const a = ACCOUNT[Math.floor(Math.pow(rnd(), 1.4) * ACCOUNT.length)]!;
    return { id: `c-${i}`, accountId: a.id, source: pick(SOURCE), createdAt: iso(when(700)), accountIndustry: a.industry, accountRegion: a.region, ownerId: ownerOrNull() };
  });
  const OPPORTUNITY: Row[] = Array.from({ length: 260 }, (_, i) => {
    const a = ACCOUNT[Math.floor(Math.pow(rnd(), 1.4) * ACCOUNT.length)]!;
    const stage = pick(['PROSPECT', 'PROSPECT', 'QUALIFIED', 'QUALIFIED', 'PROPOSAL', 'PROPOSAL', 'WON', 'WON', 'LOST'] as const);
    const createdMs = when(540);
    const closeMs = createdMs + Math.floor(rnd() * 120 + 14) * DAY;
    const amountCents = Math.round(Math.exp(rnd() * 3.4 + 8.4)) * 100; // about $4,400 to $133,000
    return {
      id: `o-${i}`,
      stage,
      amountCents,
      createdAt: iso(createdMs),
      closeDate: iso(closeMs),
      wonAt: stage === 'WON' ? iso(Math.min(asOf, closeMs)) : null,
      accountName: a.name as string,
      accountIndustry: a.industry,
      accountRegion: a.region,
      ownerId: ownerOrNull(),
    };
  });
  return { CONTACT, ACCOUNT, OPPORTUNITY };
}

/* ---------- running a definition ---------- */
export const money = (cents: number) => `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function bucketKey(d: string, b: Bucket): string {
  const t = Date.parse(d);
  const dt = new Date(t);
  if (b === 'day') return d;
  if (b === 'month') return d.slice(0, 7);
  if (b === 'year') return d.slice(0, 4);
  if (b === 'quarter') return `${d.slice(0, 4)}-Q${Math.floor(dt.getUTCMonth() / 3) + 1}`;
  const dow = (dt.getUTCDay() + 6) % 7; // Monday start
  return `${iso(t - dow * DAY)} (wk)`;
}
function cmp(op: Op, a: Scalar, b: Scalar | Scalar[]): boolean {
  if (op === 'in') return (b as Scalar[]).includes(a);
  const v = b as Scalar;
  return op === 'eq' ? a === v : op === 'ne' ? a !== v : op === 'gt' ? a > v : op === 'gte' ? a >= v : op === 'lt' ? a < v : a <= v;
}
export function rangeOf(t: NonNullable<ReportDef['timeRange']>): { from: string; to: string } {
  if (t.preset === 'thisYear') return { from: `${AS_OF.slice(0, 4)}-01-01`, to: AS_OF };
  if (t.preset) return { from: iso(Date.parse(AS_OF) - ({ last7: 7, last30: 30, last90: 90, last365: 365 } as const)[t.preset] * DAY), to: AS_OF };
  return { from: t.from ?? '0000-01-01', to: t.to ?? '9999-12-31' };
}

export interface Result {
  groups: { key: string[]; values: number[] }[];
  total: number[];
  scanned: number;
  matched: number;
  truncated: boolean;
}
export function inScope(r: Row, scope: Scope): boolean {
  return scope === 'owner' || r.ownerId === null || r.ownerId === scope.slice('member:'.length);
}

/** Computes the result in the page from the same definition the validator checks. Throws if the definition is not valid. */
export function run(d: ReportDef, data: Dataset, scope: Scope): Result {
  const problems = validate(d);
  if (problems.length) throw new Error(`Refused: ${problems.length} problem${problems.length === 1 ? '' : 's'}`);
  const visible = data[d.entity].filter((r) => inScope(r, scope));
  const range = d.timeRange ? rangeOf(d.timeRange) : null;
  const rows = visible.filter((r) => {
    for (const f of d.filters) {
      const v = r[f.field];
      if (v === null || v === undefined || !cmp(f.op, v, f.value)) return false;
    }
    if (d.timeRange && range) {
      const v = r[d.timeRange.field];
      if (typeof v !== 'string' || v < range.from || v > range.to) return false;
    }
    return true;
  });
  const agg = (rs: Row[]) =>
    d.metrics.map((m) => {
      if (m.fn === 'count') return rs.length;
      const xs = rs.map((r) => r[m.field!]).filter((x): x is number => typeof x === 'number');
      if (!xs.length) return 0;
      return m.fn === 'sum' ? xs.reduce((s, x) => s + x, 0) : m.fn === 'avg' ? Math.round(xs.reduce((s, x) => s + x, 0) / xs.length) : m.fn === 'min' ? Math.min(...xs) : Math.max(...xs);
    });
  const buckets = new Map<string, { key: string[]; rows: Row[] }>();
  for (const r of rows) {
    const key = d.groupBy.map((g) => {
      const v = r[g.field];
      if (v === null || v === undefined) return '(none)';
      return g.bucket ? bucketKey(String(v), g.bucket) : String(v);
    });
    const k = key.join('\u0000');
    const b = buckets.get(k) ?? { key, rows: [] };
    b.rows.push(r);
    buckets.set(k, b);
  }
  let groups = [...buckets.values()].map((b) => ({ key: b.key, values: agg(b.rows) }));
  const sort = d.sort ?? { by: 'metric', dir: 'desc' };
  const sgn = sort.dir === 'asc' ? 1 : -1;
  groups.sort((x, y) => (sort.by === 'group' ? sgn * x.key.join(' ').localeCompare(y.key.join(' ')) : sgn * (x.values[0]! - y.values[0]!)) || x.key.join(' ').localeCompare(y.key.join(' ')));
  const cap = Math.min(d.limit, MAX_GROUPS);
  const truncated = groups.length > cap;
  groups = groups.slice(0, cap);
  return { groups, total: agg(rows), scanned: visible.length, matched: rows.length, truncated };
}

export function metricLabel(m: { fn: Fn; field?: string }, entity: Entity): string {
  if (m.fn === 'count') return `Count of ${CATALOG[entity].label.toLowerCase()}`;
  const f = CATALOG[entity].fields[m.field!];
  return `${{ sum: 'Sum', avg: 'Average', min: 'Minimum', max: 'Maximum' }[m.fn]} of ${f ? f.label.toLowerCase() : m.field}`;
}
export const isMoney = (m: { fn: Fn; field?: string }) => m.fn !== 'count' && m.field === 'amountCents';

export const DEFAULT_DEF: ReportDef = {
  entity: 'OPPORTUNITY',
  filters: [],
  groupBy: [{ field: 'stage' }, { field: 'accountRegion' }],
  metrics: [{ fn: 'count' }, { fn: 'sum', field: 'amountCents' }],
  sort: { by: 'metric', dir: 'desc' },
  limit: 100,
};

/** Definitions the builder form cannot produce but an API caller could try: the model refuses them. */
export const REFUSED_EXAMPLES: { label: string; def: ReportDef }[] = [
  { label: 'Group by a field that is not in the catalogue', def: { ...DEFAULT_DEF, groupBy: [{ field: 'email' }], metrics: [{ fn: 'count' }] } },
  { label: 'Sum a text field and filter with an injected value', def: { entity: 'OPPORTUNITY', filters: [{ field: 'stage', op: 'eq', value: "WON'; DROP TABLE \"Contact\";--" }], groupBy: [{ field: 'accountName' }], metrics: [{ fn: 'sum', field: 'accountName' }], limit: 100 } },
  { label: 'Bucket a non-date field and group the same field twice', def: { entity: 'CONTACT', filters: [], groupBy: [{ field: 'source', bucket: 'month' }, { field: 'source' }], metrics: [{ fn: 'count' }], limit: 100 } },
];
