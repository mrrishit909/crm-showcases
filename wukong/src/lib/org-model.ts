/**
 * One data model, one rule. Mirrors the rule the app computes in PostgreSQL (apps/09-wukong/src/server/services/access.ts, read-only here):
 * the owner sees every department; a member sees their own department; a manager also sees every department below theirs, except that a
 * restricted department hides itself and everything under it from the departments above it (its own members still see it).
 * Synthetic data for the product tour; the Legal lead's name is invented for this page.
 */
export interface Dept { id: string; name: string; parent: string | null; restricted: boolean }
export interface Lead { id: string; name: string; dept: string }
export interface Viewer { id: string; role: 'owner' | 'manager' | 'agent'; person: string; title: string; dept: string | null }

export const DEPTS: Dept[] = [
  { id: 'co', name: 'Cedar Group', parent: null, restricted: false },
  { id: 'sales', name: 'Sales', parent: 'co', restricted: false },
  { id: 'amer', name: 'Sales AMER', parent: 'sales', restricted: false },
  { id: 'emea', name: 'Sales EMEA', parent: 'sales', restricted: false },
  { id: 'legal', name: 'Legal', parent: 'co', restricted: true },
];

export const LEADS: Lead[] = [
  { id: 'l1', name: 'Cedric Board', dept: 'co' },
  { id: 'l2', name: 'Harper Quinn', dept: 'sales' },
  { id: 'l3', name: "Declan O'Brien", dept: 'amer' },
  { id: 'l4', name: 'Chen Wei 陈伟', dept: 'amer' },
  { id: 'l5', name: 'Beatriz Souza', dept: 'amer' },
  { id: 'l6', name: 'Fatima Al-Sayed', dept: 'emea' },
  { id: 'l7', name: 'Jan de Vries', dept: 'emea' },
  { id: 'l8', name: 'Amélie Fontaine', dept: 'emea' },
  { id: 'l9', name: 'Matteo Ricci', dept: 'emea' },
  { id: 'l10', name: 'Åsa Öberg', dept: 'emea' },
  { id: 'l11', name: 'Zoë Kowalski', dept: 'emea' },
  { id: 'l12', name: 'Orla Finch', dept: 'legal' },
];

export const VIEWERS: Viewer[] = [
  { id: 'owner', role: 'owner', person: 'Olivia Owner', title: 'Workspace owner', dept: null },
  { id: 'ceo', role: 'manager', person: 'Clara Cedar', title: 'Manager of Cedar Group', dept: 'co' },
  { id: 'sales', role: 'manager', person: 'Sam Salazar', title: 'Manager of Sales', dept: 'sales' },
  { id: 'emea', role: 'agent', person: 'Zoë Brandt', title: 'Agent in Sales EMEA', dept: 'emea' },
  { id: 'amer', role: 'agent', person: 'Andre Alves', title: 'Agent in Sales AMER', dept: 'amer' },
  { id: 'legal', role: 'manager', person: 'Lena Lund', title: 'Manager of Legal', dept: 'legal' },
];

/** The rule: ids of the departments a viewer may see. */
export function visibleDepts(depts: Dept[], v: Viewer): Set<string> {
  if (v.role === 'owner') return new Set(depts.map((d) => d.id));
  const out = new Set<string>(v.dept ? [v.dept] : []);
  const down = (id: string) => depts.filter((d) => d.parent === id && !d.restricted).forEach((d) => (out.add(d.id), down(d.id)));
  if (v.role === 'manager' && v.dept) down(v.dept);
  return out;
}

/** Why a viewer can or cannot see a department, in one sentence (uses the same rule above). */
export function explain(depts: Dept[], v: Viewer, id: string): { visible: boolean; why: string } {
  const byId = (i: string | null) => depts.find((d) => d.id === i);
  const visible = visibleDepts(depts, v).has(id);
  if (visible) {
    if (v.role === 'owner') return { visible, why: 'The owner sees every department.' };
    if (v.dept === id) return { visible, why: `Member of ${byId(id)?.name}: their own department.` };
    return { visible, why: `Below ${byId(v.dept)?.name}, which they manage, with no restricted department in between.` };
  }
  const path: Dept[] = [];
  for (let d = byId(id); d; d = byId(d.parent)) path.unshift(d);
  const from = path.findIndex((d) => d.id === v.dept);
  const blocker = from >= 0 ? path.slice(from + 1).find((d) => d.restricted) : undefined;
  if (blocker) return { visible, why: `${blocker.name} is restricted: it hides itself and everything below it from the departments above.` };
  return { visible, why: v.role === 'agent' ? 'Agents see only their own department.' : 'Outside their branch of the chart.' };
}

export const leadsSeen = (depts: Dept[], v: Viewer) => {
  const vis = visibleDepts(depts, v);
  return LEADS.filter((l) => vis.has(l.dept));
};
