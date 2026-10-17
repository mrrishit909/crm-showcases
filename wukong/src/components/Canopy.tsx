/** Decorative hanging org-chart branches for the hero. Pure SVG + CSS: branches draw once on load; reduced motion shows them drawn. */
type N = [x: number, y: number, parent: number, restricted?: boolean];
const TREES: N[][] = [
  [[44, -10, -1], [14, 170, 0], [84, 140, 0], [26, 310, 1, true]],
  [[760, -10, -1], [640, 150, 0], [780, 180, 0], [930, 140, 0], [700, 320, 1], [860, 340, 2], [990, 330, 3, true]],
  [[1330, -10, -1], [1250, 190, 0], [1400, 160, 0], [1300, 350, 1, true]],
];

export function Canopy() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMin slice" className="absolute inset-x-0 top-0 h-[420px] w-full opacity-50 [mask-image:linear-gradient(to_bottom,black_30%,transparent)]">
      {TREES.map((t, ti) =>
        t.map(([x, y, p, r], k) => {
          if (p < 0) return null;
          const [px, py] = t[p];
          const my = (py + y) / 2;
          const d = `M${px} ${py} C${px} ${my} ${x} ${my} ${x} ${y}`;
          const delay = `${0.15 * (ti + 1) + 0.12 * k}s`;
          return <path key={`${ti}-${k}`} d={d} pathLength={r ? undefined : 1} className={`branch${r ? ' restricted' : ''}`} style={{ ['--d' as string]: delay }} />;
        }),
      )}
      {TREES.map((t, ti) =>
        t.map(([x, y, , r], k) => (y > 0 ? <circle key={`n${ti}-${k}`} cx={x} cy={y} r={7} className={`leaf${r ? ' restricted' : ''}`} style={{ ['--d' as string]: `${0.5 + 0.12 * k + 0.15 * ti}s` }} /> : null)),
      )}
    </svg>
  );
}
