import { useMemo, useState } from 'react';
import { eventLine, hueOf, useApp } from '../lib/store';
import { formatDate } from '../lib/format';
import { Empty, Page } from '../components/bits';

export function ArtifactsView() {
  const { kin, openArtifact } = useApp();
  const [kind, setKind] = useState('All');
  const all = kin.data.artifacts;
  const kinds = useMemo(() => ['All', ...new Set(all.map((a) => a.kind))], [all]);
  const list = all.filter((a) => kind === 'All' || a.kind === kind);
  return (
    <Page title="Artifacts" intro={`${all.length} documents and photographs, transcribed and translated. Open one to read it closely.`}
      actions={all.length > 0 && <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by type">{kinds.map((k) => <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)} className={`chip !opacity-100 ${kind === k ? '!bg-ink text-card' : ''}`}>{k === 'All' ? 'All' : k === 'Manuscript' ? 'Manuscripts' : `${k}s`}</button>)}</div>}>
      {!all.length && <Empty title="No artifacts yet">Add scans to the artifacts list in your JSON file and they will appear here.</Empty>}
      <ul key={kind} className="gap-x-6 [column-fill:balance] sm:columns-2 lg:columns-3 xl:columns-4">
        {list.map((a, i) => (
          <li key={a.id} className="anim-rise mb-8 break-inside-avoid" style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }}>
            <button onClick={() => openArtifact(a.id)} className="group block w-full rounded-xl text-left">
              <span className="block overflow-hidden rounded-xl shadow-card transition-[box-shadow,transform] duration-300 group-hover:-translate-y-1 group-hover:shadow-float"><img src={a.thumb ?? a.image} alt="" className="w-full" /></span>
              <span className="mt-3.5 block font-serif text-[19px] leading-[1.25]">{a.title}</span>
              <span className="mt-1 flex items-center gap-2 text-[13.5px] text-mute" style={hueOf(eventLine(kin, a.personIds))}><span className="dot" />{formatDate(a.date)}{a.placeId && ` · ${kin.places.get(a.placeId)?.name.split(',')[0]}`}</span>
            </button>
          </li>))}
      </ul>
    </Page>
  );
}
