'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Shot } from '@showcase/kit';

type Page = 'home' | 'projects' | 'board' | 'room' | 'document';
type Device = 'desktop' | 'tablet' | 'mobile';

const DEVICES: Record<Device, { label: string; w: number; h: number; size: string }> = {
  desktop: { label: 'Desktop', w: 1440, h: 900, size: '1440 x 900' },
  tablet: { label: 'Tablet', w: 768, h: 1024, size: '768 x 1024' },
  mobile: { label: 'Mobile', w: 390, h: 844, size: '390 x 844' },
};

const nav = (d: Device) => (d === 'mobile' ? 'a top bar with a menu button and the Hearth name' : 'a left navigation (Home, Projects, Customers, Rooms, Documents, Team, My account)');

const PAGES: { id: Page; title: string; plate: string; caption: string | ((d: Device) => string); alt: (d: Device) => string }[] = [
  {
    id: 'home', title: 'Home', plate: 'Overview',
    caption: 'Counters for active projects (2), open tasks (6) and customers (3), the signed-in person\'s open tasks with an overdue marker, which rooms have people in them (all empty at capture time) and recent documents.',
    alt: (d) => `Hearth Home screen with ${nav(d)}. Counters read Active projects 2, Open tasks 6, Customers 3. My open tasks lists Homepage wireframe in Harbor Bakery website with an Overdue Jan 15, 2020 marker. Rooms right now shows Leadership (private), Lobby and Standup, each with Nobody here.${d === 'mobile' ? '' : ' Recent documents lists Harbor Bakery kickoff notes.'}`,
  },
  {
    id: 'projects', title: 'Projects', plate: 'Work',
    caption: 'Two customer projects as cards: Juniper booking app (Juniper Health, 2 tasks on 1 board) and Harbor Bakery website (Harbor Bakery, 5 tasks on 1 board).',
    alt: (d) => `Hearth Projects screen with ${nav(d)}. Two project cards: Juniper booking app, tagged JBA, for Juniper Health with 2 tasks on 1 board, and Harbor Bakery website, tagged HBW, for Harbor Bakery with 5 tasks on 1 board. A New project button sits at the top right.`,
  },
  {
    id: 'board', title: 'Board', plate: 'Work',
    caption: (d) => `A project's Kanban board with a Live badge for the realtime connection. Each card shows assignee, due date or overdue marker, customer tag and arrow Move buttons.${d === 'desktop' ? ' All four columns fit.' : ' The board is wider than this screen, so the capture shows the first columns; the app scrolls it sideways.'}`,
    alt: (d) => `Hearth board for Harbor Bakery website with ${nav(d)}. ${d === 'desktop' ? 'Four columns: To do (1) with Collect brand assets, In progress (2) with Order form QA (B) and Homepage wireframe marked overdue, Review (1) with Menu page copy, and Done (1) with Launch checklist.' : 'The first columns are visible: To do (1) with Collect brand assets, due 2026-10-20 and tagged Harbor Bakery, and In progress with Order form QA (B) and Homepage wireframe marked overdue.'} Each card has back and forward arrow buttons and a Live badge is at the right of the board title.`,
  },
  {
    id: 'room', title: 'Room', plate: 'Office',
    caption: 'The Standup room: persisted chat with two messages, and an In this room panel that lists who is present and explains the 10 second heartbeat and 30 second removal.',
    alt: (d) => `Hearth Standup room, daily at 9:30, with ${nav(d)}. A Chat panel with a Live badge shows Olivia Owner saying Morning everyone and Mateo Member saying Morning! Board updated., above a message box and Send button. An In this room (1) panel lists Olivia Owner with a green dot, and notes that presence is kept alive by a heartbeat every 10 seconds and that someone who disappears is removed after 30 seconds.`,
  },
  {
    id: 'document', title: 'Document', plate: 'Docs',
    caption: 'A shared document: a plain text area with a Live badge and the note that changes are saved as you type. The text has AAA typed at the start and BBB at the end, as in the documented two-browser demo.',
    alt: (d) => `Hearth document Harbor Bakery kickoff notes, project Harbor Bakery website, with ${nav(d)}. A Live badge, an Only you here badge and the line Changes are saved as you type sit above a plain text area. It reads AAA: Kickoff notes, then three bullets (Goals: online ordering for weekend pre-orders, Risks: product photos arrive late, Next: wireframes by Friday) and a final line ending in BBB.`,
  },
];

export default function Screens() {
  const [page, setPage] = useState<Page>('board');
  const [device, setDevice] = useState<Device>('desktop');
  // start on the capture that matches this screen; the visitor can still pick any device
  useEffect(() => { setDevice(window.innerWidth < 768 ? 'mobile' : window.innerWidth < 1100 ? 'tablet' : 'desktop'); }, []);
  const p = PAGES.find((x) => x.id === page)!;
  const d = DEVICES[device];
  const caption = typeof p.caption === 'function' ? p.caption(device) : p.caption;

  return (
    <MotionConfig reducedMotion="user">
      <div className="screens">
        <div className="screens-ctl">
          <div role="group" aria-label="Screen" className="screens-list">
            {PAGES.map((x, i) => (
              <button key={x.id} type="button" className="plate-btn" aria-pressed={page === x.id} onClick={() => setPage(x.id)}>
                <span className="mono-label">{String(i + 1).padStart(2, '0')} / {x.plate}</span>
                <strong>{x.title}</strong>
              </button>
            ))}
          </div>
          <div role="group" aria-label="Device" className="device-list">
            {(Object.keys(DEVICES) as Device[]).map((k) => (
              <button key={k} type="button" className="seg" aria-pressed={device === k} onClick={() => setDevice(k)}>{DEVICES[k].label}</button>
            ))}
          </div>
        </div>
        <div className={`stage stage-${device}`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={`${page}-${device}`} className="stage-inner" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
              <Shot src={`${page}-${device}-${d.w}x${d.h}.webp`} alt={p.alt(device)} caption={`${p.title}, ${d.size}. ${caption}`} width={d.w} height={d.h} className="shot" />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
