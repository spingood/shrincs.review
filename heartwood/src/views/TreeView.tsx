import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Home, Maximize, Minus, Plus } from 'lucide-react';
import { hue, hueOf, useApp } from '../lib/store';
import { relationship } from '../lib/kin';
import { angle, buildTree, fitName, point, ringInner, ringOuter, sector, textArc, type TreeNode } from '../lib/layout';
import { fullName, lifespan, ordinal } from '../lib/format';
import { usePanZoom } from '../lib/usePanZoom';
import { PersonRow } from '../components/bits';

type Mode = 'fan' | 'circle' | 'branches' | 'list';
const MODES: [Mode, string][] = [['fan', 'Fan'], ['circle', 'Circle'], ['branches', 'Branches'], ['list', 'List']];
const SWEEP = { fan: (224 * Math.PI) / 180, circle: Math.PI * 2, branches: Math.PI * 2, list: 0 };
/** Colour is strongest near the centre and thins out with distance. */
const TINT = [100, 26, 62, 52, 43, 36, 30, 25, 21, 18];
const tint = (g: number) => TINT[Math.min(g, TINT.length - 1)];

function useTween(target: number) {
  const [v, setV] = useState(target);
  const cur = useRef(target);
  useEffect(() => {
    if (cur.current === target) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { cur.current = target; setV(target); return; }
    const from = cur.current, start = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      const p = Math.min(1, (now - start) / 620), e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      cur.current = from + (target - from) * e; setV(cur.current);
      if (p < 1) id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [target]);
  return v;
}

interface MarkProps { n: TreeNode; sweep: number; zoom: number; cls: string; style: CSSProperties; label: string; tab: number; last: boolean }

const Wedge = memo(function Wedge({ n, sweep, zoom, cls, style, label, tab, last }: MarkProps) {
  const r0 = ringInner(n.gen), r1 = ringOuter(n.gen);
  const a0 = angle(n.t0, sweep), a1 = angle(n.t1, sweep);
  let text = null;
  if (n.gen === 0) text = <><text textAnchor="middle" y={-3} fontSize={15} fontWeight={600}>{fitName(n.person, 104, 15)}</text><text textAnchor="middle" y={15} fontSize={11} opacity={0.7}>{lifespan(n.person)}</text></>;
  else {
    const mid = (r0 + r1) / 2, arc = (a1 - a0) * mid;
    const big = n.gen <= 2 ? 14 : 12.5, curved = n.gen <= 4 && arc > 58 ? fitName(n.person, arc - 14, big) : '';
    if (curved) {
      const size = big, name = size * zoom > 6 ? curved : '';
      const id = `arc-${n.key}`;
      const flip = Math.cos((a0 + a1) / 2) < -0.05;
      text = name && <><path id={id} d={textArc(mid + (flip ? -5 : 5), a0, a1)} fill="none" /><path id={`${id}y`} d={textArc(mid - (flip ? -11 : 11), a0, a1)} fill="none" />
        <text fontSize={size}><textPath href={`#${id}`} startOffset="50%" textAnchor="middle">{name}</textPath></text>
        <text fontSize={10.5} opacity={0.72}><textPath href={`#${id}y`} startOffset="50%" textAnchor="middle">{arc > 74 ? lifespan(n.person) : ''}</textPath></text></>;
    } else {
      const size = Math.min(n.gen <= 4 ? 12 : 11, arc * 0.78);
      if (size * zoom >= 6.2) {
        // Prefer a slightly smaller full name to a bare first name.
        const room = r1 - r0 - 9, small = Math.max(Math.min(size, 6.5), size * 0.82);
        const roomy = fitName(n.person, room, size), tight = fitName(n.person, room, small);
        const [name, s] = tight.length > roomy.length ? [tight, small] : [roomy, size];
        const a = (a0 + a1) / 2, left = Math.sin(a) < 0;
        const deg = (a * 180) / Math.PI - 90 + (left ? 180 : 0);
        const [x, y] = point(mid, a);
        text = name && <text fontSize={s} textAnchor="middle" dominantBaseline="central" transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${deg.toFixed(2)})`}>{name}</text>;
      }
    }
  }
  // A small tick on the rim says the line continues past the last ring shown.
  const more = last && n.hasMore ? <path d={sector(r1 + 3, r1 + 6, a0 + Math.min(0.01, (a1 - a0) * 0.2), a1 - Math.min(0.01, (a1 - a0) * 0.2))} fill="var(--c)" opacity={0.55} /> : null;
  return <g className={`wedge ${n.gen ? '' : 'core'} ${cls}`} data-k={n.key} role="button" aria-label={label} tabIndex={tab} style={style}><path className="fill" d={n.gen ? sector(r0, r1, a0, a1) : sector(0, r1, 0, Math.PI * 2)} />{more}{text}</g>;
});

const branchR = (g: number) => (g === 0 ? 0 : 46 + g * 78);
const Branch = memo(function Branch({ n, sweep, zoom, cls, style, label, tab }: MarkProps) {
  const a = angle((n.t0 + n.t1) / 2, sweep), r = branchR(n.gen);
  const [x, y] = point(r, a);
  const arc = (n.t1 - n.t0) * sweep * r, size = Math.min(11.5, Math.max(4, arc * 0.8));
  const left = Math.sin(a) < 0, dot = n.gen === 0 ? 15 : Math.max(3, 8 - n.gen * 0.55);
  const show = n.gen === 0 || size * zoom >= 6.2;
  return (
    <g className={`branch ${cls}`} data-k={n.key} role="button" aria-label={label} tabIndex={tab} style={style} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
      <circle r={Math.max(12, dot + 5)} style={{ fill: 'transparent', stroke: 'none' }} /><circle className="bud" r={dot} />
      {show && (n.gen === 0 ? <text y={32} textAnchor="middle" fontSize={13} className="bud">{n.person.given}</text>
        : <text fontSize={size} dominantBaseline="central" textAnchor={left ? 'end' : 'start'} x={(left ? -1 : 1) * (dot + 5)} transform={`rotate(${((a * 180) / Math.PI - 90 + (left ? 180 : 0)).toFixed(2)})`} stroke="var(--bg)" strokeWidth={3} paintOrder="stroke">{fitName(n.person, 78 - dot - 8, size)}</text>)}
    </g>
  );
});
const Limb = memo(function Limb({ n, parent, sweep, cls, style }: { n: TreeNode; parent: TreeNode; sweep: number; cls: string; style: CSSProperties }) {
  const a = angle((n.t0 + n.t1) / 2, sweep), b = angle((parent.t0 + parent.t1) / 2, sweep);
  const r1 = branchR(n.gen), r0 = branchR(parent.gen), m = (r0 + r1) / 2;
  const p = (r: number, t: number) => point(r, t).map((v) => v.toFixed(1)).join(' ');
  return <path className={`limb ${cls}`} style={{ ...style, strokeWidth: `calc(${Math.max(1, 7.5 * 0.72 ** (n.gen - 1)).toFixed(2)}px * var(--z))` }} d={n.gen === 1 ? `M0 0L${p(r1, a)}` : `M${p(r0, b)}C${p(m, b)} ${p(m, a)} ${p(r1, a)}`} />;
});

export function TreeView() {
  const { kin, rootId, setRoot, personId, openPerson, reveal } = useApp();
  const [mode, setMode] = useState<Mode>('fan');
  const [gens, setGens] = useState(() => (innerWidth < 768 ? 4 : 7));
  const [hover, setHover] = useState<string | null>(null);
  const [only, setOnly] = useState<number | null>(null);
  const [focusKey, setFocusKey] = useState('r');
  const full = useMemo(() => buildTree(kin, rootId, 40), [kin, rootId]);
  const shown = Math.min(gens, Math.max(1, full.depth));
  const { nodes } = useMemo(() => buildTree(kin, rootId, shown), [kin, rootId, shown]);
  const byKey = useMemo(() => new Map(nodes.map((n) => [n.key, n])), [nodes]);
  const painted = useMemo(() => [...nodes.slice(1), ...nodes.slice(0, 1)], [nodes]);
  const sweep = useTween(mode === 'list' ? SWEEP.fan : SWEEP[mode]);
  const branches = mode === 'branches';

  const box = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null), g = useRef<SVGGElement>(null), tip = useRef<HTMLDivElement>(null);
  const { t, zoom, set, animate, zoomBy, moved } = usePanZoom(svg, (v) => g.current?.setAttribute('transform', `translate(${v.x} ${v.y}) scale(${v.k})`), { min: 0.15, max: 9 });

  /** Free area of the canvas, leaving room for controls and an open profile. */
  const frame = useCallback(() => {
    const r = box.current!.getBoundingClientRect(), wide = r.width >= 768;
    return { w: r.width - (wide && personId ? 476 : 0), h: r.height, top: wide ? 74 : 118, bottom: wide ? 66 : 128, side: 20 };
  }, [personId]);
  const fitted = useRef(1);
  const fit = useCallback((ms = 600) => {
    if (!box.current) return;
    const f = frame(), sw = SWEEP[mode] || SWEEP.fan;
    let x0 = -70, x1 = 70, y0 = -70, y1 = 70;
    for (const n of nodes) for (const u of [n.t0, (n.t0 + n.t1) / 2, n.t1]) {
      const [x, y] = point(branches ? branchR(n.gen) + (n.gen === shown ? 62 : 8) : ringOuter(n.gen) + 8, angle(u, sw));
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const w = f.w - f.side * 2, h = f.h - f.top - f.bottom, k = Math.min(w / (x1 - x0), h / (y1 - y0), 1.6);
    const to = { k, x: f.side + (w - (x1 + x0) * k) / 2, y: f.top + (h - (y1 + y0) * k) / 2 };
    fitted.current = k;
    if (ms) animate(to, ms); else set(to);
  }, [animate, branches, frame, mode, nodes, set, shown]);

  const first = useRef(true);
  const fitRef = useRef(fit); fitRef.current = fit;
  useLayoutEffect(() => { fitRef.current(first.current ? 0 : 620); first.current = false; }, [mode, shown, rootId]);
  // Opening or closing a profile re-fits the chart, unless the reader has zoomed in to look at something.
  const open = Boolean(personId), wasOpen = useRef(open);
  useEffect(() => { if (wasOpen.current === open) return; wasOpen.current = open; if (t.current.k < fitted.current * 1.12) fitRef.current(560); }, [open, t]);
  useEffect(() => { let w = 0; const ro = new ResizeObserver(([e]) => { if (w && Math.abs(e.contentRect.width - w) > 1) fitRef.current(0); w = e.contentRect.width; }); ro.observe(box.current!); return () => ro.disconnect(); }, []);

  const centre = useCallback((n: TreeNode): [number, number] => branches ? point(branchR(n.gen), angle((n.t0 + n.t1) / 2, SWEEP.branches)) : point(n.gen ? (ringInner(n.gen) + ringOuter(n.gen)) / 2 : 0, angle((n.t0 + n.t1) / 2, SWEEP[mode] || SWEEP.fan)), [branches, mode]);
  /** Pan only if the person is hidden, unless told to zoom right in. */
  const bringIn = useCallback((n: TreeNode) => {
    const f = frame(), [x, y] = centre(n), { x: tx, y: ty, k } = t.current;
    const arc = (n.t1 - n.t0) * (SWEEP[mode] || SWEEP.fan) * ringInner(n.gen);
    const nk = n.gen > 4 ? Math.max(k, Math.min(6, 9 / Math.min(11, arc * 0.78))) : k;
    const sx = tx + x * k, sy = ty + y * k;
    if (nk > k * 1.3 || sx < 30 || sx > f.w - 30 || sy < f.top || sy > f.h - f.bottom) animate({ k: nk, x: f.w / 2 - x * nk, y: (f.top + f.h - f.bottom) / 2 - y * nk }, 700);
  }, [animate, centre, frame, mode, t]);

  // A person opened from search, a story or a link: grow the tree if needed, then bring them into view.
  const inner = useRef(false);
  const pending = useRef<string | null>(null);
  useEffect(() => {
    if (!reveal) return;
    if (inner.current) { inner.current = false; return; }
    const target = full.nodes.find((n) => n.person.id === reveal.id);
    if (!target) return;
    setOnly(null);
    pending.current = reveal.id;
    if (target.gen > shown) setGens(target.gen); else { const n = nodes.find((q) => q.person.id === reveal.id); pending.current = null; if (n) bringIn(n); }
  }, [reveal]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const id = pending.current; if (!id) return;
    const n = nodes.find((q) => q.person.id === id);
    if (n) { pending.current = null; const h = setTimeout(() => bringIn(n), 640); return () => clearTimeout(h); }
  }, [nodes, bringIn]);

  // Everyone between the hovered (or open) person and the root, in every place they appear.
  const traceId = hover ? byKey.get(hover)?.person.id : personId;
  const lit = useMemo(() => {
    const s = new Set<string>();
    if (traceId) for (const n of nodes) if (n.person.id === traceId) for (let i = n.key.length; i > 0; i--) s.add(n.key.slice(0, i));
    return s;
  }, [traceId, nodes]);

  const pick = (key: string) => { const n = byKey.get(key); if (!n) return; setFocusKey(key); inner.current = true; setHover(null); openPerson(n.person.id); if (personId || t.current.k >= fitted.current * 1.12) bringIn(n); };
  const keyOf = (e: { target: EventTarget }) => (e.target as Element).closest?.('[data-k]')?.getAttribute('data-k') ?? null;
  const focusNode = (n?: TreeNode) => { if (!n) return; setFocusKey(n.key); bringIn(n); requestAnimationFrame(() => (svg.current?.querySelector(`[data-k="${n.key}"]`) as SVGElement | null)?.focus({ preventScroll: true })); };
  const onKey = (e: KeyboardEvent) => {
    const n = byKey.get(keyOf(e) ?? '');
    if (e.key === '+' || e.key === '=') zoomBy(1.3); else if (e.key === '-') zoomBy(1 / 1.3); else if (e.key === '0') fit();
    else if (!n) return;
    else if (e.key === 'Enter' || e.key === ' ') pick(n.key);
    else if (e.key === 'ArrowUp') focusNode(byKey.get(n.key + '0') ?? byKey.get(n.key + '1'));
    else if (e.key === 'ArrowDown') focusNode(byKey.get(n.key.slice(0, -1)));
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const ring = nodes.filter((q) => q.gen === n.gen); focusNode(ring[ring.indexOf(n) + (e.key === 'ArrowLeft' ? -1 : 1)]); }
    else return;
    e.preventDefault();
  };

  const root = kin.people.get(rootId)!;
  const hovered = hover ? byKey.get(hover)?.person : undefined;
  const counts = useMemo(() => { const c = new Map<number, Set<string>>(); full.nodes.forEach((n) => { const l = kin.lineage.get(n.person.id) ?? -1; c.set(l, (c.get(l) ?? new Set()).add(n.person.id)); }); return c; }, [full, kin]);
  const total = useMemo(() => new Set(full.nodes.map((n) => n.person.id)).size, [full]);
  const styles = useMemo(() => new Map(nodes.map((n) => [n.key, { ...hue(kin, n.person.id), '--g': n.gen, '--tint': `${tint(n.gen)}%` } as CSSProperties])), [nodes, kin]);
  const labels = useMemo(() => new Map(nodes.map((n) => [n.key, `${fullName(n.person)}, ${lifespan(n.person)}, ${relationship(kin, rootId, n.person.id)}`])), [nodes, kin, rootId]);
  const tab = byKey.has(focusKey) ? focusKey : 'r';
  const cls = (n: TreeNode) => [lit.has(n.key) && 'on', (n.person.id === personId || (hover && n.person.id === hovered?.id)) && 'sel', only !== null && n.gen > 1 && kin.lineage.get(n.person.id) !== only && 'off'].filter(Boolean).join(' ');

  return (
    <div ref={box} className="relative h-full overflow-hidden">
      <h1 className="sr-only">Ancestors of {fullName(root)}</h1>
      {mode === 'list' && <AncestorList nodes={nodes} only={only} />}
      {/* Stays mounted in list mode so its pan and zoom listeners survive. */}
        <svg ref={svg} style={mode === 'list' ? { display: 'none' } : undefined} className={`tree-svg absolute inset-0 h-full w-full anim-fade ${hover ? 'tracing' : lit.size ? 'traced' : ''}`} role="group" aria-label={`Family tree of ${fullName(root)}. Use the arrow keys to move between people and Enter to open a profile.`}
          onKeyDown={onKey}
          onClick={(e) => { const k = keyOf(e); if (k && !moved.current) pick(k); }}
          onDoubleClick={(e) => { if (!keyOf(e)) fit(); }}
          onPointerMove={(e) => {
            if (e.pointerType === 'touch') return;
            const k = e.buttons ? null : keyOf(e);
            if (k !== hover) setHover(k);
            const el = tip.current, r = box.current!.getBoundingClientRect();
            if (el) { const x = e.clientX - r.left, y = e.clientY - r.top; el.style.transform = `translate(${Math.min(x + 18, r.width - el.offsetWidth - 12)}px, ${y + 22 + el.offsetHeight > r.height - 8 ? y - el.offsetHeight - 14 : y + 22}px)`; }
          }}
          onPointerLeave={() => setHover(null)}>
          <g ref={g} style={{ '--z': Math.max(1, Math.min(2.6, 0.95 / zoom)) } as CSSProperties}>
            {branches && nodes.map((n) => { const p = n.gen ? byKey.get(n.key.slice(0, -1)) : null; return p && <Limb key={n.key} n={n} parent={p} sweep={sweep} cls={cls(n).replace('sel', '')} style={styles.get(n.key)!} />; })}
            {painted.map((n) => { const M = branches ? Branch : Wedge; return <M key={n.key} n={n} sweep={sweep} zoom={zoom} cls={cls(n)} style={styles.get(n.key)!} label={labels.get(n.key)!} tab={n.key === tab ? 0 : -1} last={n.gen === shown} />; })}
          </g>
        </svg>

      {/* Hover card */}
      <div ref={tip} aria-hidden className={`pointer-events-none absolute left-0 top-0 z-20 max-w-[280px] rounded-xl bg-card px-3.5 py-2.5 shadow-float transition-opacity duration-150 ${hovered && mode !== 'list' ? 'opacity-100' : 'opacity-0'}`}>
        {hovered && <><p className="font-semibold leading-snug">{fullName(hovered)}</p><p className="text-[13px] text-mute">{lifespan(hovered)}{hovered.birth?.placeId && ` · ${kin.places.get(hovered.birth.placeId)?.name.split(',')[0]}`}</p><p className="mt-1 flex items-center gap-2 text-[13px]" style={hue(kin, hovered.id)}><span className="dot" />{relationship(kin, rootId, hovered.id)}</p></>}
      </div>

      {/* Title and chart type */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-3 p-4 sm:px-6">
        <div className="pointer-events-auto min-w-0">
          <p className="font-serif text-[23px] leading-tight tracking-[-0.01em]">{fullName(root)}</p>
          <p className="text-[13.5px] text-mute">{total.toLocaleString()} {total === 1 ? 'person' : 'people'} across {full.depth + 1} generation{full.depth ? 's' : ''}</p>
        </div>
        <div className={`pointer-events-auto flex items-center gap-2 transition-[margin] duration-300 ${personId ? 'md:mr-[472px]' : ''}`}>
          {rootId !== kin.data.meta.homePersonId && <button className="btn" onClick={() => setRoot(kin.data.meta.homePersonId)}><Home size={15} />Back to {kin.people.get(kin.data.meta.homePersonId)?.given}</button>}
          <div className="seg shadow-card" role="group" aria-label="Chart type">{MODES.map(([m, label]) => <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>{label}</button>)}</div>
        </div>
      </div>

      {/* Lineages, generations, zoom */}
      <div className={`pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2.5 p-4 pb-[84px] transition-[padding] duration-300 sm:px-6 md:pb-5 ${personId ? 'md:pr-[492px]' : ''}`}>
        <div className="pointer-events-auto flex flex-wrap gap-1.5" role="group" aria-label="Show one family line">
          {kin.lineages.map((l, i) => counts.get(i) && <button key={l.id} className="chip" style={hueOf(i)} title={l.region} aria-pressed={only === null || only === i} onClick={() => setOnly(only === i ? null : i)}><span className="dot" />{l.label}<span className="tabular-nums text-mute">{counts.get(i)!.size}</span></button>)}
        </div>
        <div className="pointer-events-auto flex items-center gap-1 rounded-xl bg-card p-1 pl-3.5 shadow-card">
          <label className="flex items-center gap-3 text-[13.5px]"><span className="whitespace-nowrap"><span className="text-mute">Generations</span> <b className="inline-block w-5 text-right font-semibold tabular-nums">{shown + 1}</b></span>
            <input id="generations" type="range" className="range-1 w-20 sm:w-28" min={1} max={Math.max(1, full.depth)} value={shown} onChange={(e) => setGens(Number(e.target.value))} aria-valuetext={`${shown + 1} generations`} /></label>
          {mode !== 'list' && <><span className="mx-1.5 h-5 w-px bg-line" />
            <button className="icon-btn" onClick={() => zoomBy(1 / 1.5)} aria-label="Zoom out" title="Zoom out (−)"><Minus size={17} /></button>
            <button className="icon-btn" onClick={() => zoomBy(1.5)} aria-label="Zoom in" title="Zoom in (+)"><Plus size={17} /></button>
            <button className="icon-btn" onClick={() => fit()} aria-label="Fit to screen" title="Fit to screen (0)"><Maximize size={16} /></button></>}
        </div>
      </div>
    </div>
  );
}

const GEN_NAMES = ['Home person', 'Parents', 'Grandparents', 'Great-grandparents'];
function AncestorList({ nodes, only }: { nodes: TreeNode[]; only: number | null }) {
  const { kin } = useApp();
  const rings = useMemo(() => { const m = new Map<number, Map<string, TreeNode>>(); nodes.forEach((n) => { if (only !== null && n.gen > 1 && kin.lineage.get(n.person.id) !== only) return; if (!m.has(n.gen)) m.set(n.gen, new Map()); m.get(n.gen)!.set(n.person.id, n); }); return [...m]; }, [nodes, only, kin]);
  return (
    <div className="scroll absolute inset-0 anim-fade"><div className="mx-auto max-w-[1000px] px-4 pb-44 pt-32 sm:px-6 md:pb-28 md:pt-24">
      {rings.map(([g, m]) => <section key={g} className="mb-9"><h2 className="mb-2 flex items-baseline gap-3 border-b border-line pb-2 font-serif text-xl">{GEN_NAMES[g] ?? `${ordinal(g - 2)} great-grandparents`}<span className="font-sans text-[13px] text-mute">{m.size} known</span></h2>
        <div className="grid gap-x-6 sm:grid-cols-2">{[...m.values()].map((n) => <PersonRow key={n.key} p={n.person} note={[n.person.occupation, kin.places.get(n.person.birth?.placeId ?? '')?.name.split(',')[0]].filter(Boolean).join(' · ')} />)}</div></section>)}
    </div></div>
  );
}
