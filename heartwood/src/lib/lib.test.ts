import { describe, expect, it } from 'vitest';
import sample from '../data/family.json';
import type { Archive } from './types';
import { buildKin, pathsToRoot, relationship } from './kin';
import { buildTree } from './layout';
import { checkArchive, gedcomToArchive, parseDate } from './gedcom';

const data = sample as unknown as Archive;
const kin = buildKin(data);
const home = data.meta.homePersonId;
const id = (given: string, year: string) => data.people.find((p) => p.given === given && p.birth?.date?.startsWith(year))!.id;

describe('relationships', () => {
  it.each([
    ['Erik', '1958', 'Father'], ['Arne', '1927', 'Grandfather'], ['Nils', '1898', 'Great-grandfather'],
    ['Halvor', '1868', '2nd great-grandfather'], ['Halvor', '1603', '10th great-grandfather'], ['Jeanne', '1650', '9th great-grandmother'],
    ['Thomas', '1994', 'Brother'], ['Ingrid', '1955', 'Aunt'], ['Leif', '1922', 'Great-uncle'],
  ])('%s (%s) is %s', (given, year, rel) => expect(relationship(kin, home, id(given, year))).toBe(rel));

  it('works from any root, downwards and sideways', () => {
    expect(relationship(kin, id('Nils', '1898'), home)).toBe('Great-granddaughter');
    expect(relationship(kin, id('António', '1865'), id('Maria', '1869'))).toBe('1st cousin');
    expect(relationship(kin, id('Arne', '1927'), id('Margaret', '1931'))).toBe('Wife');
    expect(relationship(kin, id('Leif', '1922'), id('Ingrid', '1955'))).toBe('Niece');
  });
  it('finds both paths where cousins married', () => {
    const p = pathsToRoot(kin, home, id('Mateus', '1804'));
    expect(p).toHaveLength(2);
    expect(p.every((x) => x[0] === home && x.length === 7)).toBe(true);
  });
  it('goes through a shared ancestor for non-ancestors', () => {
    const p = pathsToRoot(kin, home, id('Leif', '1922'));
    expect(p[0].map((x) => kin.people.get(x)!.given)).toEqual(['Clara', 'Erik', 'Arne', 'Nils', 'Leif']);
  });
});

describe('layout', () => {
  it('nests every slice inside its child and never overlaps', () => {
    const { nodes, depth } = buildTree(kin, home, 20);
    expect(depth).toBe(12);
    const at = new Map(nodes.map((n) => [n.key, n]));
    expect(at.size).toBe(nodes.length);
    for (const n of nodes) if (n.gen) { const c = at.get(n.key.slice(0, -1))!; expect(n.t0).toBeGreaterThanOrEqual(c.t0 - 1e-9); expect(n.t1).toBeLessThanOrEqual(c.t1 + 1e-9); }
    for (let g = 0; g <= depth; g++) { const ring = nodes.filter((n) => n.gen === g); ring.slice(1).forEach((n, i) => expect(n.t0).toBeGreaterThanOrEqual(ring[i].t1 - 1e-9)); }
  });
});

describe('import', () => {
  it('reads dates', () => {
    expect(parseDate('12 APR 1912')).toEqual({ date: '1912-04-12' });
    expect(parseDate('ABT 1674')).toEqual({ date: '1674', circa: true });
    expect(parseDate('BET JAN 1700 AND DEC 1710')).toEqual({ date: '1700-01', circa: true });
    expect(parseDate('unknown')).toEqual({});
  });
  it('reads a GEDCOM file', () => {
    const a = gedcomToArchive(['0 HEAD', '0 @I1@ INDI', '1 NAME Ada /Berg/', '1 SEX F', '1 BIRT', '2 DATE 3 MAY 1990', '2 PLAC Bergen, Norway', '3 MAP', '4 LATI N60.39', '4 LONG E5.32', '1 NOTE First line', '2 CONT second line', '2 SOUR @S1@',
      '0 @I2@ INDI', '1 NAME Bo /Berg/', '1 SEX M', '1 DEAT Y', '0 @F1@ FAM', '1 HUSB @I2@', '1 CHIL @I1@', '1 MARR', '2 DATE 1985', '0 @S1@ SOUR', '1 TITL Register', '0 TRLR'].join('\r\n'));
    expect(a.people[0]).toMatchObject({ given: 'Ada', surname: 'Berg', living: true, story: ['First line\nsecond line'], sourceIds: ['sour-i1'.replace('i1', 's1')] });
    expect(a.places[0]).toMatchObject({ name: 'Bergen, Norway', lat: 60.39, lng: 5.32 });
    expect(relationship(buildKin(a), a.people[0].id, a.people[1].id)).toBe('Father');
  });
  it('rejects files it cannot use', () => {
    expect(() => gedcomToArchive('hello')).toThrow(/No people/);
    expect(() => checkArchive({ people: [] })).toThrow(/people/);
  });
  it('survives a person recorded as their own ancestor', () => {
    const k = buildKin(checkArchive({ people: [{ id: 'a' }, { id: 'b' }], families: [{ partnerIds: ['b'], childIds: ['a'] }, { partnerIds: ['a'], childIds: ['b'] }] }));
    expect(buildTree(k, 'a', 12).nodes.length).toBeLessThan(5);
  });
});
