import type { Person, Vital } from './types';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const yearOf = (date?: string): number | undefined => {
  const m = date?.match(/^\d{3,4}/);
  return m ? Number(m[0]) : undefined;
};

export function formatDate(date?: string, circa?: boolean): string {
  if (!date) return 'Date unknown';
  const m = date.match(/^(\d{3,4})(?:-(\d{2}))?(?:-(\d{2}))?$/);
  if (!m) return date;
  const month = m[2] ? MONTHS[Number(m[2]) - 1] : '';
  return `${circa ? 'about ' : ''}${[m[3] && Number(m[3]), month, m[1]].filter(Boolean).join(' ')}`;
}

const y = (v?: Vital) => (yearOf(v?.date) ? `${v?.circa ? 'c. ' : ''}${yearOf(v?.date)}` : undefined);

export function lifespan(p: Person): string {
  const b = y(p.birth), d = y(p.death);
  if (b && d) return `${b} – ${d}`;
  if (b) return p.living ? `Born ${b}` : `${b} – ?`;
  return d ? `Died ${d}` : 'Dates unknown';
}

export const fullName = (p: Person) => `${p.given} ${p.surname}`.trim() || 'Unknown';
export const initials = (p: Person) => ((p.given[0] ?? '') + (p.surname.split(' ').at(-1)?.[0] ?? '')).toUpperCase() || '?';

export const ordinal = (n: number) => {
  const s = n % 100 > 10 && n % 100 < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${n}${s}`;
};

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Drops [[link|label]] and {{cite}} markup, for exports and previews. */
export const plain = (t: string) => t.replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1').replace(/\{\{[^}]+\}\}/g, '');
