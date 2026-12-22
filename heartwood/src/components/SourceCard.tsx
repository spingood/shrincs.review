import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../lib/store';

/** Floating citation, anchored to the number that opened it. */
export function SourceCard() {
  const { kin, sourceId, showSource } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const s = sourceId && kin.sources.get(sourceId.id);
  useLayoutEffect(() => {
    if (!sourceId || !ref.current) return;
    const { offsetWidth: w, offsetHeight: h } = ref.current;
    setPos({ left: Math.max(12, Math.min(innerWidth - w - 12, sourceId.x - w / 2)), top: sourceId.y + h + 16 > innerHeight ? sourceId.y - h - 30 : sourceId.y + 8 });
  }, [sourceId]);
  useEffect(() => {
    const close = (e: Event) => { if (!ref.current?.contains(e.target as Node)) showSource(null); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); showSource(null); } };
    addEventListener('pointerdown', close); addEventListener('wheel', close, { passive: true }); addEventListener('keydown', key, true);
    return () => { removeEventListener('pointerdown', close); removeEventListener('wheel', close); removeEventListener('keydown', key, true); };
  }, [showSource]);
  if (!s) return null;
  // Inside an open dialog the card has to live in the dialog's own top layer.
  return createPortal(
    <div ref={ref} role="status" className="fixed z-50 w-[min(330px,calc(100vw-24px))] rounded-2xl bg-card p-4 text-ink shadow-float" style={{ ...(pos ?? { left: 0, top: 0 }), opacity: pos ? 1 : 0, transition: 'opacity .15s' }}>
      <p className="text-[13px] text-mute">Source {kin.data.sources.indexOf(s) + 1}{s.type && ` · ${s.type}`}</p>
      <p className="mt-1 font-semibold leading-snug">{s.title}</p>
      <p className="mt-1.5 text-[14px] leading-snug text-mute">{[s.citation, s.repository].filter(Boolean).join(' ')}</p>
      {s.note && <p className="mt-2 font-serif text-[15.5px] leading-snug">{s.note}</p>}
    </div>, document.querySelector('dialog[open]') ?? document.body);
}
