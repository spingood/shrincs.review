import type { Archive, Artifact, Family, Lineage, Person, Place, Source, StoryEvent, Vital } from './types';
import { cap, fullName, ordinal, yearOf } from './format';

/** Lookup tables built once per archive, so views never scan arrays. */
export interface Kin {
  data: Archive;
  people: Map<string, Person>;
  places: Map<string, Place>;
  sources: Map<string, Source>;
  artifacts: Map<string, Artifact>;
  /** Father first, then mother, then anyone else. */
  parents: Map<string, Person[]>;
  children: Map<string, Person[]>;
  /** Families where the person is a partner. */
  unions: Map<string, Family[]>;
  /** The family the person was born into. */
  origin: Map<string, Family>;
  lineages: Lineage[];
  /** personId → index into lineages, or -1 for the home person and descendants. */
  lineage: Map<string, number>;
  /** Narrated events plus births, marriages and deaths, oldest first. */
  events: StoryEvent[];
  eventsOf: Map<string, StoryEvent[]>;
  artifactsOf: Map<string, Artifact[]>;
}

const push = <K, V>(m: Map<K, V[]>, k: K, v: V) => { const a = m.get(k); if (a) a.push(v); else m.set(k, [v]); };

export function buildKin(data: Archive): Kin {
  const people = new Map(data.people.map((p) => [p.id, p]));
  const parents = new Map<string, Person[]>(), children = new Map<string, Person[]>();
  const unions = new Map<string, Family[]>(), origin = new Map<string, Family>();
  const rank = { M: 0, F: 1, U: 2 };
  for (const f of data.families) {
    const partners = f.partnerIds.flatMap((id) => people.get(id) ?? []).sort((a, b) => rank[a.sex] - rank[b.sex]);
    const kids = f.childIds.flatMap((id) => people.get(id) ?? []);
    for (const p of partners) { push(unions, p.id, f); for (const k of kids) push(children, p.id, k); }
    for (const k of kids) if (!origin.has(k.id)) { origin.set(k.id, f); parents.set(k.id, partners); }
  }

  const home = data.meta.homePersonId;
  const lineages = data.lineages?.length ? data.lineages : deriveLineages(home, parents);
  const lineage = new Map<string, number>();
  lineages.forEach((l, i) => {
    const up = [l.headPersonId];
    while (up.length) { const id = up.pop()!; if (lineage.has(id)) continue; lineage.set(id, i); parents.get(id)?.forEach((p) => up.push(p.id)); }
  });
  // Relatives beside the direct line take their parents' colour; the home person's own household stays neutral.
  const visit = (id: string, trail: Set<string>): number => {
    const seen = lineage.get(id);
    if (seen !== undefined) return seen;
    if (trail.has(id)) return -1;
    trail.add(id);
    const from = [...new Set((parents.get(id) ?? []).map((p) => visit(p.id, trail)))];
    const v = from.length === 1 ? from[0] : -1;
    lineage.set(id, v);
    return v;
  };
  for (const p of data.people) visit(p.id, new Set());

  const vital = (id: string, type: 'birth' | 'marriage' | 'death', v: Vital | undefined, title: string, personIds: string[]): StoryEvent[] =>
    v?.date ? [{ id: `${id}-${type}`, type, date: v.date, title, personIds, placeId: v.placeId }] : [];
  const events = [
    ...data.events,
    ...data.people.flatMap((p) => [...vital(p.id, 'birth', p.birth, `${fullName(p)} is born`, [p.id]), ...vital(p.id, 'death', p.death, `${fullName(p)} dies`, [p.id])]),
    ...data.families.flatMap((f) => vital(f.id, 'marriage', f.marriage, `${f.partnerIds.map((i) => people.get(i)).filter(Boolean).map((p) => fullName(p!)).join(' and ')} marry`, f.partnerIds)),
  ].sort((a, b) => a.date.localeCompare(b.date));

  const eventsOf = new Map<string, StoryEvent[]>(), artifactsOf = new Map<string, Artifact[]>();
  events.forEach((e) => e.personIds.forEach((id) => push(eventsOf, id, e)));
  data.artifacts.forEach((a) => a.personIds.forEach((id) => push(artifactsOf, id, a)));

  return {
    data, people, parents, children, unions, origin, lineages, lineage, events, eventsOf, artifactsOf,
    places: new Map(data.places.map((p) => [p.id, p])),
    sources: new Map(data.sources.map((s) => [s.id, s])),
    artifacts: new Map(data.artifacts.map((a) => [a.id, a])),
  };
}

function deriveLineages(home: string, parents: Map<string, Person[]>): Lineage[] {
  const grand = (parents.get(home) ?? []).flatMap((p) => parents.get(p.id) ?? []);
  const heads = grand.length ? grand : (parents.get(home) ?? []);
  return heads.slice(0, 4).map((p) => ({ id: p.id, label: p.surname || p.given, headPersonId: p.id }));
}

/** Steps from a person to each of their ancestors (0 = themselves), shortest route. */
export function ancestorsOf(kin: Kin, id: string): Map<string, number> {
  const depth = new Map([[id, 0]]);
  let level = [id];
  for (let d = 1; level.length; d++) {
    const next: string[] = [];
    for (const x of level) for (const p of kin.parents.get(x) ?? []) if (!depth.has(p.id)) { depth.set(p.id, d); next.push(p.id); }
    level = next;
  }
  return depth;
}

const by = (p: Person, m: string, f: string, u: string) => (p.sex === 'M' ? m : p.sex === 'F' ? f : u);

/** "great-", "2nd great-", … for n generations past the plain word. */
const greats = (n: number) => (n <= 0 ? '' : n === 1 ? 'great-' : `${ordinal(n)} great-`);

function bloodRelation(kin: Kin, rootId: string, p: Person): string | null {
  const up = ancestorsOf(kin, rootId), down = ancestorsOf(kin, p.id);
  let best: [number, number] | null = null, shared = 0;
  for (const [id, a] of up) {
    const b = down.get(id);
    if (b === undefined) continue;
    if (!best || a + b < best[0] + best[1]) { best = [a, b]; shared = 1; } else if (a === best[0] && b === best[1]) shared++;
  }
  if (!best) return null;
  const [a, b] = best;
  if (b === 0) return a === 1 ? by(p, 'father', 'mother', 'parent') : greats(a - 2) + by(p, 'grandfather', 'grandmother', 'grandparent');
  if (a === 0) return b === 1 ? by(p, 'son', 'daughter', 'child') : greats(b - 2) + by(p, 'grandson', 'granddaughter', 'grandchild');
  if (a === 1 && b === 1) {
    const both = (kin.parents.get(rootId)?.length ?? 0) > 1 && (kin.parents.get(p.id)?.length ?? 0) > 1;
    return (shared < 2 && both ? 'half-' : '') + by(p, 'brother', 'sister', 'sibling');
  }
  if (b === 1) return greats(a - 2) + by(p, 'uncle', 'aunt', 'uncle or aunt');
  if (a === 1) return greats(b - 2) + by(p, 'nephew', 'niece', 'nephew or niece');
  const removed = Math.abs(a - b);
  return `${ordinal(Math.min(a, b) - 1)} cousin${removed ? ` ${removed === 1 ? 'once' : removed === 2 ? 'twice' : `${removed} times`} removed` : ''}`;
}

/** How a person relates to the root, in plain English. */
export function relationship(kin: Kin, rootId: string, id: string): string {
  const p = kin.people.get(id);
  if (!p) return '';
  if (id === rootId) return 'Home person';
  const blood = bloodRelation(kin, rootId, p);
  if (blood) return cap(blood);
  for (const f of kin.unions.get(id) ?? []) for (const s of f.partnerIds) {
    if (s === id) continue;
    const word = by(p, 'Husband', 'Wife', 'Partner');
    if (s === rootId) return word;
    const spouse = kin.people.get(s);
    const rel = spouse && bloodRelation(kin, rootId, spouse);
    if (rel) return `${word} of ${rel}`;
  }
  return 'Related by marriage';
}

/** Every line of descent from an ancestor to the root, each listed root first. */
export function pathsToRoot(kin: Kin, rootId: string, id: string, limit = 8): string[][] {
  const below = new Set<string>();
  const stack = [id];
  while (stack.length) { const x = stack.pop()!; if (below.has(x)) continue; below.add(x); kin.children.get(x)?.forEach((c) => stack.push(c.id)); }
  if (below.has(rootId)) {
    const out: string[][] = [];
    const walk = (x: string, trail: string[]) => {
      if (out.length >= limit || trail.includes(x)) return;
      const t = [...trail, x];
      if (x === id) { out.push(t); return; }
      for (const p of kin.parents.get(x) ?? []) if (below.has(p.id)) walk(p.id, t);
    };
    walk(rootId, []);
    return out;
  }
  // Not an ancestor: go up to the nearest shared ancestor and back down.
  const up = ancestorsOf(kin, rootId), down = ancestorsOf(kin, id);
  let meet: string | null = null, best = Infinity;
  for (const [x, a] of up) { const b = down.get(x); if (b !== undefined && a + b < best) { best = a + b; meet = x; } }
  if (!meet) return [];
  const climb = (from: string, depth: Map<string, number>) => {
    const target = ancestorsOf(kin, from);
    const t = [from];
    let x = from;
    while (x !== meet) {
      const next = (kin.parents.get(x) ?? []).filter((p) => ancestorsOf(kin, p.id).has(meet!)).sort((m, n) => (target.get(m.id) ?? 99) - (target.get(n.id) ?? 99))[0];
      if (!next || !depth) break;
      x = next.id; t.push(x);
    }
    return t;
  };
  return [[...climb(rootId, up), ...climb(id, down).reverse().slice(1)]];
}

export const siblingsOf = (kin: Kin, id: string) =>
  (kin.origin.get(id)?.childIds ?? []).filter((c) => c !== id).flatMap((c) => kin.people.get(c) ?? []);

export const birthYear = (p: Person) => yearOf(p.birth?.date) ?? yearOf(p.death?.date) ?? 0;
