import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

export interface Transform { x: number; y: number; k: number }

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Drag, wheel and pinch for any element. The transform is written straight to the
 * DOM through `apply`, so moving never re-renders React. `zoom` is a coarse copy
 * of the scale, for deciding how much detail to draw.
 */
export function usePanZoom(box: RefObject<HTMLElement | SVGSVGElement | null>, apply: (t: Transform) => void, { min = 0.2, max = 8 } = {}) {
  const t = useRef<Transform>({ x: 0, y: 0, k: 1 });
  const [zoom, setZoom] = useState(1);
  const frame = useRef(0);
  const moved = useRef(false);
  const applyRef = useRef(apply);
  applyRef.current = apply;

  const set = useCallback((n: Transform) => {
    const k = Math.min(max, Math.max(min, n.k));
    t.current = { ...n, k };
    applyRef.current(t.current);
    setZoom(2 ** (Math.round(Math.log2(k) * 4) / 4));
  }, [min, max]);

  const animate = useCallback((to: Transform, ms = 550) => {
    cancelAnimationFrame(frame.current);
    const from = { ...t.current };
    if (calm() || !ms) return set(to);
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms), e = 1 - (1 - p) ** 3;
      set({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, k: from.k * (to.k / from.k) ** e });
      if (p < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [set]);

  /** Zoom by a factor around a point given in box pixels (its centre by default). */
  const zoomBy = useCallback((f: number, at?: [number, number], ms = 220) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const [px, py] = at ?? [r.width / 2, r.height / 2];
    const { x, y, k } = t.current;
    const nk = Math.min(max, Math.max(min, k * f));
    const to = { k: nk, x: px - ((px - x) * nk) / k, y: py - ((py - y) * nk) / k };
    if (ms) animate(to, ms); else set(to);
  }, [animate, box, max, min, set]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const pts = new Map<number, [number, number]>();
    const at = (e: { clientX: number; clientY: number }): [number, number] => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    let origin: [number, number] = [0, 0];
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      cancelAnimationFrame(frame.current);
      zoomBy(Math.exp(-Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 20 : 1))) * (e.ctrlKey ? 0.012 : 0.0035)), at(e), 0);
    };
    const down = (e: PointerEvent) => { if (e.button) return; cancelAnimationFrame(frame.current); if (!pts.size) { moved.current = false; origin = at(e); } pts.set(e.pointerId, at(e)); };
    const move = (e: PointerEvent) => {
      const prev = pts.get(e.pointerId);
      if (!prev) return;
      const now = at(e);
      if (!moved.current && Math.hypot(now[0] - origin[0], now[1] - origin[1]) < 5) return;
      if (!moved.current) { moved.current = true; el.classList.add('grabbing'); try { el.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } }
      const other = [...pts].find(([id]) => id !== e.pointerId)?.[1];
      pts.set(e.pointerId, now);
      if (other) {
        const d0 = Math.hypot(prev[0] - other[0], prev[1] - other[1]), d1 = Math.hypot(now[0] - other[0], now[1] - other[1]);
        zoomBy(d1 / (d0 || 1), [(now[0] + other[0]) / 2, (now[1] + other[1]) / 2], 0);
        set({ ...t.current, x: t.current.x + (now[0] - prev[0]) / 2, y: t.current.y + (now[1] - prev[1]) / 2 });
      } else set({ ...t.current, x: t.current.x + now[0] - prev[0], y: t.current.y + now[1] - prev[1] });
    };
    const up = (e: PointerEvent) => { pts.delete(e.pointerId); if (!pts.size) el.classList.remove('grabbing'); };
    const opts = { passive: false } as const;
    el.addEventListener('wheel', wheel as EventListener, opts);
    el.addEventListener('pointerdown', down as EventListener);
    el.addEventListener('pointermove', move as EventListener);
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    return () => {
      cancelAnimationFrame(frame.current);
      el.removeEventListener('wheel', wheel as EventListener);
      el.removeEventListener('pointerdown', down as EventListener);
      el.removeEventListener('pointermove', move as EventListener);
      removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    };
  }, [box, set, zoomBy]);

  return { t, zoom, set, animate, zoomBy, /** true when the last press was a drag, so clicks can be ignored */ moved };
}
