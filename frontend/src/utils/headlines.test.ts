import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { bundledDataset, point } from '../test/helpers';
import { linkYear, namesPerson, wrongPersonNote } from './headlines';

const titled = (title: string) => ({ ...point(2020, 0.5), title });

test.each([
  ['Tom Hanks', 'Tom Hanks jury duty ends', true],
  ['Tom Hanks', 'Tom Cruise honoured by the Navy', false],
  ['Robert Downey Jr.', "Robert Downey Jr wins best supporting actor", true],
  ['Queen Elizabeth II', 'Queen Elizabeth II has died', true],
  ['Barack Obama', "Obama's tan suit debuted five years ago", true],
  ['Kanye West', 'Western films are back', false],
  ['Beyoncé', 'New BEYONCÉ album', true],
])('%s is named in "%s": %s', (name, title, expected) => {
  expect(namesPerson(name, titled(title))).toBe(expected);
});

test('the headline about a different Dwayne Johnson is flagged, and no other headline is', () => {
  const flagged = bundledDataset().flatMap(({ name, sentiment }) =>
    sentiment.filter(wrongPersonNote).map(row => ({ name, row, note: wrongPersonNote(row) }))
  );
  expect(flagged.map(({ name, row, note }) => [name, row.year, note])).toEqual([
    ['Dwayne Johnson', 2013, 'about a different Dwayne Johnson'],
  ]);
  expect(namesPerson('Dwayne Johnson', flagged[0].row)).toBe(false);
});

test('reads the year from a link, matching the counts in the README', () => {
  expect(linkYear('https://www.cnn.com/2018/04/12/story')).toBe(2018);
  expect(linkYear('https://example.com/venice-2007-8701544')).toBeUndefined();

  const results: Record<string, Record<string, { link: string }[]>> = JSON.parse(
    readFileSync('../search/celebrity_timeline_db.json', 'utf8')
  );
  const years = Object.values(results)
    .flatMap(person => Object.entries(person))
    .flatMap(([year, found]) => found.map(({ link }) => ({ filed: Number(year), dated: linkYear(link) })))
    .filter(({ dated }) => dated !== undefined);
  expect(years).toHaveLength(1018);
  expect(years.filter(({ filed, dated }) => filed === dated)).toHaveLength(741);
});
