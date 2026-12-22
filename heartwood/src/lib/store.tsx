import { createContext, useCallback, useContext, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import sampleJson from '../data/family.json';
import type { Archive } from './types';
import { buildKin, type Kin } from './kin';
import { checkArchive } from './gedcom';

const sample = sampleJson as unknown as Archive;
const KEY = 'heartwood:archive';

export const VIEWS = ['tree', 'artifacts', 'timeline', 'places', 'summary'] as const;
export type View = (typeof VIEWS)[number];

interface Ctx {
  kin: Kin;
  /** The person the tree and all relationship labels are centred on. */
  rootId: string;
  setRoot: (id: string) => void;
  view: View;
  go: (v: View) => void;
  personId: string | null;
  openPerson: (id: string) => void;
  closePerson: () => void;
  artifactId: string | null;
  openArtifact: (id: string) => void;
  closeArtifact: () => void;
  /** Bumped when a person is opened from outside the tree, so the tree can bring them into view. */
  reveal: { id: string; n: number } | null;
  sourceId: { id: string; x: number; y: number } | null;
  showSource: (s: { id: string; x: number; y: number } | null) => void;
  importArchive: (a: Archive) => boolean;
  resetArchive: () => void;
}

const Context = createContext<Ctx>(null!);
export const useApp = () => useContext(Context);

function load(): Archive {
  try { const s = localStorage.getItem(KEY); if (s) return checkArchive(JSON.parse(s)); } catch { /* fall back to the sample */ }
  return sample;
}

/** Routes are plain fragments: #timeline, #person-<id>, #artifact-<id>. */
function parse(hash: string) {
  const h = decodeURIComponent(hash.replace(/^#/, ''));
  if ((VIEWS as readonly string[]).includes(h)) return { view: h as View };
  if (h.startsWith('person-')) return { person: h.slice(7) };
  if (h.startsWith('artifact-')) return { artifact: h.slice(9) };
  return {};
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(load);
  const kin = useMemo(() => buildKin(data), [data]);
  const [rootId, setRoot] = useState(data.meta.homePersonId);
  const [route, setRoute] = useState(() => { const r = parse(location.hash); return { view: r.view ?? ('tree' as View), person: r.person ?? null, artifact: r.artifact ?? null } as { view: View; person: string | null; artifact: string | null }; });
  const [reveal, setReveal] = useState<Ctx['reveal']>(null);
  const [sourceId, showSource] = useState<Ctx['sourceId']>(null);

  useEffect(() => {
    const on = () => {
      const r = parse(location.hash);
      showSource(null);
      setRoute((c) => r.view ? { view: r.view, person: null, artifact: null } : r.person ? { ...c, person: r.person, artifact: null } : r.artifact ? { ...c, artifact: r.artifact } : c);
      if (r.person) setReveal((p) => ({ id: r.person!, n: (p?.n ?? 0) + 1 }));
    };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  const nav = useCallback((h: string) => { if (location.hash === `#${h}`) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = h; }, []);

  const value: Ctx = {
    kin, rootId: kin.people.has(rootId) ? rootId : data.meta.homePersonId, setRoot,
    view: route.view, go: (v) => nav(v),
    personId: route.person && kin.people.has(route.person) ? route.person : null,
    openPerson: (id) => nav(`person-${id}`), closePerson: () => nav(route.view),
    artifactId: route.artifact && kin.artifacts.has(route.artifact) ? route.artifact : null,
    openArtifact: (id) => nav(`artifact-${id}`), closeArtifact: () => nav(route.person ? `person-${route.person}` : route.view),
    reveal, sourceId, showSource,
    importArchive: (a) => {
      setData(a); setRoot(a.meta.homePersonId); nav('tree');
      try { localStorage.setItem(KEY, JSON.stringify(a)); return true; } catch { return false; }
    },
    resetArchive: () => { try { localStorage.removeItem(KEY); } catch { /* nothing stored */ } setData(sample); setRoot(sample.meta.homePersonId); nav('tree'); },
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** Lineage colour as CSS variables: --c for fills, --on-c for text on top of it. */
export function hue(kin: Kin, id: string | undefined): CSSProperties { return hueOf(id ? (kin.lineage.get(id) ?? -1) : -1); }
export const hueOf = (i: number) => ({ '--c': i < 0 ? 'var(--ln)' : `var(--l${i % 4})`, '--on-c': i === 0 || i === 1 ? '#fff' : '#14150f' }) as CSSProperties;
export const eventLine = (kin: Kin, ids: string[]) => ids.map((i) => kin.lineage.get(i) ?? -1).find((i) => i >= 0) ?? -1;
