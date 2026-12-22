import { Fragment, useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { hue, useApp } from '../lib/store';
import { relationship } from '../lib/kin';
import { fullName, initials, lifespan } from '../lib/format';
import type { Person } from '../lib/types';

/** Prose with [[person|label]] links and {{source}} citations. */
export function Rich({ text }: { text: string }) {
  const { kin, openPerson, showSource } = useApp();
  return text.split(/(\[\[[^\]]+\]\]|\{\{[^}]+\}\})/).map((part, i) => {
    const link = part.match(/^\[\[([^|\]]+)\|([^\]]+)\]\]$/);
    if (link) return kin.people.has(link[1]) ? <button key={i} className="person-link" style={{ ...hue(kin, link[1]), display: 'inline' }} onClick={() => openPerson(link[1])}>{link[2]}</button> : <Fragment key={i}>{link[2]}</Fragment>;
    const cite = part.match(/^\{\{([^}]+)\}\}$/);
    if (cite) {
      const s = kin.sources.get(cite[1]);
      if (!s) return null;
      const n = kin.data.sources.indexOf(s) + 1;
      return <button key={i} className="cite" aria-label={`Source ${n}: ${s.title}`} onClick={(e) => { e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); showSource({ id: s.id, x: r.left + r.width / 2, y: r.bottom }); }}>{n}</button>;
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function Avatar({ p, size = 40 }: { p: Person; size?: number }) {
  const { kin } = useApp();
  return <span aria-hidden className="grid flex-none place-items-center rounded-full font-semibold" style={{ ...hue(kin, p.id), width: size, height: size, fontSize: size * 0.34, background: 'color-mix(in oklab, var(--c) 24%, var(--card))', boxShadow: 'inset 0 0 0 1.5px color-mix(in oklab, var(--c) 45%, transparent)' }}>{initials(p)}</span>;
}

export function PersonRow({ p, note }: { p: Person; note?: string }) {
  const { kin, rootId, openPerson } = useApp();
  return (
    <button onClick={() => openPerson(p.id)} className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-soft">
      <Avatar p={p} size={36} />
      <span className="min-w-0 flex-1"><span className="block truncate font-medium">{fullName(p)}</span><span className="block truncate text-[13px] text-mute">{note ?? relationship(kin, rootId, p.id)}</span></span>
      <span className="flex-none text-[13px] tabular-nums text-mute">{lifespan(p)}</span>
    </button>
  );
}

export function PersonChip({ id }: { id: string }) {
  const { kin, openPerson } = useApp();
  const p = kin.people.get(id);
  return p ? <button className="chip" style={hue(kin, id)} onClick={() => openPerson(id)}><span className="dot" />{fullName(p)}</button> : null;
}

/** Native modal dialog: focus trap, Escape and backdrop click included. */
export function Modal({ onClose, label, className = '', children }: { onClose: () => void; label: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={ref} aria-label={label} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className={`m-auto overflow-hidden rounded-2xl bg-card p-0 shadow-float anim-rise ${className}`}>{children}</dialog>
  );
}

export const CloseButton = ({ onClick, label = 'Close' }: { onClick: () => void; label?: string }) => <button className="icon-btn" onClick={onClick} aria-label={label} title={label}><X size={18} /></button>;

export function Empty({ title, children }: { title: string; children: ReactNode }) {
  return <div className="mx-auto max-w-sm py-24 text-center"><p className="font-serif text-2xl">{title}</p><p className="mt-2 text-mute">{children}</p></div>;
}

/** Page frame shared by the scrolling views. */
export function Page({ title, intro, actions, children }: { title: string; intro: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="scroll h-full">
      <div className="mx-auto max-w-[1180px] px-4 pb-28 pt-8 sm:px-8 md:pb-16 md:pt-12">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div className="max-w-xl"><h1 className="font-serif text-[40px] leading-[1.05] tracking-[-0.02em]">{title}</h1><p className="mt-3 text-mute">{intro}</p></div>
          {actions}
        </header>
        {children}
      </div>
    </div>
  );
}
