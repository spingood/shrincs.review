import { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import { eventLine, hueOf, useApp } from '../lib/store';
import { formatDate, ordinal, yearOf } from '../lib/format';
import { Empty, PersonChip, Rich } from '../components/bits';
import { EVENT_LABELS, EventIcon } from '../components/EventIcon';
import type { EventType, StoryEvent } from '../lib/types';

export function TimelineView() {
  const { kin, openPerson, openArtifact } = useApp();
  const [records, setRecords] = useState(!kin.data.events.length);
  const [only, setOnly] = useState<number | null>(null);
  const [type, setType] = useState<EventType | 'all'>('all');
  const [now, setNow] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const told = useMemo(() => new Set(kin.data.events.map((e) => e.id)), [kin]);
  const list = useMemo(() => kin.events.filter((e) => (records || told.has(e.id)) && (type === 'all' || e.type === type) && (only === null || e.personIds.some((id) => kin.lineage.get(id) === only))), [kin, records, told, type, only]);
  const decades = useMemo(() => { const m = new Map<number, StoryEvent[]>(); list.forEach((e) => { const d = Math.floor((yearOf(e.date) ?? 0) / 10) * 10; m.set(d, [...(m.get(d) ?? []), e]); }); return m; }, [list]);
  const groups = useMemo(() => { const m = new Map<number, StoryEvent[]>(); list.forEach((e) => { const c = Math.ceil((yearOf(e.date) ?? 1) / 100); m.set(c, [...(m.get(c) ?? []), e]); }); return [...m]; }, [list]);
  const first = Math.min(...decades.keys()), last = Math.max(...decades.keys());
  const span = list.length ? Array.from({ length: (last - first) / 10 + 1 }, (_, i) => first + i * 10) : [];
  const peak = Math.max(1, ...[...decades.values()].map((v) => v.length));
  const types = useMemo(() => [...new Set(kin.events.filter((e) => records || told.has(e.id)).map((e) => e.type))], [kin, records, told]);

  // The rail follows whatever decade is at the reading line.
  useEffect(() => {
    const el = scroller.current!;
    let id = 0;
    const read = () => { id = 0; const y = el.getBoundingClientRect().top + 190; let cur = 0; for (const n of el.querySelectorAll<HTMLElement>('[data-decade]')) { if (n.getBoundingClientRect().top > y) break; cur = Number(n.dataset.decade); } setNow(cur || first); };
    const on = () => { if (!id) id = requestAnimationFrame(read); };
    read();
    el.addEventListener('scroll', on, { passive: true });
    return () => { el.removeEventListener('scroll', on); cancelAnimationFrame(id); };
  }, [list, first]);
  const jump = (d: number) => {
    const target = [...decades.keys()].find((k) => k >= d);
    scroller.current?.querySelector(`[data-decade="${target}"]`)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };
  const seen = new Set<number>();

  return (
    <div className="flex h-full">
      <nav aria-label="Jump to a decade" className="hidden w-[132px] flex-none flex-col py-6 pl-6 lg:flex">
        {span.map((d) => { const n = decades.get(d)?.length ?? 0; return (
          <button key={d} onClick={() => jump(d)} disabled={!n} tabIndex={n ? 0 : -1} aria-label={`${d}s, ${n} events`} title={n ? `${d}s: ${n}` : undefined} className="group flex min-h-0 flex-1 items-center gap-2">
            <span className={`w-9 flex-none text-right text-[12px] leading-none tabular-nums transition-colors ${now === d ? 'font-semibold text-ink' : 'text-mute'} ${d % 50 && now !== d ? 'opacity-0 group-hover:opacity-100' : ''}`}>{d}</span>
            <span className="h-[5px] rounded-full transition-all duration-300" style={{ width: n ? 5 + (n / peak) * 50 : 3, background: now === d ? 'var(--ink)' : n ? 'var(--ln)' : 'var(--line)', opacity: now === d || !n ? 1 : 0.55 }} />
          </button>); })}
      </nav>
      <div ref={scroller} className="scroll h-full min-w-0 flex-1 [scroll-padding-top:70px]">
        <div className="mx-auto max-w-[820px] px-4 pb-32 pt-8 sm:px-8 md:pt-12">
          <h1 className="font-serif text-[40px] leading-[1.05] tracking-[-0.02em]">Timeline</h1>
          <p className="mt-3 text-mute">{list.length.toLocaleString()} {records ? 'births, marriages, deaths and stories' : 'stories'}{list.length > 0 && `, ${yearOf(list[0].date)} to ${yearOf(list.at(-1)!.date)}`}.</p>
          <div className="mb-4 mt-6 flex flex-wrap items-center gap-x-3 gap-y-2.5">
            {kin.data.events.length > 0 && <div className="seg" role="group" aria-label="Detail"><button aria-pressed={!records} onClick={() => { setRecords(false); setType('all'); }}>Stories</button><button aria-pressed={records} onClick={() => setRecords(true)}>Every record</button></div>}
            <select id="event-type" aria-label="Kind of event" className="field !h-[38px] !text-[14px]" value={type} onChange={(e) => setType(e.target.value as EventType | 'all')}><option value="all">All kinds</option>{types.map((t) => <option key={t} value={t}>{EVENT_LABELS[t] ?? t}</option>)}</select>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Show one family line">{kin.lineages.map((l, i) => <button key={l.id} className="chip" style={hueOf(i)} aria-pressed={only === null || only === i} onClick={() => setOnly(only === i ? null : i)}><span className="dot" />{l.label}</button>)}</div>
          </div>
          {!list.length && <Empty title="Nothing here">No events match these filters.</Empty>}
          {groups.map(([c, events]) => (
            <section key={c}>
              <h2 className="sticky top-0 z-[3] -mx-2 bg-bg px-2 py-3.5 font-serif text-[24px]">{ordinal(c)} century <span className="ml-1 font-sans text-[13.5px] text-mute">{events.length} {events.length === 1 ? 'event' : 'events'}</span></h2>
              <ol className="relative ml-[18px] border-l border-line pb-8 md:ml-[74px]">
                {events.map((e) => { const y = yearOf(e.date)!, d = Math.floor(y / 10) * 10, start = !seen.has(d); seen.add(d); const story = told.has(e.id); return (
                  <li key={e.id} data-decade={start ? d : undefined} className={`relative pl-9 ${story ? 'py-3.5' : 'py-1.5'}`} style={hueOf(eventLine(kin, e.personIds))}>
                    <span className={`absolute left-0 grid -translate-x-1/2 place-items-center rounded-full ${story ? 'top-[18px] h-9 w-9 bg-card shadow-card' : 'top-[15px] h-2.5 w-2.5'}`} style={story ? { color: 'var(--c)' } : { background: 'var(--c)' }}>{story && <EventIcon type={e.type} />}</span>
                    {story ? <>
                      <span className="tabular-nums text-mute md:absolute md:-left-[78px] md:top-[21px] md:w-[52px] md:text-right md:font-serif md:text-[20px] md:text-ink">{y}</span>
                      <article className="rounded-2xl bg-card p-5 shadow-card transition-shadow duration-300 hover:shadow-lift sm:p-6">
                        <div className="flex gap-5"><div className="min-w-0 flex-1">
                          <h3 className="font-serif text-[22px] leading-[1.2] tracking-[-0.005em]">{e.title}</h3>
                          <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-[13.5px] text-mute">{formatDate(e.date)}{e.placeId && <><MapPin size={13} aria-hidden className="ml-1.5" />{e.fromPlaceId && `${kin.places.get(e.fromPlaceId)?.name.split(',')[0]} to `}{kin.places.get(e.placeId)?.name}</>}</p>
                          {e.text && <p className="mt-3 leading-relaxed"><Rich text={e.text} /></p>}
                        </div>
                        {e.artifactIds?.slice(0, 1).map((id) => { const a = kin.artifacts.get(id); return a && <button key={id} onClick={() => openArtifact(id)} title={a.title} aria-label={`Open ${a.title}`} className="group h-[104px] w-[84px] flex-none overflow-hidden rounded-lg shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:rotate-1 hover:shadow-lift"><img src={a.thumb ?? a.image} alt="" loading="lazy" className="h-full w-full object-cover object-top" /></button>; })}</div>
                        <div className="mt-4 flex flex-wrap gap-1.5">{e.personIds.map((id) => <PersonChip key={id} id={id} />)}</div>
                      </article></>
                      : <button onClick={() => openPerson(e.personIds[0])} style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 31px' }} className="flex w-full items-baseline gap-3 rounded-lg px-2 py-1 text-left transition-colors hover:bg-soft"><span className="w-10 flex-none tabular-nums text-mute">{y}</span><span className="min-w-0 flex-1">{e.title}</span><span className="hidden flex-none text-[13.5px] text-mute sm:inline">{e.placeId && kin.places.get(e.placeId)?.name.split(',')[0]}</span></button>}
                  </li>); })}
              </ol>
            </section>))}
        </div>
      </div>
    </div>
  );
}
