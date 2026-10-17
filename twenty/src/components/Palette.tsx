'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';

type Cmd = { id: string; label: string; group: string; keys: string; result: string; view?: string };

// Synthetic command list. The names and shortcuts mirror what the CRM's README lists; nothing here calls the app.
const COMMANDS: Cmd[] = [
  { id: 'go-deals', label: 'Go to Deals', group: 'Navigate', keys: 'G then D', result: 'Deals table opened', view: 'Deals' },
  { id: 'go-contacts', label: 'Go to Contacts', group: 'Navigate', keys: 'G then C', result: 'Contacts table opened', view: 'Contacts' },
  { id: 'go-companies', label: 'Go to Companies', group: 'Navigate', keys: 'G then O', result: 'Companies table opened', view: 'Companies' },
  { id: 'search', label: 'Search records', group: 'Navigate', keys: '/', result: 'Search field focused' },
  { id: 'new-deal', label: 'New deal', group: 'Create', keys: 'N', result: 'New deal form opened' },
  { id: 'next-stage', label: 'Move selected deal to the next stage', group: 'Deals', keys: ']', result: 'Selected deal moved one stage forward' },
  { id: 'prev-stage', label: 'Move selected deal to the previous stage', group: 'Deals', keys: '[', result: 'Selected deal moved one stage back' },
  { id: 'api-keys', label: 'Open API keys', group: 'Settings', keys: '', result: 'API keys settings opened' },
  { id: 'webhooks', label: 'Open Webhooks and attempt log', group: 'Settings', keys: '', result: 'Webhook endpoints and attempt log opened' },
  { id: 'api-docs', label: 'Open API docs', group: 'Settings', keys: '', result: 'Generated OpenAPI page opened' },
  { id: 'shortcuts', label: 'Show keyboard shortcuts', group: 'Help', keys: '?', result: 'Shortcut list opened' },
];

export default function Palette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const [ran, setRan] = useState<{ cmd: Cmd; n: number } | null>(null);
  const [view, setView] = useState('Deals');
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const hits = useMemo(() => {
    const t = q.toLowerCase().split(/\s+/).filter(Boolean);
    return COMMANDS.filter((c) => t.every((w) => `${c.label} ${c.group}`.toLowerCase().includes(w)));
  }, [q]);

  const shown = hits.slice(0, 7); // ponytail: 7 rows keeps the list free of an inner scroll region; keep typing to narrow
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    setQ('');
    setActive(0);
    trigger.current?.focus();
  };
  const run = (c: Cmd) => {
    setRan({ cmd: c, n: (ran?.n ?? 0) + 1 });
    if (c.view) setView(c.view);
    close();
  };
  const onKey = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (shown.length ? (a + 1) % shown.length : 0)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (shown.length ? (a - 1 + shown.length) % shown.length : 0)); }
    else if (e.key === 'Enter' && shown[active]) { e.preventDefault(); run(shown[active]); }
  };

  return (
    // Key events bubble up from the focusable children (trigger button, combobox input); the wrapper itself is not a control.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div className="pal" onKeyDown={onKey}>
      <div className="pal-app" inert={open}>
        <div className="pal-side" aria-hidden="true">
          {['Deals', 'Contacts', 'Companies', 'API keys', 'Webhooks'].map((s) => (
            <span key={s} data-on={s === view}>{s}</span>
          ))}
        </div>
        <div className="pal-main">
          <p className="mono-label">Current view (synthetic)</p>
          <p className="pal-view">{view}</p>
          <div key={ran?.n ?? 0} className="pal-result" data-ran={ran ? 'true' : 'false'} role="status" aria-live="polite">
            {ran ? (
              <>
                <span className="mono-label">Ran</span>
                <strong>{ran.cmd.label}</strong>
                <span>{ran.cmd.result}. Demo only: nothing was changed anywhere.</span>
              </>
            ) : (
              <span>No command run yet. Open the palette and press Enter on a result.</span>
            )}
          </div>
          <button ref={trigger} type="button" className="btn" onClick={() => setOpen(true)} aria-haspopup="dialog">
            Open the palette <kbd>Ctrl</kbd>
            <kbd>K</kbd>
          </button>
        </div>
      </div>

      {open ? (
        <div className="pal-sheet" role="dialog" aria-label="Command palette (demo)">
          <input
            ref={input}
            className="pal-input"
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={shown[active] ? `${listId}-${shown[active].id}` : undefined}
            aria-label="Type a command"
            placeholder="Type a command, for example stage or go"
            value={q}
            onChange={(e) => { setQ(e.target.value); setActive(0); }}
            autoComplete="off"
            spellCheck={false}
          />
          <ul id={listId} role="listbox" aria-label="Commands" className="pal-list" hidden={hits.length === 0}>
            {shown.map((c, i) => (
              // Options are driven from the combobox input (arrows, Enter); the click is a pointer convenience.
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events
              <li
                key={c.id}
                id={`${listId}-${c.id}`}
                role="option"
                aria-selected={i === active}
                data-active={i === active}
                onMouseMove={() => setActive(i)}
                onClick={() => run(c)}
              >
                <span>{c.label}</span>
                <span className="pal-meta">{c.group}{c.keys ? ` · ${c.keys}` : ''}</span>
              </li>
            ))}
          </ul>
          {hits.length === 0 ? <p className="pal-empty">No command matches &ldquo;{q}&rdquo;. Clear the field to see all {COMMANDS.length}.</p> : null}
          {hits.length > shown.length ? <p className="pal-more">{hits.length - shown.length} more: keep typing to narrow.</p> : null}
          <p className="pal-foot"><kbd>↑</kbd> <kbd>↓</kbd> choose · <kbd>Enter</kbd> run · <kbd>Esc</kbd> close</p>
        </div>
      ) : null}
    </div>
  );
}
