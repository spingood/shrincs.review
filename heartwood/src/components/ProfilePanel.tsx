import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, LocateFixed } from 'lucide-react';
import { hue, useApp } from '../lib/store';
import { birthYear, pathsToRoot, relationship, siblingsOf } from '../lib/kin';
import { formatDate, fullName, lifespan } from '../lib/format';
import type { Person } from '../lib/types';
import { Avatar, CloseButton, PersonRow, Rich } from './bits';
import { EventIcon } from './EventIcon';

const TABS = ['Story', 'Family', 'Sources', 'Notes'] as const;
type Tab = (typeof TABS)[number];

export function ProfilePanel() {
  const { kin, rootId, setRoot, personId, closePerson, go, view } = useApp();
  const [tab, setTab] = useState<Tab>('Story');
  const scroller = useRef<HTMLDivElement>(null), panel = useRef<HTMLElement>(null);
  const p = personId ? kin.people.get(personId) : undefined;

  useEffect(() => { scroller.current?.scrollTo(0, 0); setTab('Story'); }, [personId]);
  useEffect(() => {
    if (!p) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) closePerson(); };
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  });
  if (!p) return null;
  const i = TABS.indexOf(tab);

  return (
    <aside ref={panel} key="panel" aria-label={`Profile of ${fullName(p)}`} className="panel-in absolute inset-x-0 bottom-0 top-14 z-30 flex flex-col overflow-hidden rounded-t-3xl bg-card shadow-float md:inset-y-3 md:left-auto md:right-3 md:w-[456px] md:rounded-2xl">
      <div className="h-1.5 flex-none" style={{ ...hue(kin, p.id), background: 'var(--c)' }} />
      <div className="absolute right-3 top-4 z-10 flex">
        {rootId !== p.id && <button className="icon-btn" title={`Centre the tree on ${p.given}`} aria-label={`Centre the tree on ${p.given}`} onClick={() => { setRoot(p.id); if (view !== 'tree') go('tree'); }}><LocateFixed size={18} /></button>}
        <CloseButton onClick={closePerson} label="Close profile" />
      </div>
      <div ref={scroller} className="scroll min-h-0 flex-1">
        <header key={p.id} className="anim-rise px-6 pb-5 pt-6">
          <Avatar p={p} size={60} />
          <h2 className="mt-4 pr-8 font-serif text-[31px] leading-[1.08] tracking-[-0.015em]">{fullName(p)}</h2>
          {p.nativeName && <p className="mt-1 font-serif text-[17px] italic text-mute">{p.nativeName}</p>}
          <p className="mt-2 text-mute">{lifespan(p)}{p.occupation && ` · ${p.occupation}`}</p>
          <div className="mt-3.5 flex flex-wrap gap-1.5" style={hue(kin, p.id)}>
            <span className="chip"><span className="dot" />{relationship(kin, rootId, p.id)}</span>
            {p.living && <span className="chip">Living</span>}
            {p.confidence === 'probable' && <span className="chip" title="The link to this person rests on indirect evidence">Probable link</span>}
          </div>
        </header>
        <div className="sticky top-0 z-[5] bg-card px-6 pb-3 pt-1">
          <div className="seg flex w-full" role="tablist" aria-label="Profile sections" onKeyDown={(e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = TABS[(i + d + 4) % 4]; setTab(n); document.getElementById(`tab-${n}`)?.focus(); } }}>
            {TABS.map((t) => <button key={t} id={`tab-${t}`} role="tab" aria-selected={tab === t} aria-controls="tabpanel" tabIndex={tab === t ? 0 : -1} className="flex-1 justify-center" onClick={() => { setTab(t); }}>{t}</button>)}
          </div>
        </div>
        <div key={p.id + tab} id="tabpanel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="anim-rise px-6 pb-24 pt-2 md:pb-8">
          {tab === 'Story' && <Story p={p} />}
          {tab === 'Family' && <FamilyTab p={p} />}
          {tab === 'Sources' && <Sources p={p} />}
          {tab === 'Notes' && <Notes p={p} />}
        </div>
      </div>
    </aside>
  );
}

const H = ({ children }: { children: string }) => <h3 className="mb-2.5 mt-8 text-[13.5px] font-semibold text-mute first:mt-0">{children}</h3>;

function Story({ p }: { p: Person }) {
  const { kin, rootId, openPerson, openArtifact } = useApp();
  const paths = useMemo(() => pathsToRoot(kin, rootId, p.id), [kin, rootId, p.id]);
  const events = kin.eventsOf.get(p.id) ?? [];
  const artifacts = kin.artifactsOf.get(p.id) ?? [];
  const root = kin.people.get(rootId)!;
  const story = p.story?.length ? p.story : ['Nothing has been written about this person yet.'];
  return (
    <>
      <div className="prose-story space-y-4">{story.map((t, i) => <p key={i} className="whitespace-pre-line"><Rich text={t} /></p>)}</div>
      {p.brief && <p className="mt-4 rounded-xl bg-soft px-4 py-2.5 text-[13.5px] text-mute">Summarised from the records. No biography has been written yet.</p>}

      {artifacts.length > 0 && <><H>Artifacts</H><div className="-mx-6 flex snap-x scroll-px-6 gap-3 overflow-x-auto px-6 pb-3 [scrollbar-width:none]">{artifacts.map((a) => (
        <button key={a.id} onClick={() => openArtifact(a.id)} className="group w-[150px] flex-none snap-start text-left">
          <span className="block h-[112px] overflow-hidden rounded-xl shadow-card transition-shadow group-hover:shadow-lift"><img src={a.thumb ?? a.image} alt="" loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]" /></span>
          <span className="mt-2 block text-[13.5px] font-medium leading-snug">{a.title}</span><span className="text-[13px] text-mute">{formatDate(a.date)}</span>
        </button>))}</div></>}

      {rootId !== p.id && paths.length > 0 && <><H>{`Path${paths.length > 1 ? 's' : ''} to ${fullName(root)}`}</H>
        {paths.length > 1 && <p className="mb-3 text-[14px] text-mute">{p.given} is an ancestor by {paths.length} different lines, because relatives further down the tree married.</p>}
        <div className="space-y-3">{paths.map((path, i) => (
          <ol key={i} className="flex flex-wrap items-center gap-x-1 gap-y-1.5 rounded-xl bg-soft p-3">{[...path].reverse().map((id, j) => { const q = kin.people.get(id)!; return (
            <li key={id} className="flex items-center gap-1">{j > 0 && <ArrowRight size={13} className="text-mute" aria-hidden />}
              <button className="rounded-lg px-2 py-1 text-[13.5px] font-medium transition-colors hover:bg-card aria-[current]:bg-card aria-[current]:shadow-card" aria-current={id === p.id || undefined} title={`${fullName(q)}, ${lifespan(q)}`} onClick={() => openPerson(id)}><span className="dot mr-1.5 inline-block" style={hue(kin, id)} />{q.given}</button></li>); })}</ol>))}</div></>}

      {events.length > 0 && <><H>Life events</H>
        <ol className="relative ml-[15px] border-l border-line">{events.map((e) => { const age = birthYear(p) && e.type !== 'birth' ? Number(e.date.slice(0, 4)) - birthYear(p) - (e.date.length > 9 && (p.birth?.date?.length ?? 0) > 9 && e.date.slice(5) < p.birth!.date!.slice(5) ? 1 : 0) : null; return (
          <li key={e.id} className="relative pb-5 pl-8 last:pb-0">
            <span className="absolute -left-[15px] top-0 grid h-[30px] w-[30px] place-items-center rounded-full bg-card shadow-card"><EventIcon type={e.type} size={14} /></span>
            <p className="text-[13px] tabular-nums text-mute">{formatDate(e.date)}{age !== null && age >= 0 && ` · age ${age}`}</p>
            <p className="font-medium leading-snug">{e.type === 'birth' ? 'Born' : e.type === 'death' ? 'Died' : e.id.endsWith('-marriage') ? `Married ${e.personIds.filter((x) => x !== p.id).map((x) => fullName(kin.people.get(x)!)).join('') || ''}` : e.title}</p>
            {e.placeId && <p className="text-[13.5px] text-mute">{kin.places.get(e.placeId)?.name}</p>}
          </li>); })}</ol></>}
    </>
  );
}

function FamilyTab({ p }: { p: Person }) {
  const { kin } = useApp();
  const parents = kin.parents.get(p.id) ?? [], siblings = siblingsOf(kin, p.id), unions = kin.unions.get(p.id) ?? [];
  const word = (q: Person, m: string, f: string, u: string) => (q.sex === 'M' ? m : q.sex === 'F' ? f : u);
  if (!parents.length && !siblings.length && !unions.length) return <p className="text-mute">No relatives are recorded for {p.given}.</p>;
  return (
    <div className="-mx-2.5 [&>h3]:mx-2.5">
      <H>Parents</H>
      {parents.map((q) => <PersonRow key={q.id} p={q} note={word(q, 'Father', 'Mother', 'Parent')} />)}
      {parents.length < 2 && <p className="px-2.5 py-1.5 text-[14px] text-mute">{parents.length ? `${parents[0].sex === 'M' ? 'Mother' : 'Father'} not yet identified` : 'Not yet identified'}</p>}
      {unions.map((f) => { const kids = f.childIds.flatMap((id) => kin.people.get(id) ?? []); return <div key={f.id} className="[&>h3]:mx-2.5 [&>h3]:mt-8">
        {f.partnerIds.filter((id) => id !== p.id).map((id) => <div key={id}><h3 className="mx-2.5 mb-2.5 mt-8 text-[13.5px] font-semibold text-mute">{f.marriage?.date ? `Married ${formatDate(f.marriage.date)}` : 'Partner'}{f.marriage?.placeId && `, ${kin.places.get(f.marriage.placeId)?.name.split(',')[0]}`}</h3><PersonRow p={kin.people.get(id)!} note={word(kin.people.get(id)!, 'Husband', 'Wife', 'Partner')} /></div>)}
        {kids.length > 0 && <><H>{kids.length === 1 ? 'Child' : `${kids.length} children`}</H>{kids.map((q) => <PersonRow key={q.id} p={q} note={word(q, 'Son', 'Daughter', 'Child')} />)}</>}</div>; })}
      {siblings.length > 0 && <><H>{siblings.length === 1 ? 'Sibling' : `${siblings.length} siblings`}</H>{siblings.map((q) => <PersonRow key={q.id} p={q} note={word(q, 'Brother', 'Sister', 'Sibling')} />)}</>}
    </div>
  );
}

function Sources({ p }: { p: Person }) {
  const { kin } = useApp();
  const ids = new Set([...(p.sourceIds ?? []), ...(kin.eventsOf.get(p.id) ?? []).flatMap((e) => e.sourceIds ?? []), ...(kin.artifactsOf.get(p.id) ?? []).flatMap((a) => a.sourceId ?? [])]);
  const list = [...ids].flatMap((id) => kin.sources.get(id) ?? []);
  if (!list.length) return <p className="text-mute">No sources are attached to {p.given} yet. Treat the dates here as a starting point.</p>;
  return <ul className="space-y-3">{list.map((s) => (
    <li key={s.id} className="rounded-xl p-4 shadow-card"><p className="font-medium leading-snug">{s.title}</p><p className="mt-1 text-[14px] text-mute">{s.citation}</p><p className="mt-1 text-[14px] text-mute">{s.repository}</p>
      {s.note && <p className="mt-2.5 font-serif text-[15.5px] leading-snug">{s.note}</p>}
      <p className="mt-3 flex gap-1.5 text-[13px]">{[s.type, s.quality && `${s.quality} source`].filter(Boolean).map((t) => <span key={t} className="rounded-md bg-soft px-2 py-0.5">{t}</span>)}</p></li>))}</ul>;
}

function Notes({ p }: { p: Person }) {
  return p.notes?.length ? <ul className="space-y-3">{p.notes.map((n, i) => <li key={i} className="rounded-xl bg-soft p-4 font-serif text-[16.5px] leading-relaxed">{n}</li>)}</ul>
    : <p className="text-mute">No research notes for {p.given}. Add them in the <code className="rounded bg-soft px-1.5 py-0.5 text-[13px]">notes</code> field of the data file.</p>;
}
