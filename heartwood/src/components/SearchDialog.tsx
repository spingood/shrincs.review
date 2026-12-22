import { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { useApp } from '../lib/store';
import { relationship } from '../lib/kin';
import { formatDate, fullName, lifespan } from '../lib/format';
import { Avatar, Modal } from './bits';

const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/gi, 'o').replace(/æ/gi, 'ae').toLowerCase();

export function SearchDialog({ onClose }: { onClose: () => void }) {
  const { kin, rootId, openPerson, openArtifact } = useApp();
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const index = useMemo(() => [
    ...kin.data.people.map((p) => ({ id: `p-${p.id}`, hay: fold(`${fullName(p)} ${p.nativeName ?? ''} ${p.occupation ?? ''} ${p.birth?.date?.slice(0, 4) ?? ''}`), weight: p.story?.length && !p.brief ? 0 : 1, title: fullName(p), sub: () => `${relationship(kin, rootId, p.id)} · ${lifespan(p)}`, icon: <Avatar p={p} size={36} />, open: () => openPerson(p.id) })),
    ...kin.data.artifacts.map((a) => ({ id: `a-${a.id}`, hay: fold(`${a.title} ${a.kind} ${a.language ?? ''} ${a.date ?? ''}`), weight: 0.5, title: a.title, sub: () => `${a.kind} · ${formatDate(a.date)}`, icon: <img src={a.thumb ?? a.image} alt="" className="h-9 w-9 rounded-lg object-cover" />, open: () => openArtifact(a.id) })),
    ...kin.data.places.map((pl) => ({ id: `l-${pl.id}`, hay: fold(`${pl.name} ${pl.country ?? ''}`), weight: 0.6, title: pl.name, sub: () => pl.country ?? 'Place', icon: <span className="grid h-9 w-9 place-items-center rounded-full bg-soft"><MapPin size={16} /></span>, open: () => { sessionPlace.id = pl.id; if (location.hash === '#places') dispatchEvent(new Event('heartwood:place')); else location.hash = 'places'; } })),
  ], [kin, rootId, openPerson, openArtifact]);
  const hits = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean);
    return index.filter((x) => words.every((w) => x.hay.includes(w)))
      .sort((a, b) => Number(!words.length || !a.hay.startsWith(words[0])) - Number(!words.length || !b.hay.startsWith(words[0])) || a.weight - b.weight).slice(0, 40);
  }, [q, index]);
  useEffect(() => setAt(0), [q]);
  useEffect(() => { list.current?.children[at]?.scrollIntoView({ block: 'nearest' }); }, [at]);
  const choose = (i: number) => { const h = hits[i]; if (h) { onClose(); h.open(); } };

  return (
    <Modal onClose={onClose} label="Search" className="mt-[10vh] w-[min(600px,calc(100vw-24px))]">
      <div className="flex items-center gap-3 border-b border-line px-5"><Search size={18} className="flex-none text-mute" />
        <input id="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search people, documents and places" className="h-14 w-full bg-transparent text-[17px] outline-none placeholder:text-mute" role="combobox" aria-expanded="true" aria-controls="search-results" aria-activedescendant={hits[at] && `hit-${hits[at].id}`} autoComplete="off"
          onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setAt((a) => Math.min(hits.length - 1, a + 1)); } else if (e.key === 'ArrowUp') { e.preventDefault(); setAt((a) => Math.max(0, a - 1)); } else if (e.key === 'Enter') choose(at); }} /></div>
      <ul ref={list} id="search-results" role="listbox" aria-label="Results" className="scroll max-h-[min(460px,62vh)] p-2">
        {hits.map((h, i) => <li key={h.id} id={`hit-${h.id}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)} onClick={() => choose(i)} className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 ${i === at ? 'bg-soft' : ''}`}>{h.icon}<span className="min-w-0"><span className="block truncate font-medium">{h.title}</span><span className="block truncate text-[13.5px] text-mute">{h.sub()}</span></span></li>)}
        {!hits.length && <li className="px-3 py-10 text-center text-mute">Nothing matches “{q}”.</li>}
      </ul>
    </Modal>
  );
}
/** Hand-off for “show this place on the map”. */
export const sessionPlace: { id: string | null } = { id: null };
