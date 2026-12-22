import { useCallback, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Maximize, Minus, Plus } from 'lucide-react';
import { useApp } from '../lib/store';
import { formatDate } from '../lib/format';
import { usePanZoom } from '../lib/usePanZoom';
import { CloseButton, Modal, PersonChip } from './bits';

export function ArtifactViewer() {
  const { kin, artifactId, openArtifact, closeArtifact } = useApp();
  const all = kin.data.artifacts, i = all.findIndex((a) => a.id === artifactId), a = all[i];
  const box = useRef<HTMLDivElement>(null), img = useRef<HTMLImageElement>(null);
  const { animate, set, zoomBy } = usePanZoom(box, (t) => { if (img.current) img.current.style.transform = `translate(${t.x}px,${t.y}px) scale(${t.k})`; }, { min: 0.1, max: 5 });
  const fit = useCallback((ms = 0) => {
    const b = box.current, m = img.current;
    if (!b || !m?.naturalWidth) return;
    const w = b.clientWidth, h = b.clientHeight, k = Math.min((w - 56) / m.naturalWidth, (h - 72) / m.naturalHeight, 1.4);
    const to = { k, x: (w - m.naturalWidth * k) / 2, y: (h - m.naturalHeight * k) / 2 };
    if (ms) animate(to, ms); else set(to);
    m.style.opacity = '1';
  }, [animate, set]);
  useEffect(() => { const ro = new ResizeObserver(() => fit()); ro.observe(box.current!); return () => ro.disconnect(); }, [fit]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) openArtifact(all[(i + d + all.length) % all.length].id); };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [all, i, openArtifact]);
  const source = a.sourceId ? kin.sources.get(a.sourceId) : undefined;
  const english = !a.language || a.language.startsWith('English');
  const step = (d: number) => openArtifact(all[(i + d + all.length) % all.length].id);

  return (
    <Modal onClose={closeArtifact} label={a.title} className="h-[min(920px,calc(100dvh-24px))] w-[min(1320px,calc(100vw-24px))]">
      <div className="flex h-full flex-col overflow-y-auto md:flex-row md:overflow-hidden">
        <div ref={box} className="tree-svg relative h-[52vh] flex-none overflow-hidden bg-soft md:h-full md:min-w-0 md:flex-1">
          <img ref={img} key={a.id} src={a.image} alt={`${a.title}, ${formatDate(a.date)}`} draggable={false} onLoad={() => fit()} className="absolute left-0 top-0 max-w-none origin-top-left opacity-0 shadow-lift transition-opacity duration-300" />
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 rounded-xl bg-card p-1 shadow-lift" onPointerDown={(e) => e.stopPropagation()}>
            <button className="icon-btn" aria-label="Previous artifact" title="Previous (←)" onClick={() => step(-1)}><ChevronLeft size={18} /></button>
            <button className="icon-btn" aria-label="Zoom out" onClick={() => zoomBy(1 / 1.5)}><Minus size={17} /></button>
            <button className="icon-btn" aria-label="Fit image" onClick={() => fit(350)}><Maximize size={16} /></button>
            <button className="icon-btn" aria-label="Zoom in" onClick={() => zoomBy(1.5)}><Plus size={17} /></button>
            <button className="icon-btn" aria-label="Next artifact" title="Next (→)" onClick={() => step(1)}><ChevronRight size={18} /></button>
          </div>
        </div>
        <div key={a.id} className="relative flex-none px-6 pb-8 pt-6 md:h-full md:w-[440px] md:overflow-y-auto md:border-l md:border-line">
          <div className="sticky top-0 z-10 float-right -mr-2 -mt-1 rounded-xl bg-card"><CloseButton onClick={closeArtifact} label="Close artifact" /></div>
          <div className="anim-rise">
            <p className="text-[13.5px] text-mute">{a.kind} · {i + 1} of {all.length}</p>
            <h2 className="mt-1.5 font-serif text-[28px] leading-[1.12] tracking-[-0.01em]">{a.title}</h2>
            <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-[14.5px] [&_dt]:text-mute">
              <dt>Date</dt><dd>{formatDate(a.date)}</dd>
              {a.placeId && <><dt>Place</dt><dd>{kin.places.get(a.placeId)?.name}</dd></>}
              {a.language && <><dt>Language</dt><dd>{a.language}</dd></>}
              {source?.repository && <><dt>Held at</dt><dd>{source.repository}</dd></>}
            </dl>
            {a.original && <section className="mt-7"><h3 className="text-[13.5px] font-semibold text-mute">Transcription</h3><p className={`mt-2 whitespace-pre-line font-serif text-[17px] leading-[1.6] ${english ? '' : 'italic'}`} lang={english ? 'en' : undefined}>{a.original}</p></section>}
            {a.translation && <section className="mt-6 rounded-2xl bg-soft p-5"><h3 className="text-[13.5px] font-semibold text-mute">{english ? 'Reading notes' : 'Translation'}</h3><p className="mt-2 whitespace-pre-line font-serif text-[17px] leading-[1.6]">{a.translation}</p></section>}
            {a.analysis && a.analysis.length > 0 && <section className="mt-7"><h3 className="text-[13.5px] font-semibold text-mute">What it tells us</h3>{a.analysis.map((t, j) => <p key={j} className="mt-2.5 leading-relaxed">{t}</p>)}</section>}
            {a.personIds.length > 0 && <section className="mt-7"><h3 className="mb-2.5 text-[13.5px] font-semibold text-mute">People</h3><div className="flex flex-wrap gap-1.5">{a.personIds.map((id) => <PersonChip key={id} id={id} />)}</div></section>}
            {source && <section className="mt-7 border-t border-line pt-5 text-[14px] text-mute"><h3 className="font-semibold">Citation</h3><p className="mt-1">{source.citation} {source.repository}.</p>{kin.data.meta.sample && <p className="mt-2">Illustration made for the sample family.</p>}</section>}
          </div>
        </div>
      </div>
    </Modal>
  );
}
