import { Reveal } from '@showcase/kit';
import { config } from '../site.config';

const Weft = () => (
  <>
    <span className="weft weft-v lg:hidden" aria-hidden="true" />
    <span className="weft weft-h hidden w-10 shrink-0 lg:block xl:w-14" aria-hidden="true" />
  </>
);

/** Original CSS diagram of how the app is built. Every box is a fact from apps/05-nocobase/README.md "How the model works". */
export function Diagram() {
  return (
    <div>
      <Reveal className="flex flex-col lg:flex-row lg:items-stretch" >
        <div className="node lg:w-[26%] lg:self-center">
          <p className="mono">Browser</p>
          <h3>The owner edits the model</h3>
          <ul className="mt-3 grid gap-2">
            <li>Builder: collections and fields (owner only)</li>
            <li>Forms, lists and filters generated for everyone</li>
            <li>Saved views per collection</li>
          </ul>
        </div>
        <Weft />
        <div className="grid gap-4 lg:w-[34%]">
          <div className="node">
            <p className="mono">src/shared/fields.ts</p>
            <h3>One set of field rules</h3>
            <p className="mt-2">Pure TypeScript. The server validates every create and update with it, and the generated forms read the same settings: max length, min, max, step and options. Unknown keys are refused.</p>
          </div>
          <div className="node">
            <p className="mono">schema service</p>
            <h3>One place for every schema change</h3>
            <p className="mt-2">Owner only. The collection row is locked, the version is bumped, a revision is written and audited. Every change is checked against all existing records first; if a check fails nothing changes.</p>
          </div>
        </div>
        <Weft />
        <div className="node lg:w-[34%]">
          <p className="mono">PostgreSQL 16</p>
          <h3>Metadata, one records table, link rows</h3>
          <ul className="mt-3 grid gap-3">
            <li><span className="mono">CollectionDefinition, FieldDefinition, ViewDefinition, CollectionPermission</span><br />Metadata rows. Creating a collection adds a row, never a table.</li>
            <li><span className="mono">DynamicRecord</span><br />Every record of every collection: one table, one jsonb column.</li>
            <li><span className="mono">DynamicRelation</span><br />Links are separate rows with composite foreign keys, so the database enforces the target, its collection and its workspace.</li>
            <li><span className="mono">SchemaRevision</span><br />Append-only: triggers refuse UPDATE, DELETE and TRUNCATE.</li>
          </ul>
        </div>
      </Reveal>
      <p className="mt-6 max-w-3xl text-[color:var(--muted)]">The running app has no DDL privilege and nothing a browser sends is executed as SQL, so a collection can never become a SQL table, column or index.</p>
      <ul className="mt-8 flex flex-wrap gap-2" aria-label="Stack">
        {config.stack.map((s) => <li key={s} className="badge mono">{s}</li>)}
      </ul>
    </div>
  );
}
