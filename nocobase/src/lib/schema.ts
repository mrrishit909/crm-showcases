// Pure logic for the product-tour bench. A deliberately small model of the rules in apps/05-nocobase (README "How the model works"):
// fields are metadata, records are plain key/value rows, every schema change is checked against ALL existing records first.
// ponytail: this is a teaching model on synthetic rows; the real checks run in the server against PostgreSQL.

export type FType = 'text' | 'number' | 'date' | 'boolean' | 'select' | 'relation';
export type Val = string | number | boolean | null;
export type Target = 'companies' | 'contacts';

export interface Field {
  id: string;
  key: string;
  label: string;
  type: FType;
  required: boolean;
  archived: boolean;
  options?: string[];
  target?: Target;
}
export interface Rec {
  id: string;
  /** values keyed by field id, so renaming a field only rewrites the stored key shown in the JSON preview */
  v: Record<string, Val>;
}
export interface Filter {
  id: string;
  fieldId: string;
  op: Op;
  value: string;
}
export type Op = 'eq' | 'ne' | 'contains' | 'gt' | 'gte' | 'lt' | 'lte' | 'isNull';

export const TYPE_LABEL: Record<FType, string> = { text: 'Text', number: 'Number', date: 'Date', boolean: 'Yes/No', select: 'Choice', relation: 'Link' };
export const TYPES = Object.keys(TYPE_LABEL) as FType[];
export const DEFAULT_OPTIONS = ['In use', 'Spare', 'Retired'];
export const TARGETS: Record<Target, { label: string; rows: { id: string; name: string }[] }> = {
  companies: { label: 'Companies', rows: [{ id: 'c1', name: 'Northwind Foods' }, { id: 'c2', name: 'Harbor Freight Co' }, { id: 'c3', name: 'Juniper Health' }] },
  contacts: { label: 'Contacts', rows: [{ id: 'p1', name: 'Ada Ortiz' }, { id: 'p2', name: 'Ben Kovacs' }] },
};
export const MAX_TEXT = 40;
export const MAX_FILTERS = 8;
export const MAX_FIELDS = 40;

export const OPS: Record<FType, { op: Op; label: string }[]> = {
  text: [{ op: 'eq', label: 'is' }, { op: 'ne', label: 'is not' }, { op: 'contains', label: 'contains' }, { op: 'isNull', label: 'is empty' }],
  number: [{ op: 'eq', label: 'is' }, { op: 'ne', label: 'is not' }, { op: 'gt', label: 'is above' }, { op: 'gte', label: 'is at least' }, { op: 'lt', label: 'is below' }, { op: 'lte', label: 'is at most' }, { op: 'isNull', label: 'is empty' }],
  date: [{ op: 'eq', label: 'is on' }, { op: 'ne', label: 'is not on' }, { op: 'gt', label: 'is after' }, { op: 'gte', label: 'is on or after' }, { op: 'lt', label: 'is before' }, { op: 'lte', label: 'is on or before' }, { op: 'isNull', label: 'is empty' }],
  boolean: [{ op: 'eq', label: 'is' }],
  select: [{ op: 'eq', label: 'is' }, { op: 'ne', label: 'is not' }, { op: 'isNull', label: 'is empty' }],
  relation: [{ op: 'eq', label: 'is' }, { op: 'isNull', label: 'is empty' }],
};

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
export const KEY_RE = /^[a-z][a-z0-9_]{0,39}$/;
export const isEmpty = (v: Val | undefined) => v === null || v === undefined || v === '';

export const initialFields = (): Field[] => [
  { id: 'f_serial', key: 'serial_number', label: 'Serial number', type: 'text', required: true, archived: false },
  { id: 'f_status', key: 'status', label: 'Status', type: 'select', required: false, archived: false, options: DEFAULT_OPTIONS },
  { id: 'f_company', key: 'company', label: 'Company', type: 'relation', required: false, archived: false, target: 'companies' },
];
export const initialRecs = (): Rec[] => [
  ['SN-1001', 'In use', 'c1'], ['SN-1002', 'Spare', 'c2'], ['SN-1003', 'In use', 'c3'], ['SN-1004', 'Retired', 'c2'], ['SN-1005', 'Spare', 'c1'],
].map(([s, st, c], i) => ({ id: `r${i + 1}`, v: { f_serial: s, f_status: slug(st), f_company: c } }));

export const active = (fields: Field[]) => fields.filter((f) => !f.archived);
export const recLabel = (r: Rec) => String(r.v.f_serial ?? r.id);
export const relName = (t: Target | undefined, id: Val | undefined) => TARGETS[t ?? 'companies'].rows.find((x) => x.id === id)?.name ?? '';

export type Refusal = { field: string; rule: string; count: number; offenders: string[]; message: string; backfillable?: boolean };
type Res<T> = { ok: true; value: T } | { ok: false; refusal: Refusal };
const refuse = (field: Field, rule: string, offenders: string[], message: string, backfillable = false): { ok: false; refusal: Refusal } => ({
  ok: false,
  refusal: { field: field.label, rule, count: offenders.length, offenders, message, backfillable },
});

/** Display text of a stored value. */
export function show(f: Field, v: Val | undefined): string {
  if (isEmpty(v)) return '';
  if (f.type === 'boolean') return v === true || v === 'true' ? 'Yes' : 'No';
  if (f.type === 'relation') return relName(f.target, v);
  if (f.type === 'select') return f.options?.find((o) => slug(o) === v || o === v) ?? String(v);
  return String(v);
}
/** What the JSON preview would hold for a value (select stores its option key, a relation is a separate row so it is not in the JSON). */
export const stored = (f: Field, v: Val | undefined): Val => (isEmpty(v) ? null : f.type === 'select' ? slug(String(v)) : v ?? null);

/** Parse and validate a raw form string against one field. */
export function parse(f: Field, raw: string): { ok: true; value: Val } | { ok: false; msg: string } {
  const s = raw.trim();
  if (s === '') return f.required ? { ok: false, msg: `${f.label} is required.` } : { ok: true, value: null };
  if (f.type === 'text') return s.length > MAX_TEXT ? { ok: false, msg: `${f.label} can be at most ${MAX_TEXT} characters.` } : { ok: true, value: s };
  if (f.type === 'number') return Number.isFinite(Number(s)) ? { ok: true, value: Number(s) } : { ok: false, msg: `${f.label} must be a number.` };
  if (f.type === 'date') return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) ? { ok: true, value: s } : { ok: false, msg: `${f.label} must be a date.` };
  if (f.type === 'boolean') return s === 'true' || s === 'false' ? { ok: true, value: s === 'true' } : { ok: false, msg: `${f.label} must be Yes or No.` };
  if (f.type === 'select') return f.options?.some((o) => slug(o) === s) ? { ok: true, value: s } : { ok: false, msg: `${f.label} must be one of its options.` };
  return TARGETS[f.target ?? 'companies'].rows.some((r) => r.id === s) ? { ok: true, value: s } : { ok: false, msg: `${f.label} must link to an existing row.` };
}
/** Raw form string for a stored value. */
export const raw = (v: Val | undefined) => (isEmpty(v) ? '' : String(v));

export function addField(fields: Field[], label: string, type: FType, target: Target): Res<Field> {
  const l = label.trim();
  const key = slug(l);
  const draft = { id: `f_${Date.now().toString(36)}${fields.length}`, key, label: l, type, required: false, archived: false } as Field;
  if (!l) return refuse(draft, 'name', [], 'Give the field a name.');
  if (!KEY_RE.test(key)) return refuse(draft, 'name', [], 'API names start with a letter and use a to z, 0 to 9 and underscores (up to 40 characters).');
  if (fields.some((f) => f.key === key)) return refuse(draft, 'name', [], `A field named ${key} already exists (archived fields keep their name reserved).`);
  if (active(fields).length >= MAX_FIELDS) return refuse(draft, 'limit', [], `A collection can have ${MAX_FIELDS} active fields.`);
  if (type === 'select') draft.options = DEFAULT_OPTIONS;
  if (type === 'relation') draft.target = target;
  return { ok: true, value: draft };
}

export function rename(fields: Field[], id: string, next: string): Res<string> {
  const f = fields.find((x) => x.id === id)!;
  const key = next.trim();
  if (!KEY_RE.test(key)) return refuse(f, 'name', [], 'API names start with a lowercase letter and use a to z, 0 to 9 and underscores (up to 40 characters).');
  if (fields.some((x) => x.id !== id && x.key === key)) return refuse(f, 'name', [], `A field named ${key} already exists.`);
  return { ok: true, value: key };
}

/** Making a field required needs every record to have a value (or an explicit validated backfill). */
export function checkRequired(f: Field, recs: Rec[]): Res<null> {
  const bad = recs.filter((r) => isEmpty(r.v[f.id]));
  if (!bad.length) return { ok: true, value: null };
  return refuse(f, 'required', bad.map(recLabel), `${bad.length} existing record${bad.length === 1 ? '' : 's'} would break "${f.label}" being required. Nothing was changed.`, true);
}

const SUPPORTED = 'Supported: Number, Date, Yes/No or Choice to Text (lossless); Text to Number or Choice (validated).';
/** Retype a field: lossless to Text, validated from Text, everything else refused with the supported list. */
export function retype(f: Field, to: FType, recs: Rec[]): Res<{ field: Field; recs: Rec[] }> {
  if (to === f.type) return refuse(f, 'type', [], `${f.label} is already ${TYPE_LABEL[to]}.`);
  const set = (fn: (v: Val) => Val | undefined): Rec[] => recs.map((r) => (isEmpty(r.v[f.id]) ? r : { ...r, v: { ...r.v, [f.id]: fn(r.v[f.id] as Val) ?? null } }));
  const next = { ...f, type: to, options: to === 'select' ? DEFAULT_OPTIONS : undefined, target: undefined };
  if (to === 'text' && f.type !== 'relation') return { ok: true, value: { field: next, recs: set((v) => show(f, v)) } };
  if (f.type === 'text' && to === 'number') {
    const bad = recs.filter((r) => !isEmpty(r.v[f.id]) && !Number.isFinite(Number(r.v[f.id])));
    return bad.length
      ? refuse(f, 'type', bad.map(recLabel), `${bad.length} existing value${bad.length === 1 ? ' is' : 's are'} not a number, so ${f.label} cannot become Number. Nothing was changed.`)
      : { ok: true, value: { field: next, recs: set((v) => Number(v)) } };
  }
  if (f.type === 'text' && to === 'select') {
    const bad = recs.filter((r) => !isEmpty(r.v[f.id]) && !DEFAULT_OPTIONS.some((o) => o === r.v[f.id]));
    return bad.length
      ? refuse(f, 'type', bad.map(recLabel), `${bad.length} existing value${bad.length === 1 ? ' is' : 's are'} not one of ${DEFAULT_OPTIONS.join(', ')}. Nothing was changed.`)
      : { ok: true, value: { field: next, recs: set((v) => slug(String(v))) } };
  }
  return refuse(f, 'type', [], `${TYPE_LABEL[f.type]} cannot become ${TYPE_LABEL[to]}. ${SUPPORTED}`);
}

/** One filter against one record. `ne` includes records with no value, `contains` is literal (as in the real filter rules). */
export function matches(f: Field, r: Rec, flt: Filter): boolean {
  const v = r.v[f.id];
  if (flt.op === 'isNull') return isEmpty(v);
  if (flt.op === 'ne') return isEmpty(v) || !eq(f, v as Val, flt.value);
  if (isEmpty(v)) return false;
  if (flt.op === 'eq') return eq(f, v as Val, flt.value);
  if (flt.op === 'contains') return String(v).toLowerCase().includes(flt.value.toLowerCase());
  const a = f.type === 'number' ? Number(v) : String(v);
  const b = f.type === 'number' ? Number(flt.value) : flt.value;
  if (flt.value === '' || (typeof b === 'number' && Number.isNaN(b))) return false;
  return flt.op === 'gt' ? a > b : flt.op === 'gte' ? a >= b : flt.op === 'lt' ? a < b : a <= b;
}
const eq = (f: Field, v: Val, value: string) => (f.type === 'number' ? Number(v) === Number(value) : String(v) === value);
