import { describe, expect, test } from 'vitest';
import { bundledDataset } from '../test/helpers';
import { comparePath, resolveComparison, shareOfPeak } from './comparison';

const people = bundledDataset();
const idsIn = (path: string) => path.split('/').slice(2);

describe('comparison address', () => {
  test('every pair has one address, and it opens that pair', () => {
    const paths = new Set<string>();
    for (const one of people) {
      for (const other of people.filter(({ id }) => id > one.id)) {
        const path = comparePath(one.id, other.id);
        expect(comparePath(other.id, one.id)).toBe(path);
        expect(resolveComparison(people, ...idsIn(path))).toEqual({ status: 'ready', pair: [one, other], path });
        paths.add(path);
      }
    }
    expect(paths.size).toBe(1225);
  });

  test('puts the lower id first by number, not by text', () => {
    expect(comparePath(10, 9)).toBe('/compare/9/10');
  });

  test('a reversed address gives the same pair and the right address', () => {
    expect(resolveComparison(people, '41', '36')).toEqual(resolveComparison(people, '36', '41'));
    expect(resolveComparison(people, '41', '36')).toMatchObject({ status: 'ready', path: '/compare/36/41' });
  });

  test('nobody, one person, or the same person twice still needs picking', () => {
    expect(resolveComparison(people, undefined, undefined)).toEqual({ status: 'picking', path: '/compare' });
    expect(resolveComparison(people, '0', undefined)).toMatchObject({ first: { id: 0 }, path: '/compare/0' });
    expect(resolveComparison(people, '36', '36')).toMatchObject({ status: 'picking', first: { id: 36 }, path: '/compare/36' });
  });

  test.each([
    ['999', undefined],
    ['36', '999'],
    ['999', '36'],
    ['abc', '36'],
    ['36', '41abc'],
    ['36', '-1'],
    ['036', '41'],
  ])('%s and %s match no comparison', (first, second) => {
    expect(resolveComparison(people, first, second)).toEqual({ status: 'unknown' });
  });
});

describe('share of peak', () => {
  test('is a percentage of the highest year', () => {
    const shares = shareOfPeak([
      { year: 2004, interest: 5 },
      { year: 2005, interest: 20 },
      { year: 2007, interest: 0 },
    ]);
    expect([...shares]).toEqual([
      [2004, 25],
      [2005, 100],
      [2007, 0],
    ]);
  });

  test('handles no years and no interest', () => {
    expect(shareOfPeak([]).size).toBe(0);
    expect(shareOfPeak([{ year: 2004, interest: 0 }]).get(2004)).toBe(0);
  });

  test('peaks at exactly 100 for all 50 people, whatever their own scale', () => {
    for (const { trends } of people) expect(Math.max(...shareOfPeak(trends).values())).toBe(100);
  });
});
