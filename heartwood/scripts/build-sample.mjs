/**
 * Builds src/data/family.json from scripts/curated.mjs.
 * Deterministic: the same seed always produces the same family.
 *
 * Curated people keep every hand-written field. Everyone else is generated from
 * period- and region-appropriate names, places and occupations, and is given a
 * short record-style biography made only of facts present in the data.
 */
import { writeFileSync } from 'node:fs';
import * as C from './curated.mjs';

let seed = 1645;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (a) => a[Math.floor(rnd() * a.length)];
const year = (d) => (d ? Number(String(d).slice(0, 4)) : null);
const pad = (n) => String(n).padStart(2, '0');
const fullDate = (y) => `${y}-${pad(int(1, 12))}-${pad(int(1, 28))}`;

/* ---------- ahnentafel helpers ---------- */
const genOf = (n) => Math.floor(Math.log2(n));
const lineOf = (n) => ({ 4: 'halvorsen', 5: 'sinclair', 6: 'avila', 7: 'valcourt' })[n >> (genOf(n) - 2)];
const groupOf = (n) => { while (n % 2 === 0) n /= 2; return n; }; // everyone on one father-to-father line
/** 50's parents are 48's parents: the one place the pedigree folds back on itself. */
const canon = (n) => {
  const g = genOf(n);
  if (g < 6) return n;
  const head = n >> (g - 6);
  const to = { 100: 96, 101: 97 }[head];
  return to ? (to << (g - 6)) + (n - (head << (g - 6))) : n;
};

/* ---------- regional vocabulary ---------- */
const V = {
  halvorsen: {
    m: ['Lars', 'Nils', 'Knut', 'Torbjørn', 'Sjur', 'Anders', 'Jon', 'Brynjulf', 'Hallvard', 'Mikkel', 'Per', 'Olav', 'Svein', 'Aamund'],
    f: ['Marta', 'Brita', 'Guro', 'Ingeborg', 'Kari', 'Torbjørg', 'Anna', 'Synnøve', 'Gjertrud', 'Marita', 'Sigrid', 'Ragnhild'],
    s: ['Hakestad', 'Lindebrekke', 'Osa', 'Lekve', 'Ringheim', 'Tveit', 'Hjeltnes', 'Skeie', 'Nesheim', 'Seim', 'Kvasshaug', 'Haugen'],
    places: ['ulvik', 'ulvik', 'ulvik', 'granvin', 'voss'], work: ['Farmer', 'Farmer', 'Cotter', 'Boatbuilder', 'Fiddler and farmer', 'Miller', 'Schoolmaster'], wife: ['Farmwife', 'Weaver', 'Dairymaid', 'Midwife'],
    colour: ['The farm lived on barley, goats and, from the 1790s, potatoes.', 'Cattle spent the summer at the mountain dairy, and so did the daughters.', 'Tax was paid in butter and hides, carried down to the fjord by hand.', 'The parish priest came by boat, four or five times a year when the ice allowed.'],
  },
  sinclair: {
    m: ['William', 'John', 'Alexander', 'George', 'Donald', 'Hugh', 'James', 'Angus', 'Robert', 'Murdo', 'Neil'],
    f: ['Janet', 'Christina', 'Margaret', 'Isabella', 'Barbara', 'Ann', 'Catherine', 'Elspeth', 'Jean', 'Marion', 'Helen'],
    s: ['Gunn', 'Sutherland', 'Bruce', 'Munro', 'Campbell', 'Morrison', 'Swanson', 'Mowat', 'Budge', 'Calder', 'Bain', 'Innes'],
    places: ['wick', 'wick', 'thurso', 'bettyhill'], work: ['Fisherman', 'Crofter', 'Flagstone cutter', 'Cooper', 'Shoemaker', 'Net maker', 'Farm servant'], wife: ['Herring gutter', 'Domestic servant', 'Knitter', 'Crofter’s wife'],
    colour: ['In the summer season the harbour filled with a thousand boats and the town with their crews.', 'The croft gave oats, kale and a cow. Money came from the sea or not at all.', 'Boats here were open and undecked until the storm of August 1848 changed the argument.', 'Caithness flagstone from quarries like these still paves streets on three continents.'],
  },
  avila: {
    m: ['Manuel', 'José', 'António', 'João', 'Francisco', 'Mateus', 'Domingos', 'Inácio', 'Tomé', 'Sebastião'],
    f: ['Maria', 'Rosa', 'Ana', 'Isabel', 'Francisca', 'Catarina', 'Teresa', 'Josefa', 'Mariana', 'Luzia'],
    s: ['Machado', 'Pereira', 'Garcia', 'da Rosa', 'Dutra', 'Goulart', 'Cardoso', 'Bettencourt', 'Serpa', 'Vieira', 'Brum', 'Furtado'],
    places: ['lajes', 'lajes', 'madalena', 'horta'], work: ['Farmer', 'Wine-grower', 'Fisherman', 'Stonemason', 'Whaleman', 'Cooper', 'Muleteer'], wife: ['Vineyard worker', 'Lacemaker', 'Weaver', 'Farmwife'],
    colour: ['Vines here grow in pockets of black lava, each walled against the salt wind.', 'The island’s wine once travelled as far as the Russian court.', 'Every house faced the sea, and every household had somebody on it.', 'After the vine blight of the 1850s, half the parish left within a generation.'],
  },
  valcourt: {
    m: ['Pierre', 'Jean', 'Joseph', 'Louis', 'François', 'Antoine', 'Charles', 'Michel', 'Germain', 'Basile', 'Augustin'],
    f: ['Marie', 'Marguerite', 'Geneviève', 'Angélique', 'Josephte', 'Catherine', 'Françoise', 'Louise', 'Charlotte', 'Théotiste', 'Madeleine'],
    s: ['Michaud', 'Lévesque', 'Dubé', 'Pelletier', 'Ouellet', 'Bérubé', 'Dionne', 'Lebel', 'Soucy', 'Paradis', 'Hudon', 'Miville'],
    places: ['kamouraska', 'riviereouelle', 'kamouraska', 'quebec'], work: ['Farmer', 'Farmer', 'Eel fisherman', 'Blacksmith', 'Carpenter', 'River pilot', 'Miller'], wife: ['Farmwife', 'Spinner', 'Weaver', 'Midwife'],
    colour: ['The farms are ribbons: narrow at the river, and an hour’s walk from end to end.', 'Eels were trapped at low tide in weirs of woven branches and sold by the barrel in Québec.', 'Winter shut the river from December to April, and visiting was done by sleigh.', 'Each parish priest sent a duplicate register to the court, which is why so much of this survives.'],
  },
};
const US = { halvorsen: 'duluth', sinclair: 'halifax', avila: 'newbedford', valcourt: 'lowell' };

/* ---------- 1. decide who is known ---------- */
const slots = new Map();
const curated = (n) => C.ancestors[n];
for (let n = 1; n < 8192; n++) {
  if (canon(n) !== n) continue;
  if (n > 1 && !slots.has(canon(n >> 1))) continue;
  const g = genOf(n);
  const known = curated(n) || (n > 1 && rnd() < [1, 1, 1, 1, 1, 1, 0.9, 0.68, 0.56, 0.5, 0, 0, 0][g]);
  if (known) slots.set(n, { n, g, line: g >= 2 ? lineOf(n) : undefined, sex: n % 2 ? 'F' : 'M', c: curated(n) ?? {} });
}

/* ---------- 2. names ---------- */
const groupNames = new Map();
for (const s of slots.values()) {
  if (s.g < 2) { s.given = s.c.given; continue; }
  const v = V[s.line];
  s.given = s.c.given ?? pick(s.sex === 'M' ? v.m : v.f);
}
for (const s of slots.values()) {
  if (s.c.surname) { s.surname = s.c.surname; if (s.n % 2) groupNames.set(groupOf(s.n), s.surname.split(' ').at(-1)); continue; }
  const v = V[s.line];
  const key = groupOf(s.n);
  const inherited = { 1: 'Espeland', 5: 'Sinclair', 11: 'Mackay', 3: 'Silveira de Ávila', 7: 'Valcourt', 25: 'Silveira de Ávila' }[key];
  if (!groupNames.has(key)) groupNames.set(key, pick(v.s));
  const family = inherited ?? groupNames.get(key);
  if (s.line === 'halvorsen') {
    const father = slots.get(canon(2 * s.n))?.given ?? pick(v.m);
    s.patronym = father + (father.endsWith('s') ? '' : 's') + (s.sex === 'M' ? 'en' : 'datter');
    s.surname = `${s.patronym} ${family}`;
  } else if (s.line === 'avila' && s.sex === 'F' && rnd() < 0.35) s.surname = pick(['da Conceição', 'de Jesus', 'do Rosário', 'da Trindade']) + ' ' + family;
  else s.surname = family;
}

/* ---------- 3. dates, places, occupations ---------- */
for (const s of slots.values()) {
  const child = s.n > 1 ? slots.get(canon(s.n >> 1)) : null;
  const other = slots.get(s.n ^ 1);
  s.birth = s.c.birth;
  if (!s.birth) {
    let y = year(child.birth) - (s.sex === 'M' ? int(25, 35) : int(21, 31));
    if (other?.c.birth && s.sex === 'F') y = Math.min(year(child.birth) - 19, Math.max(year(child.birth) - 40, year(other.c.birth) + int(1, 6)));
    s.birth = y > 1720 ? fullDate(y) : String(y);
    s.circa = y <= 1720;
  }
  s.birthPlace = s.c.birthPlace ?? pick(V[s.line].places);
  if (s.line === 'sinclair' && genOf(s.n) >= 6 && groupOf(s.n) === 11) s.birthPlace = 'strathnaver';
  if (s.c.death !== undefined) s.death = s.c.death;
  else { const y = Math.min(1995, Math.max(year(child.birth) + int(1, 6), year(s.birth) + int(47, 88))); s.death = year(s.birth) > 1720 ? fullDate(y) : String(y); }
  s.deathPlace = s.c.deathPlace ?? (s.death ? (year(s.death) > 1925 && s.g <= 4 ? US[s.line] : s.birthPlace) : null);
  s.occupation = s.c.occupation ?? pick(s.sex === 'M' ? V[s.line].work : V[s.line].wife);
}

/* ---------- 4. people, families, siblings ---------- */
const slug = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/g, 'o').replace(/å/g, 'a').replace(/æ/g, 'ae').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const used = new Set();
const uniq = (base) => { let id = base, i = 2; while (used.has(id)) id = `${base}-${i++}`; used.add(id); return id; };
C.relatives.forEach((r) => used.add(r.id));
for (const s of slots.values()) s.id = uniq(slug(`${s.given} ${s.surname} ${year(s.birth)}`));

const idOf = (ref) => (typeof ref === 'number' ? slots.get(canon(ref)).id : ref);
const markup = (t) => t.replace(/\[\[#(\d+)\|/g, (_, n) => `[[${idOf(Number(n))}|`);

const people = [];
const families = [];
const toPerson = (s) => ({
  id: s.id, given: s.given, surname: s.surname, ...(s.c?.native && { nativeName: s.c.native }), sex: s.sex,
  birth: { date: s.birth, placeId: s.birthPlace, ...(s.circa && { circa: true }) },
  ...(s.death && { death: { date: s.death, placeId: s.deathPlace, ...(s.circa && { circa: true }) } }),
  ...(s.c?.living && { living: true }), occupation: s.occupation,
  confidence: s.c?.confidence ?? (s.g >= 8 && !s.c.given ? 'probable' : 'documented'),
  story: s.c?.story?.map(markup) ?? null, notes: s.c?.notes ?? [], sourceIds: s.c?.sources ?? [],
});
for (const s of slots.values()) people.push(toPerson(s));

const siblingPlan = { 2: 0, 4: 0, 6: 0, 8: 3, 10: 2, 12: 2, 14: 2, 16: 4, 18: 2, 20: 2, 22: 2, 24: 5, 26: 1, 28: 8, 30: 2, 32: 2, 34: 2, 44: 3, 48: 2, 3584: 3 };
const order = { 8: 'before', 28: 'seventh' };
const sibs = [];
for (const [n, s] of slots) {
  if (n === 1 || n % 2) continue;
  const mother = slots.get(canon(n + 1));
  const kidSlots = [slots.get(canon(n / 2))];
  if (n === 96) kidSlots.push(slots.get(50));
  const kids = kidSlots.map((k) => ({ id: k.id, y: year(k.birth) }));
  const rel = C.relatives.filter((r) => r.parents === n);
  rel.forEach((r) => kids.push({ id: r.id, y: year(r.birth) }));
  const v = V[s.line ?? 'halvorsen'];
  const base = kids[0].y;
  const lo = Math.max(year(s.birth) + 21, mother ? year(mother.birth) + 18 : 0, C.marriages[n] ? year(C.marriages[n][0]) + 1 : 0);
  const hi = Math.min(mother ? year(mother.birth) + 43 : 9999, year(s.death ?? '9999'), mother ? year(mother.death ?? '9999') : 9999);
  const plan = siblingPlan[n] ?? (s.g <= 6 ? int(0, 2) : 0);
  const names = new Set([kidSlots[0].given, ...rel.map((r) => r.given)]);
  for (let i = 0; i < plan; i++) {
    let y = null;
    for (let t = 0; t < 60; t++) {
      const c = order[n] === 'before' ? int(lo, base - 1) : order[n] === 'seventh' ? (i < 6 ? base - 14 + i * 2 + int(0, 1) : base + (i - 5) * 2) : int(Math.max(lo, base - 12), Math.min(hi, base + 12));
      if (c >= lo && c <= hi && !kids.some((k) => Math.abs(k.y - c) < (order[n] ? 1 : 2))) { y = c; break; }
    }
    if (y === null) continue;
    const sex = rnd() < 0.5 ? 'M' : 'F';
    let given; let guard = 0;
    do given = pick(sex === 'M' ? v.m : v.f); while (names.has(given) && guard++ < 40);
    names.add(given);
    const childSurname = n === 24 ? s.surname : kidSlots[0].surname;
    const surname = s.line === 'halvorsen' && s.g >= 4
      ? childSurname.includes(' ') || n === 16
        ? `${s.given}${s.given.endsWith('s') ? '' : 's'}${sex === 'M' ? 'en' : 'datter'} ${(childSurname.includes(' ') ? childSurname : 'Espeland').split(' ').at(-1)}`
        : childSurname
      : childSurname.replace(/^(da Conceição|de Jesus|do Rosário|da Trindade) /, '');
    const birth = y > 1720 ? fullDate(y) : String(y);
    const young = rnd() < 0.14;
    const dy = Math.min(2006, young ? y + int(0, 9) : y + int(38, 90));
    const id = uniq(slug(`${given} ${surname} ${y}`));
    const place = kidSlots[0].birthPlace;
    const emigrated = !young && dy > 1920 && s.g <= 4;
    sibs.push({ id, given, surname, sex, birth: { date: birth, placeId: place }, death: { date: dy > 1720 ? fullDate(dy === y ? y + 1 : dy) : String(dy), placeId: n === 16 ? 'duluth' : emigrated && rnd() < 0.4 ? US[s.line] : place }, ...(!young && { occupation: pick(sex === 'M' ? v.work : v.wife) }), confidence: 'documented', story: null, notes: [], sourceIds: [], diedYoung: dy - y < 12 });
    kids.push({ id, y });
  }
  kids.sort((a, b) => a.y - b.y);
  const m = C.marriages[n];
  const my = Math.max(year(s.birth) + 19, kids[0].y - int(1, 2));
  families.push({ id: `fam-${n}`, partnerIds: [s.id, ...(mother ? [mother.id] : [])], childIds: kids.map((k) => k.id),
    ...((m || mother) && { marriage: { date: m?.[0] ?? (my > 1720 ? fullDate(my) : String(my)), placeId: m?.[1] ?? (mother?.birthPlace ?? s.birthPlace) } }) });
}
// mothers whose husband is unknown
for (const [n, s] of slots) if (n > 1 && n % 2 && !slots.has(canon(n - 1))) families.push({ id: `fam-${n}`, partnerIds: [s.id], childIds: [slots.get(canon(n >> 1)).id] });
for (const r of C.relatives) people.push({ ...toPerson({ ...r, id: r.id, c: r, birthPlace: r.birthPlace, deathPlace: r.deathPlace, g: 0 }) });
people.push(...sibs);

/* ---------- 5. record-style biographies ---------- */
const byId = new Map(people.map((x) => [x.id, x]));
const placeName = (id) => C.places.find((x) => x.id === id).name.split(',')[0];
const lineById = new Map([...slots.values()].map((s) => [s.id, s.line]));
const archiveOf = { halvorsen: 'src-ulvik' };
const listNames = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
const link = (x) => `[[${x.id}|${x.given} ${x.surname}]]`;
for (const x of people) {
  const born = families.find((f) => f.childIds.includes(x.id));
  const own = families.filter((f) => f.partnerIds.includes(x.id));
  const line = lineById.get(x.id) ?? lineById.get(born?.partnerIds[0]) ?? 'halvorsen';
  if (x.story) continue;
  const he = x.sex === 'M' ? 'He' : 'She';
  const by = year(x.birth.date);
  const parents = born?.partnerIds.map((i) => byId.get(i)) ?? [];
  const intro = `${x.given} was born ${x.birth.circa ? 'about' : 'in'} ${by} at ${placeName(x.birth.placeId)}` +
    (parents.length === 2 ? `, a child of ${link(parents[0])} and ${link(parents[1])}.` : parents.length === 1 ? `, a child of ${link(parents[0])}. The other parent has not been identified.` : '. No record of the parents has been found yet.');
  const paras = [];
  if (x.diedYoung) paras.push(`${intro} ${he} died in childhood, in ${year(x.death.date)}.`);
  else {
    const kids = own.flatMap((f) => f.childIds).map((i) => byId.get(i));
    const spouse = own.flatMap((f) => f.partnerIds).filter((i) => i !== x.id).map((i) => byId.get(i))[0];
    paras.push(`${intro}${x.occupation ? ` The records give ${x.sex === 'M' ? 'his' : 'her'} occupation as ${x.occupation.toLowerCase()}.` : ''} ${pick(V[line].colour)}`);
    const bits = [];
    if (spouse) bits.push(`${he} married ${link(spouse)}${own[0].marriage ? ` in ${year(own[0].marriage.date)}` : ''}.`);
    if (kids.length) bits.push(kids.length === 1 ? `One child is known, ${link(kids[0])}.` : `Their known children were ${listNames(kids.map((k) => k.given))}.`);
    if (x.death) bits.push(`${he} died ${x.death.circa ? 'about' : 'in'} ${year(x.death.date)}${x.death.placeId !== x.birth.placeId ? ` at ${placeName(x.death.placeId)}` : ''}, aged ${x.birth.circa ? 'about ' : ''}${year(x.death.date) - by - (String(x.death.date).slice(5) < String(x.birth.date).slice(5) ? 1 : 0)}.`);
    paras.push(bits.join(' '));
  }
  x.story = paras;
  x.brief = true;
  if (!x.sourceIds.length && archiveOf[line] && by >= 1815 && x.birth.placeId === 'ulvik') x.sourceIds = [archiveOf[line]];
}
for (const x of people) delete x.diedYoung;

/* ---------- 6. write ---------- */
const data = {
  meta: { title: 'The Halvorsen–Avila family', subtitle: 'Four families, five languages, and a line of paper running back to 1645', homePersonId: slots.get(1).id, sample: true, note: 'This family is fictional. The places, archives and wider historical events are real; every person, quotation and citation was invented for the demo.', updated: '2026-12-22' },
  lineages: C.lineages.map(({ head, ...l }) => ({ ...l, headPersonId: idOf(head) })),
  places: C.places,
  sources: C.sources,
  people,
  families,
  events: C.events.map(({ people: ps, ...e }) => ({ ...e, personIds: ps.map(idOf) })),
  artifacts: C.artifacts.map(({ people: ps, ...a }) => ({ ...a, image: `artifacts/${a.id}.jpg`, thumb: `artifacts/${a.id}.thumb.jpg`, personIds: ps.map(idOf) })),
  chapters: C.chapters.map((c) => ({ ...c, blocks: c.blocks.map((b) => (b.p ? { type: 'text', text: markup(b.p) } : b.figure ? { type: 'figure', artifactId: b.figure, caption: b.caption } : { type: 'quote', artifactId: b.quote, original: b.original, translation: b.translation })) })),
};
writeFileSync(new URL('../src/data/family.json', import.meta.url), JSON.stringify(data, null, 1));

/* ---------- 7. sanity checks ---------- */
const bad = [];
for (const f of families) for (const cid of f.childIds) for (const pid of f.partnerIds) {
  const a = year(byId.get(cid).birth.date) - year(byId.get(pid).birth.date);
  if (a < 17 || a > 55 || (byId.get(pid).sex === 'F' && a > 46)) bad.push(`${pid} aged ${a} at birth of ${cid}`);
  const d = year(byId.get(pid).death?.date ?? '9999');
  if (d < year(byId.get(cid).birth.date)) bad.push(`${pid} died before ${cid} was born`);
}
for (const f of families) if (f.marriage && year(f.marriage.date) > year(byId.get(f.childIds[0]).birth.date)) bad.push(`${f.id} married after first child`);
for (const x of people) if (x.death && x.death.date < x.birth.date) bad.push(`${x.id} dies before birth`);
const ref = JSON.stringify(data);
for (const [, id] of ref.matchAll(/\[\[([^|\]]+)\|/g)) if (!byId.has(id)) bad.push(`dangling link ${id}`);
for (const [, id] of ref.matchAll(/\{\{([^}]+)\}\}/g)) if (!C.sources.some((s) => s.id === id)) bad.push(`dangling source ${id}`);
console.log(`${people.length} people, ${families.length} families, ${slots.size} direct ancestors, ${(ref.length / 1024).toFixed(0)} KB`);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
