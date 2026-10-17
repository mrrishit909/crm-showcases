'use client';
import { useEffect, useState } from 'react';

export const SECTIONS = [
  ['problem', 'Problem'],
  ['tour', 'Tour'],
  ['measured', 'Measured'],
  ['screens', 'Screens'],
  ['built', 'Built'],
  ['verified', 'Verified'],
  ['limits', 'Limits'],
  ['links', 'Links'],
] as const;

/** The vertical index down the left edge: the meridian. On narrow screens it becomes a strip along the top. */
export function Rail() {
  const [active, setActive] = useState<string>('');
  useEffect(() => {
    const els = SECTIONS.map(([id]) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (es) => {
        const hit = es.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0, 0.2, 0.6] },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  return (
    <nav className="rail" aria-label="Sections">
      <a className="rail__brand" href="#top">Meridian Desk</a>
      <ol className="rail__list">
        {SECTIONS.map(([id, label], i) => (
          <li key={id}>
            <a href={`#${id}`} className="rail__a" aria-current={active === id ? 'location' : undefined}>
              <span className="rail__n mono">{String(i + 1).padStart(2, '0')}</span>
              <span>{label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
