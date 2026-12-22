import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { hueOf, useApp } from '../lib/store';
import { formatDate, plain } from '../lib/format';
import { toBook } from '../lib/book';
import { embedded, saveFile } from '../lib/save';
import { Empty, Rich } from '../components/bits';

export function SummaryView() {
  const { kin, openArtifact } = useApp();
  const { chapters, meta, sources } = kin.data;
  const [at, setAt] = useState(chapters[0]?.id);
  const [busy, setBusy] = useState<'' | 'work' | 'fail'>('');
  const scroller = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null);
  const minutes = useMemo(() => Math.max(1, Math.round(chapters.flatMap((c) => c.blocks.map((b) => (b.type === 'text' ? plain(b.text) : ''))).join(' ').split(/\s+/).length / 220)), [chapters]);
  const cited = useMemo(() => { const ids = new Set(chapters.flatMap((c) => c.blocks.flatMap((b) => (b.type === 'text' ? [...b.text.matchAll(/\{\{([^}]+)\}\}/g)].map((m) => m[1]) : [])))); return sources.filter((s) => ids.has(s.id)); }, [chapters, sources]);

  useEffect(() => {
    const el = scroller.current; if (!el) return;
    const on = () => {
      if (bar.current) bar.current.style.transform = `scaleX(${el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)})`;
      const y = el.getBoundingClientRect().top + 220; let cur = chapters[0]?.id;
      for (const s of el.querySelectorAll<HTMLElement>('section[id]')) if (s.getBoundingClientRect().top < y) cur = s.id.slice(3);
      setAt(cur);
    };
    on(); el.addEventListener('scroll', on, { passive: true });
    return () => el.removeEventListener('scroll', on);
  }, [chapters]);
  const jump = (id: string) => document.getElementById(`ch-${id}`)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  if (!chapters.length) return <Empty title="No chapters yet">Write them in the chapters list of your JSON file. The README shows the format.</Empty>;

  return (
    <div ref={scroller} className="scroll relative h-full">
      <div className="no-print sticky top-0 z-10 h-[3px]"><div ref={bar} className="h-full origin-left bg-ink" style={{ transform: 'scaleX(0)' }} /></div>
      <div className="mx-auto grid max-w-[1120px] px-5 pb-32 pt-10 sm:px-8 lg:grid-cols-[200px_minmax(0,660px)] lg:gap-x-20 lg:pt-16">
        <nav aria-label="Chapters" className="no-print sticky top-16 hidden self-start lg:block">
          <ol className="space-y-0.5 border-l border-line">{chapters.map((c) => <li key={c.id}><button onClick={() => jump(c.id)} aria-current={at === c.id ? 'true' : undefined} className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-left leading-snug text-mute transition-colors hover:text-ink aria-[current]:border-ink aria-[current]:font-medium aria-[current]:text-ink">{c.title}<span className="block text-[13px] font-normal text-mute">{c.range}</span></button></li>)}</ol>
        </nav>
        <article>
          <header className="mb-14">
            <h1 className="text-balance font-serif text-[clamp(40px,6vw,60px)] leading-[1.02] tracking-[-0.025em]">{meta.title}</h1>
            {meta.subtitle && <p className="mt-5 text-pretty font-serif text-[21px] leading-snug text-mute">{meta.subtitle}</p>}
            <div className="no-print mt-7 flex flex-wrap items-center gap-2">
              <button className="btn btn-ink" disabled={busy === 'work'} onClick={async () => { setBusy('work'); setBusy((await saveFile('family-history.html', await toBook(kin), 'text/html')) ? '' : 'fail'); }}><Download size={16} />{busy === 'work' ? 'Preparing…' : 'Download'}</button>
              {!embedded() && <button className="btn" onClick={() => print()}><Printer size={16} />Print or save as PDF</button>}
              <span className="pl-1.5 text-[14px] text-mute" role="status">{busy === 'fail' ? 'The download was blocked or cancelled.' : `${minutes} minute read`}</span>
            </div>
          </header>
          {chapters.map((c) => (
            <section key={c.id} id={`ch-${c.id}`} className="mb-20 scroll-mt-10" style={hueOf(c.lineageId ? kin.lineages.findIndex((l) => l.id === c.lineageId) : -1)}>
              <h2 className="font-serif text-[36px] leading-tight tracking-[-0.015em]">{c.title}</h2>
              <p className="mb-6 mt-1.5 flex items-center gap-2 text-[14px] text-mute"><span className="dot" />{[c.lineageId && kin.lineages.find((l) => l.id === c.lineageId)?.label, c.range].filter(Boolean).join(', ')}</p>
              {c.blocks.map((b, i) => {
                if (b.type === 'text') return <p key={i} className="mb-5 text-pretty font-serif text-[19.5px] leading-[1.68]"><Rich text={b.text} /></p>;
                if (b.type === 'quote') return <blockquote key={i} className="my-9 border-l-2 pl-6" style={{ borderColor: 'var(--c)' }}><p className="font-serif text-[24px] italic leading-[1.38]">{b.original}</p>{b.translation && <p className="mt-2.5 text-mute">{b.translation}</p>}{b.artifactId && kin.artifacts.has(b.artifactId) && <button onClick={() => openArtifact(b.artifactId!)} className="no-print mt-2 text-[14px] font-medium underline decoration-line underline-offset-4 hover:decoration-ink">See the document</button>}</blockquote>;
                const a = kin.artifacts.get(b.artifactId);
                return a && <figure key={i} className="my-10"><button onClick={() => openArtifact(a.id)} aria-label={`Open ${a.title}`} className="group mx-auto block max-w-full overflow-hidden rounded-xl shadow-card transition-shadow duration-300 hover:shadow-float"><img src={a.image} alt={a.title} loading="lazy" className="max-h-[560px] w-auto max-w-full" /></button><figcaption className="mt-3 text-center text-[14px] text-mute">{b.caption ?? a.title} {formatDate(a.date)}.</figcaption></figure>;
              })}
            </section>))}
          <section className="border-t border-line pt-8"><h2 className="font-serif text-[26px]">Sources</h2>
            <ol className="mt-4 space-y-3 text-[14.5px]">{cited.map((s) => <li key={s.id} className="flex gap-3"><span className="w-6 flex-none text-right tabular-nums text-mute">{sources.indexOf(s) + 1}</span><span><b className="font-medium">{s.title}.</b> <span className="text-mute">{[s.citation, s.repository].filter(Boolean).join(' ')}</span></span></li>)}</ol>
            {meta.note && <p className="mt-8 rounded-xl bg-soft px-4 py-3 text-[14px] text-mute">{meta.note}</p>}
          </section>
        </article>
      </div>
    </div>
  );
}
