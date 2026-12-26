import { expect, test } from 'vitest';
import { bundledDataset } from '../test/helpers';
import { getInitials } from './initials';
import { createSearch } from './search';

const people = bundledDataset();
const search = createSearch(people);
const names = (query: string) => search(query).map(({ name }) => name);

test.each([
  ['beyonce', 'Beyoncé'],
  ['Beyoncé', 'Beyoncé'],
  ['swift', 'Taylor Swift'],
  ['oprha', 'Oprah Winfrey'],
  ['TOM HANKS', 'Tom Hanks'],
])('"%s" finds %s first', (query, name) => {
  expect(names(query)[0]).toBe(name);
});

test('returns at most five matches, none for nonsense, and everyone for a blank query', () => {
  expect(names('a').length).toBeLessThanOrEqual(5);
  expect(names('zzqqxx')).toEqual([]);
  expect(search('  ')).toEqual(people);
});

test.each([
  ['Tom Hanks', 'TH'],
  ['Beyoncé', 'B'],
  ['Robert Downey Jr.', 'RD'],
  ['Queen Elizabeth II', 'QE'],
  ['Samuel L. Jackson', 'SJ'],
])('initials of %s are %s', (name, initials) => {
  expect(getInitials(name)).toBe(initials);
});
