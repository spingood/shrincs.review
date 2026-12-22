import type { Kin } from './kin';
import type { Person } from './types';

/**
 * Radial layout. Each position in the ancestry gets a slice of its child's slice,
 * weighted by how much is known beyond it, so well-researched lines open up and a
 * missing parent leaves no hole. An ancestor reached twice appears twice.
 */
export interface TreeNode {
  /** Path from the root, e.g. "0", "01", "010": 0 father, 1 mother. */
  key: string;
  person: Person;
  gen: number;
  /** Slice of the sweep, 0 to 1. */
  t0: number;
  t1: number;
  hasMore: boolean;
}

export function buildTree(kin: Kin, rootId: string, maxGen: number): { nodes: TreeNode[]; depth: number } {
  const root = kin.people.get(rootId);
  if (!root) return { nodes: [], depth: 0 };
  const memo = new Map<string, number>();
  const leaves = (id: string, left: number, trail: string[]): number => {
    if (left === 0 || trail.includes(id)) return 1;
    const k = `${id}|${left}`;
    const hit = memo.get(k);
    if (hit) return hit;
    const ps = kin.parents.get(id) ?? [];
    const n = ps.length ? ps.reduce((s, p) => s + leaves(p.id, left - 1, [...trail, id]), 0) : 1;
    memo.set(k, n);
    return n;
  };
  const nodes: TreeNode[] = [];
  let depth = 0;
  const walk = (person: Person, key: string, gen: number, t0: number, t1: number, trail: string[]) => {
    const ps = trail.includes(person.id) ? [] : (kin.parents.get(person.id) ?? []).slice(0, 2);
    depth = Math.max(depth, gen);
    nodes.push({ key, person, gen, t0, t1, hasMore: ps.length > 0 });
    if (gen >= maxGen) return;
    const w = ps.map((p) => leaves(p.id, maxGen - gen - 1, trail) ** 0.72);
    const total = w.reduce((a, b) => a + b, 0);
    let t = t0;
    ps.forEach((p, i) => { const span = ((t1 - t0) * w[i]) / total; walk(p, key + (p.sex === 'F' || (i === 1 && p.sex !== 'M') ? '1' : '0'), gen + 1, t, t + span, [...trail, person.id]); t += span; });
  };
  walk(root, 'r', 0, 0, 1, []);
  return { nodes, depth };
}

/** Ring boundaries. Inner rings carry curved names, outer rings radial ones. */
const CORE = 62;
const width = (gen: number) => (gen <= 1 ? 50 : gen <= 3 ? 52 : gen === 4 ? 70 : gen <= 7 ? 100 : 82);
export const ringInner = (gen: number) => { let r = gen === 0 ? 0 : CORE; for (let g = 1; g < gen; g++) r += width(g); return r; };
export const ringOuter = (gen: number) => (gen === 0 ? CORE : ringInner(gen) + width(gen));

/** Angle 0 points up and grows clockwise. */
export const angle = (t: number, sweep: number) => (t - 0.5) * sweep;
export const point = (r: number, a: number): [number, number] => [r * Math.sin(a), -r * Math.cos(a)];
const f = (n: number) => n.toFixed(2);

export function sector(r0: number, r1: number, a0: number, a1: number): string {
  if (a1 - a0 > Math.PI * 1.999) {
    const ring = (r: number, s: 0 | 1) => `M0 ${f(-r)}A${r} ${r} 0 1 ${s} 0 ${f(r)}A${r} ${r} 0 1 ${s} 0 ${f(-r)}Z`;
    return ring(r1, 1) + ring(r0, 0);
  }
  const big = a1 - a0 > Math.PI ? 1 : 0;
  const [ax, ay] = point(r0, a0), [bx, by] = point(r1, a0), [cx, cy] = point(r1, a1), [dx, dy] = point(r0, a1);
  return `M${f(ax)} ${f(ay)}L${f(bx)} ${f(by)}A${f(r1)} ${f(r1)} 0 ${big} 1 ${f(cx)} ${f(cy)}L${f(dx)} ${f(dy)}A${f(r0)} ${f(r0)} 0 ${big} 0 ${f(ax)} ${f(ay)}Z`;
}

/** Baseline for curved text: reversed in the lower half so names never hang upside down. */
export function textArc(r: number, a0: number, a1: number): string {
  const flip = Math.cos((a0 + a1) / 2) < -0.05;
  const rr = flip ? r + 4 : r - 4;
  const [x0, y0] = point(rr, flip ? a1 : a0), [x1, y1] = point(rr, flip ? a0 : a1);
  return `M${f(x0)} ${f(y0)}A${f(rr)} ${f(rr)} 0 ${a1 - a0 > Math.PI ? 1 : 0} ${flip ? 0 : 1} ${f(x1)} ${f(y1)}`;
}

/** Longest form of a name that fits, or '' when nothing does. */
export function fitName(p: Person, space: number, size: number): string {
  const last = p.surname.split(' ').at(-1) ?? '';
  const w = (s: string) => s.length * size * 0.53;
  return [`${p.given} ${p.surname}`, `${p.given} ${last}`, p.given, p.given.split(/[\s-]/)[0]].find((s) => s.trim() && w(s) <= space) ?? '';
}
