import type { SiteConfig } from '@showcase/kit';

const GATES = [
  ['Navigation and pages', 'The menu is built from the modules that are on. A page of an off module renders an explanation instead of its content.'],
  ['API route guard', 'Every endpoint declares its module. The pipeline asks the database first and answers 403 module_disabled for an off module.'],
  ['Write-guard triggers', 'Database triggers refuse writes to an off module’s tables, whatever code path tries.'],
  ['Event handlers', 'Confirming an order raises order.confirmed. Inventory reserves stock and Invoicing can draft an invoice, only while they are on.'],
  ['Worker', 'A separate process. Each pass (every 20 seconds) it asks which workspaces have a module on right now and touches only those.'],
  ['Audit trail', 'Every enable, disable (with where a cascade came from), setting change, export and data deletion is recorded with who and when.'],
] as const;

export function Build({ config }: { config: SiteConfig }) {
  return (
    <div className="build">
      <div className="build__spine">
        <div className="build__node">
          <p className="mono build__tag">Source of truth</p>
          <h3>Module registry</h3>
          <p>Typed, built into the repository: id, version, dependencies, navigation, permissions, API prefixes, settings, events and scheduled handlers. There is no loader for uploaded or downloaded code.</p>
        </div>
        <div className="build__node">
          <p className="mono build__tag">State</p>
          <h3>Per-workspace switches</h3>
          <p>Only the owner flips them. Dependencies are enforced in the service and by database triggers, backed by a read-only catalogue table that a test compares with the registry.</p>
        </div>
      </div>
      <div className="build__ask" aria-hidden="true"><span className="mono">asked by</span></div>
      <ul className="build__gates">
        {GATES.map(([t, d], i) => (
          <li key={t}>
            <span className="mono build__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <h3>{t}</h3>
            <p>{d}</p>
          </li>
        ))}
      </ul>
      <div className="build__stack">
        <h3 className="mono">Stack</h3>
        <ul>{config.stack.map((s) => <li key={s}>{s}</li>)}</ul>
      </div>
    </div>
  );
}
