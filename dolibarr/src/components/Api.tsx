'use client';
import { ENDPOINTS, countLabel, nameOf, request, type ModuleId, type On, type Records } from '../rack/model';

/** What the route guard answers for each endpoint of each module, for the switches as they are right now. */
export function Api({ on, records, selected, onSelect }: { on: On; records: Records; selected: string; onSelect: (path: string) => void }) {
  const res = request(on, selected);
  const m = res.module as ModuleId;
  return (
    <div className="api">
      <ul className="api__list" aria-label="API endpoints">
        {ENDPOINTS.map((e) => {
          const ok = on.has(e.module);
          return (
            <li key={e.path}>
              <button type="button" className="api__row" aria-pressed={selected === e.path} onClick={() => onSelect(e.path)}>
                <span className="api__path">GET /api/v1{e.path}</span>
                <span className="api__mod">{nameOf(e.module)}</span>
                <span className="api__code" data-ok={ok}>{ok ? '200' : '403'}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="api__res" aria-live="polite">
        <p className="mono api__req">GET /api/v1{selected}</p>
        {res.status === 200 ? (
          <>
            <p className="api__status" data-ok="true">200 OK</p>
            <p>{nameOf(m)} is on, so its endpoints are answered by the module. This tour does not reproduce response bodies.</p>
          </>
        ) : (
          <>
            <p className="api__status" data-ok="false">403 Forbidden</p>
            <pre className="api__json">{JSON.stringify(res.body, null, 2)}</pre>
          </>
        )}
        <p className="api__kept">
          <span className="mono">{nameOf(m)} data</span>
          {` kept either way: ${countLabel(m, records)}.`}
        </p>
      </div>
    </div>
  );
}
