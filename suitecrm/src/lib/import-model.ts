/**
 * Import row validation, a read-only COPY of the rules in apps/11-suitecrm/src/server/services/imports.ts (validateRow) and the sample file
 * apps/11-suitecrm/public/samples/mixed-contacts.csv (company names changed). Runs in the page on whatever text is in the box; nothing is uploaded anywhere.
 */
export const SAMPLE_CSV = `First Name,Last Name,Email,Phone,Job Title,Lead Source,Company
Priya,Raman,priya.raman@harborline.example.test,555-0111,Procurement lead,REFERRAL,Harborline Partners
Tomas,Berg,tomas.berg@fjord.example.test,555-0112,Operations manager,EVENT,Fjord Marine
Mei,Chen,mei.chen@lantern.example.test,,CFO,WEB,Lantern Foods
,Unknown,missing.first@example.test,,Buyer,WEB,Lantern Foods
Jonas,,missing.last@example.test,,Buyer,WEB,Lantern Foods
Nora,Quist,not-an-email,,Planner,WEB,Fjord Marine
Hugo,Strand,hugo.strand@fjord.example.test,,Buyer,TELEPATHY,Fjord Marine
=SUM(1+1),Formula,formula.person@example.test,,@HYPERLINK("http://example.test"),WEB,=Evil Company
Priya,Raman-Dup,priya.raman@harborline.example.test,,Duplicate of row 1,WEB,Harborline Partners
Aisha,Khan,,555-0113,Analyst,OUTBOUND,Lantern Foods
`;

export const SOURCES = ['WEB', 'REFERRAL', 'EVENT', 'OUTBOUND', 'IMPORT'] as const;
export const LIMITS = { rows: 5000, columns: 30, cell: 500, chunk: 200 } as const;
const TARGETS = ['firstName', 'lastName', 'email', 'phone', 'title', 'source', 'company'] as const;
type Target = (typeof TARGETS)[number];
const ALIASES: Record<Target, string[]> = {
  firstName: ['first name', 'firstname', 'first_name', 'given name'],
  lastName: ['last name', 'lastname', 'last_name', 'surname', 'family name'],
  email: ['email', 'e-mail', 'email address'],
  phone: ['phone', 'telephone', 'mobile'],
  title: ['job title', 'title', 'position'],
  source: ['lead source', 'source'],
  company: ['company', 'account', 'organisation', 'organization'],
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Minimal RFC 4180 reader: quotes, doubled quotes, commas and newlines inside quotes, CRLF. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (q) {
      if (c === '"' && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((x) => x.trim() !== ''));
}

export interface RowError { field: Target; message: string; value: string | null }
export interface CheckedRow {
  n: number;
  name: string;
  email: string;
  errors: RowError[];
  repeatOf: number | null;
  notes: string[];
}
export interface Check {
  problem: string | null;
  mapping: Record<Target, string | null>;
  rows: CheckedRow[];
  valid: number;
  withErrors: number;
  repeated: number;
  created: number;
  skipped: number;
}

export function check(text: string): Check {
  const empty = { rows: [], valid: 0, withErrors: 0, repeated: 0, created: 0, skipped: 0 };
  const mapping = Object.fromEntries(TARGETS.map((t) => [t, null])) as Record<Target, string | null>;
  const all = parseCsv(text);
  if (all.length < 2) return { problem: 'The file needs a header row and at least one data row.', mapping, ...empty };
  const [header, ...data] = all as [string[], ...string[][]];
  if (data.length > LIMITS.rows) return { problem: `More than ${LIMITS.rows.toLocaleString('en-US')} rows: the app refuses the file.`, mapping, ...empty };
  if (header.length > LIMITS.columns) return { problem: `More than ${LIMITS.columns} columns: the app refuses the file.`, mapping, ...empty };
  const used = new Set<string>();
  for (const t of TARGETS) {
    const hit = header.find((h) => !used.has(h) && (ALIASES[t].includes(h.trim().toLowerCase()) || h.trim().toLowerCase() === t.toLowerCase()));
    mapping[t] = hit ?? null;
    if (hit) used.add(hit);
  }
  if (!mapping.firstName || !mapping.lastName) return { problem: 'No column was matched to first name or last name, so every row would be rejected. Map the columns in the app.', mapping, ...empty };
  const seen = new Map<string, number>();
  const rows: CheckedRow[] = [];
  data.forEach((cells, i) => {
    const get = (t: Target) => {
      const h = mapping[t];
      const idx = h ? header.indexOf(h) : -1;
      return idx >= 0 ? (cells[idx] ?? '') : '';
    };
    const errors: RowError[] = [];
    const bad = (field: Target, message: string) => errors.push({ field, message, value: get(field).slice(0, 100) || null });
    const first = get('firstName').trim();
    const last = get('lastName').trim();
    const email = get('email').trim().toLowerCase();
    const source = get('source').trim().toUpperCase();
    if (!first) bad('firstName', 'First name is required');
    else if (first.length > 100) bad('firstName', 'First name is longer than 100 characters');
    if (!last) bad('lastName', 'Last name is required');
    else if (last.length > 100) bad('lastName', 'Last name is longer than 100 characters');
    if (email && (!EMAIL_RE.test(email) || email.length > 254)) bad('email', 'Not a valid email address');
    if (get('phone').trim().length > 40) bad('phone', 'Phone is longer than 40 characters');
    if (get('title').trim().length > 100) bad('title', 'Job title is longer than 100 characters');
    if (source && !(SOURCES as readonly string[]).includes(source)) bad('source', `Source must be one of ${SOURCES.join(', ')}`);
    if (get('company').trim().length > 200) bad('company', 'Company is longer than 200 characters');
    if (cells.some((c) => c.length > LIMITS.cell)) errors.push({ field: 'firstName', message: `A cell is longer than ${LIMITS.cell} characters`, value: null });
    const n = i + 1;
    let repeatOf: number | null = null;
    if (!errors.length && email) {
      const prev = seen.get(email);
      if (prev) repeatOf = prev;
      else seen.set(email, n);
    }
    const notes = cells.some((c) => /^[=+\-@]/.test(c.trim())) && !errors.length ? ['A cell starts with = + - or @: stored as text, neutralised when exported'] : [];
    rows.push({ n, name: `${first} ${last}`.trim() || '(blank)', email, errors, repeatOf, notes });
  });
  const withErrors = rows.filter((r) => r.errors.length).length;
  const repeated = rows.filter((r) => !r.errors.length && r.repeatOf).length;
  const valid = rows.length - withErrors;
  return { problem: null, mapping, rows, valid, withErrors, repeated, created: valid - repeated, skipped: repeated };
}
