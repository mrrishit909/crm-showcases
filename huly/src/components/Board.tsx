'use client';
import { useEffect, useReducer, useState, type DragEvent } from 'react';
import { LayoutGroup, MotionConfig, motion } from 'motion/react';
import { TourLabel } from '@showcase/kit';

type Col = 'todo' | 'progress' | 'review' | 'done';
type Who = 'O' | 'M';
interface Task { id: string; title: string; col: Col; who: string | null; due?: string; overdue?: boolean; customer?: string; version: number }
interface Editor { draft: string; base: number; note: { kind: 'ok' | 'conflict'; text: string } | null }
interface State { tasks: Task[]; ed: Record<Who, Editor> }

const COLS: { id: Col; name: string }[] = [
  { id: 'todo', name: 'To do' },
  { id: 'progress', name: 'In progress' },
  { id: 'review', name: 'Review' },
  { id: 'done', name: 'Done' },
];
const TARGET = 'copy';
const NAMES: Record<Who, string> = { O: 'Olivia', M: 'Mateo' };

const seed = (): Task[] => [
  { id: 'assets', title: 'Collect brand assets', col: 'todo', who: 'Mateo Member', due: 'Due 2026-10-20', customer: 'Harbor Bakery', version: 1 },
  { id: 'qa', title: 'Order form QA (B)', col: 'progress', who: 'Mateo Member', version: 1 },
  { id: 'wire', title: 'Homepage wireframe', col: 'progress', who: 'Olivia Owner', due: 'Overdue 2020-01-15', overdue: true, version: 1 },
  { id: TARGET, title: 'Menu page copy', col: 'review', who: null, version: 1 },
  { id: 'launch', title: 'Launch checklist', col: 'done', who: null, version: 1 },
];
const initial = (): State => {
  const tasks = seed();
  const t = tasks.find((x) => x.id === TARGET)!;
  return { tasks, ed: { O: { draft: t.title, base: t.version, note: null }, M: { draft: t.title, base: t.version, note: null } } };
};

type Action =
  | { type: 'move'; id: string; col: Col }
  | { type: 'draft'; who: Who; text: string }
  | { type: 'save'; who: Who }
  | { type: 'load'; who: Who }
  | { type: 'reset' };

function reduce(s: State, a: Action): State {
  const target = s.tasks.find((t) => t.id === TARGET)!;
  switch (a.type) {
    case 'move':
      return { ...s, tasks: s.tasks.map((t) => (t.id === a.id && t.col !== a.col ? { ...t, col: a.col, version: t.version + 1 } : t)) };
    case 'draft':
      return { ...s, ed: { ...s.ed, [a.who]: { ...s.ed[a.who], draft: a.text } } };
    case 'save': {
      const e = s.ed[a.who];
      const title = e.draft.trim();
      if (!title) return { ...s, ed: { ...s.ed, [a.who]: { ...e, note: { kind: 'conflict', text: 'A title is required. Nothing was saved.' } } } };
      if (e.base !== target.version) {
        return {
          ...s,
          ed: { ...s.ed, [a.who]: { ...e, note: { kind: 'conflict', text: `409 version_conflict. Someone else changed this task (now version ${target.version}, title "${target.title}"). Your edit was not applied and nothing was overwritten.` } } },
        };
      }
      const version = target.version + 1;
      return {
        tasks: s.tasks.map((t) => (t.id === TARGET ? { ...t, title, version } : t)),
        ed: { ...s.ed, [a.who]: { draft: title, base: version, note: { kind: 'ok', text: `Saved. The task is now version ${version}.` } } },
      };
    }
    case 'load':
      return { ...s, ed: { ...s.ed, [a.who]: { draft: target.title, base: target.version, note: null } } };
    case 'reset':
      return initial();
  }
}

export default function Board() {
  const [s, dispatch] = useReducer(reduce, undefined, initial);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<Col | null>(null);
  const [seen, setSeen] = useState<Task[]>(() => seed());
  const [flash, setFlash] = useState<string[]>([]);

  // Mateo's screen: the real app sends a tiny event after each committed change and his browser re-reads the board.
  useEffect(() => {
    if (seen === s.tasks) return;
    const t = setTimeout(() => {
      setFlash(s.tasks.filter((x) => seen.find((y) => y.id === x.id)?.version !== x.version).map((x) => x.id));
      setSeen(s.tasks);
    }, 450);
    return () => clearTimeout(t);
  }, [s.tasks, seen]);

  const shift = (t: Task, dir: -1 | 1) => {
    const i = COLS.findIndex((c) => c.id === t.col) + dir;
    if (i >= 0 && i < COLS.length) dispatch({ type: 'move', id: t.id, col: COLS[i].id });
  };
  const drop = (e: DragEvent, col: Col) => {
    e.preventDefault();
    const id = dragging ?? e.dataTransfer.getData('text/plain');
    if (id) dispatch({ type: 'move', id, col });
    setDragging(null);
    setOver(null);
  };
  const target = s.tasks.find((t) => t.id === TARGET)!;
  const syncing = seen !== s.tasks;

  return (
    <MotionConfig reducedMotion="user">
      <div className="chapter-body">
        <div className="board-grid">
          <div>
            <p className="mono-label board-title">Olivia&apos;s board: Harbor Bakery website</p>
            <LayoutGroup id="board">
              <div className="board">
                {COLS.map((c) => {
                  const items = s.tasks.filter((t) => t.col === c.id);
                  return (
                    <section key={c.id} className={`col${over === c.id ? ' col-over' : ''}`} aria-label={`${c.name}, ${items.length} tasks`} onDragOver={(e) => { e.preventDefault(); setOver(c.id); }} onDragLeave={() => setOver((o) => (o === c.id ? null : o))} onDrop={(e) => drop(e, c.id)}>
                      <h4 className="col-head">{c.name} <span>({items.length})</span></h4>
                      <ul className="cards">
                        {items.map((t) => (
                          <li key={t.id} draggable onDragStart={(e) => { setDragging(t.id); e.dataTransfer.setData('text/plain', t.id); e.dataTransfer.effectAllowed = 'move'; }} onDragEnd={() => { setDragging(null); setOver(null); }}>
                            <motion.div layout layoutId={`card-${t.id}`} className={`card${dragging === t.id ? ' card-drag' : ''}`} transition={{ type: 'spring', stiffness: 320, damping: 30 }}>
                              <span className="card-title">{t.title}</span>
                              <span className="card-meta">{t.who ?? 'Unassigned'}</span>
                              <span className="pills">
                                {t.due ? <span className={`pill${t.overdue ? ' pill-late' : ''}`}>{t.due}</span> : null}
                                {t.customer ? <span className="pill pill-line">{t.customer}</span> : null}
                                <span className="pill pill-ver">v{t.version}</span>
                              </span>
                              <span className="card-moves">
                                <button type="button" className="icon-btn" aria-label={`Move ${t.title} back a column`} disabled={c.id === 'todo'} onClick={() => shift(t, -1)}>←</button>
                                <button type="button" className="icon-btn" aria-label={`Move ${t.title} forward a column`} disabled={c.id === 'done'} onClick={() => shift(t, 1)}>→</button>
                              </span>
                            </motion.div>
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            </LayoutGroup>
            <p className="hint">Drag a card with a mouse, or use the arrow buttons (the real app does the same: native drag for mouse, buttons for keyboard and touch).</p>
          </div>

          <aside className="mirror" aria-label="Mateo's screen">
            <p className="mono-label">Mateo&apos;s screen <span className={`badge ${syncing ? 'badge-wait' : 'badge-live'}`}>{syncing ? 'Updating' : 'Live'}</span></p>
            {COLS.map((c) => (
              <div key={c.id} className="mirror-col">
                <span className="mirror-name">{c.name}</span>
                <span className="mirror-cards">
                  {seen.filter((t) => t.col === c.id).map((t) => (
                    <span key={`${t.id}-${t.version}`} className={`mirror-card${flash.includes(t.id) ? ' flash' : ''}`}>{t.title}</span>
                  ))}
                  {seen.filter((t) => t.col === c.id).length === 0 ? <span className="mirror-empty">empty</span> : null}
                </span>
              </div>
            ))}
            <p className="hint">After each committed move the realtime process sends a tiny event and the other browser re-reads the board.</p>
          </aside>
        </div>

        <div className="conflict">
          <div className="conflict-head">
            <h4>Two people edit one task</h4>
            <p>Both opened &ldquo;Menu page copy&rdquo; at the same version. Whoever saves second is told, and nothing is overwritten. Moving the card also counts as a change.</p>
            <p className="server-rec" role="status">Server record: <strong>{target.title}</strong> <span className="pill pill-ver">version {target.version}</span></p>
          </div>
          <div className="editors">
            {(['O', 'M'] as Who[]).map((w) => {
              const e = s.ed[w];
              return (
                <form key={w} className="editor" onSubmit={(ev) => { ev.preventDefault(); dispatch({ type: 'save', who: w }); }}>
                  <label htmlFor={`title-${w}`}>{NAMES[w]}&apos;s title <span className="mono-label">based on v{e.base}</span></label>
                  <input id={`title-${w}`} className="field" value={e.draft} maxLength={60} onChange={(ev) => dispatch({ type: 'draft', who: w, text: ev.target.value })} />
                  <div className="editor-actions">
                    <button type="submit" className="btn btn-solid">Save as {NAMES[w]}</button>
                    {e.note?.kind === 'conflict' && e.base !== target.version ? <button type="button" className="btn btn-ghost" onClick={() => dispatch({ type: 'load', who: w })}>Load latest</button> : null}
                  </div>
                  <p className={`note${e.note ? ` note-${e.note.kind}` : ''}`} role="status">{e.note?.text ?? ''}</p>
                </form>
              );
            })}
          </div>
          <button type="button" className="btn btn-ghost" onClick={() => dispatch({ type: 'reset' })}>Reset the board</button>
        </div>
        <TourLabel className="tour-label" />
      </div>
    </MotionConfig>
  );
}
