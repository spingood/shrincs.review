import type { Archive, Family, Person, Place, Source, StoryEvent, Vital } from './types';
import { fullName, yearOf } from './format';

/**
 * Small GEDCOM 5.5.1 / 7 reader: people, families, births, marriages, deaths,
 * residences, emigration, occupations, notes, places (with MAP coordinates) and sources.
 * Media files are not imported, because a .ged file only holds paths to them.
 */
interface Node { tag: string; xref?: string; value: string; kids: Node[] }

export function parseLines(text: string): Node[] {
  const top: Node[] = [];
  const stack: Node[] = [];
  for (const raw of text.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/)) {
    const m = raw.match(/^\s*(\d+)\s+(?:(@[^@]+@)\s+)?([A-Za-z0-9_]+)(?: (.*))?$/);
    if (!m) continue;
    const level = Number(m[1]);
    const node: Node = { tag: m[3].toUpperCase(), xref: m[2], value: m[4] ?? '', kids: [] };
    if (level === 0) top.push(node);
    else {
      const parent = stack[level - 1];
      if (!parent) continue;
      if (node.tag === 'CONT') { parent.value += '\n' + node.value; continue; }
      if (node.tag === 'CONC') { parent.value += node.value; continue; }
      parent.kids.push(node);
    }
    stack[level] = node;
    stack.length = level + 1;
  }
  return top;
}

const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** "ABT 12 APR 1912" → { date: "1912-04-12", circa: true }. Ranges use their first date. */
export function parseDate(value: string): Pick<Vital, 'date' | 'circa'> {
  const v = value.toUpperCase().replace(/@#[^@]+@/g, '').trim();
  const circa = /^(ABT|CAL|EST|BEF|AFT|BET|FROM|TO|INT)\b/.test(v) || undefined;
  const m = v.match(/(?:(?:\b(\d{1,2})\s+)?\b([A-Z]{3})\s+)?\b(\d{3,4})\b/);
  if (!m || /\bB\.?C/.test(v)) return {};
  const month = m[2] ? MON.indexOf(m[2]) + 1 : 0;
  return { date: m[3].padStart(4, '0') + (month ? `-${String(month).padStart(2, '0')}${m[1] ? `-${m[1].padStart(2, '0')}` : ''}` : ''), ...(circa && { circa }) };
}

const coord = (v?: string) => {
  const m = v?.trim().match(/^([NSEW])?\s*(-?[\d.]+)/i);
  if (!m) return undefined;
  const n = Number(m[2]);
  return Number.isFinite(n) ? (/[SW]/i.test(m[1] ?? '') ? -n : n) : undefined;
};
const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function gedcomToArchive(text: string, title = 'My family'): Archive {
  const top = parseLines(text);
  const records = (tag: string) => top.filter((n) => n.tag === tag);
  const get = (n: Node | undefined, tag: string) => n?.kids.find((k) => k.tag === tag);
  const all = (n: Node, tag: string) => n.kids.filter((k) => k.tag === tag);
  if (!records('INDI').length) throw new Error('No people found. Is this a GEDCOM file?');

  const ids = new Map<string, string>();
  top.forEach((n) => n.xref && ids.set(n.xref, `${n.tag.toLowerCase()}-${slug(n.xref) || ids.size}`));
  const ref = (v: string) => ids.get(v.trim());

  const places = new Map<string, Place>();
  const placeOf = (n?: Node): string | undefined => {
    const plac = get(n, 'PLAC');
    const name = plac?.value.trim();
    if (!plac || !name) return undefined;
    const id = slug(name) || `place-${places.size}`;
    const parts = name.split(',').map((s) => s.trim()).filter(Boolean);
    const map = get(plac, 'MAP');
    const lat = coord(get(map, 'LATI')?.value), lng = coord(get(map, 'LONG')?.value);
    const old = places.get(id);
    if (!old) places.set(id, { id, name: parts.slice(0, 2).join(', ') || name, country: parts.length > 1 ? parts.at(-1) : undefined, lat, lng });
    else if (old.lat === undefined && lat !== undefined) Object.assign(old, { lat, lng });
    return id;
  };
  const vital = (n?: Node): Vital | undefined => {
    if (!n) return undefined;
    const v = { ...parseDate(get(n, 'DATE')?.value ?? ''), placeId: placeOf(n) };
    return v.date || v.placeId ? v : undefined;
  };
  const shared = new Map([...records('NOTE'), ...records('SNOTE')].map((n) => [n.xref, n.value]));
  const notes = (n: Node) => [...all(n, 'NOTE'), ...all(n, 'SNOTE')].map((k) => (/^@.+@$/.test(k.value.trim()) ? shared.get(k.value.trim()) ?? '' : k.value).trim()).filter(Boolean);
  const cites = (n: Node): string[] => [...new Set([n, ...n.kids].flatMap((k) => all(k, 'SOUR')).flatMap((k) => ref(k.value) ?? []))];

  const repos = new Map(records('REPO').map((r) => [r.xref, get(r, 'NAME')?.value]));
  const sources: Source[] = records('SOUR').map((s) => ({
    id: ref(s.xref ?? '')!, title: get(s, 'TITL')?.value || get(s, 'ABBR')?.value || 'Untitled source',
    citation: [get(s, 'AUTH')?.value, get(s, 'PUBL')?.value].filter(Boolean).join('. ') || undefined,
    repository: repos.get(get(s, 'REPO')?.value.trim()), note: notes(s)[0],
  }));

  const events: StoryEvent[] = [];
  const thisYear = new Date().getFullYear();
  const people: Person[] = records('INDI').map((n) => {
    const name = get(n, 'NAME');
    const m = name?.value.match(/^([^/]*)(?:\/([^/]*)\/)?/);
    const birth = vital(get(n, 'BIRT')) ?? vital(get(n, 'CHR')) ?? vital(get(n, 'BAPM'));
    const deathNode = get(n, 'DEAT') ?? get(n, 'BURI');
    const death = vital(deathNode);
    const born = yearOf(birth?.date);
    const sex = get(n, 'SEX')?.value.trim().toUpperCase();
    const person: Person = {
      id: ref(n.xref ?? '')!, given: (get(name, 'GIVN')?.value || m?.[1] || '').trim(), surname: (get(name, 'SURN')?.value || m?.[2] || '').trim(),
      sex: sex === 'M' || sex === 'F' ? sex : 'U', birth, death, occupation: get(n, 'OCCU')?.value || undefined,
      living: !deathNode && born !== undefined && thisYear - born < 105 ? true : undefined,
      story: notes(n).flatMap((t) => t.split(/\n\s*\n/)), notes: [], sourceIds: cites(n),
    };
    for (const [tag, type, verb] of [['EMIG', 'migration', 'emigrates'], ['IMMI', 'migration', 'immigrates'], ['NATU', 'record', 'is naturalised'], ['RESI', 'home', 'is recorded here'], ['CENS', 'record', 'is counted in a census']] as const)
      all(n, tag).forEach((e, i) => { const v = vital(e); if (v?.date) events.push({ id: `${person.id}-${tag.toLowerCase()}-${i}`, type, date: v.date, title: `${fullName(person)} ${verb}`, text: notes(e)[0], personIds: [person.id], placeId: v.placeId, sourceIds: cites(e) }); });
    return person;
  });

  const families: Family[] = records('FAM').map((n) => ({
    id: ref(n.xref ?? '')!,
    partnerIds: [...all(n, 'HUSB'), ...all(n, 'WIFE')].flatMap((k) => ref(k.value) ?? []),
    childIds: all(n, 'CHIL').flatMap((k) => ref(k.value) ?? []),
    marriage: vital(get(n, 'MARR')),
  }));

  return { meta: { title, homePersonId: people[0].id, updated: new Date().toISOString().slice(0, 10) }, people, families, events, artifacts: [], places: [...places.values()], sources, chapters: [] };
}

/** Accepts a parsed JSON archive, filling in the optional lists. Throws a readable message if it can't be used. */
export function checkArchive(x: unknown): Archive {
  const a = x as Partial<Archive> | null;
  if (!a || !Array.isArray(a.people) || !a.people.length) throw new Error('This file has no “people” list.');
  if (!Array.isArray(a.families)) throw new Error('This file has no “families” list.');
  a.people.forEach((p, i) => { if (typeof p?.id !== 'string' || !/^[\w-]+$/.test(p.id)) throw new Error(`Person ${i + 1} needs an “id” made of letters, digits and hyphens.`); });
  const list = <T,>(v: T[] | undefined): T[] => (Array.isArray(v) ? v : []);
  const people = a.people.map((p) => ({ ...p, given: p.given ?? '', surname: p.surname ?? '', sex: p.sex ?? 'U' }));
  const home = a.meta?.homePersonId;
  return {
    meta: { ...a.meta, title: a.meta?.title ?? 'My family', homePersonId: home && people.some((p) => p.id === home) ? home : people[0].id },
    lineages: a.lineages, people,
    families: a.families.map((f, i) => ({ ...f, id: f.id ?? `family-${i}`, partnerIds: list(f.partnerIds), childIds: list(f.childIds) })),
    events: list(a.events).filter((e) => e.date).map((e) => ({ ...e, personIds: list(e.personIds) })),
    artifacts: list(a.artifacts).map((e) => ({ ...e, personIds: list(e.personIds) })),
    places: list(a.places), sources: list(a.sources), chapters: list(a.chapters),
  };
}
