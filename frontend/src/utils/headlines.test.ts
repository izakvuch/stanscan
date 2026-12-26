import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { bundledDataset, point } from '../test/helpers';
import { linkYear, namesPerson, selectCardHeadline, wrongPersonNote } from './headlines';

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

describe('share card headline', () => {
  const people = bundledDataset();
  const cardFor = (name: string) => {
    const person = people.find(person => person.name === name)!;
    return selectCardHeadline(name, person.sentiment);
  };

  test('is from the most positive year whose headline names the person', () => {
    expect(cardFor('Tom Hanks')).toEqual({ label: 'Headline found for 2024', title: 'Governors Awards 2024 Red Carpet Photos With Tom Hanks ...' });
    const points = [
      { ...point(2010, 0.9), title: 'Someone else wins' },
      { ...point(2011, 0.5), title: 'Jane Doe wins' },
      { ...point(2012, -0.5), title: 'Jane Doe loses' },
    ];
    expect(selectCardHeadline('Jane Doe', points)?.title).toBe('Jane Doe wins');
  });

  test('says when the link shows another year', () => {
    expect(cardFor('Bill Cosby')?.label).toBe('Headline found for 2009, link dated 2018');
    expect(people.filter(({ name }) => cardFor(name)?.label.includes('link dated'))).toHaveLength(7);

    // The README says how many have no year in their link, and so can't be checked.
    const undated = people.filter(({ name, sentiment }) => {
      const { title } = cardFor(name)!;
      return !linkYear(sentiment.find(point => point.title === title)!.link);
    });
    expect(undated).toHaveLength(34);
  });

  test('exists for all 50 people and never uses the headline about a different Dwayne Johnson', () => {
    for (const { name } of people) {
      expect(cardFor(name), name).toBeDefined();
      expect(cardFor(name)!.title).not.toContain('Defendant Dwayne Johnson');
    }
    const dwayne = people.find(({ name }) => name === 'Dwayne Johnson')!;
    expect(selectCardHeadline('Dwayne Johnson', dwayne.sentiment.filter(({ year }) => year === 2013))).toBeUndefined();
  });

  test('is missing when no headline names the person', () => {
    expect(selectCardHeadline('Jane Doe', [point(2010, 0.9)])).toBeUndefined();
    expect(selectCardHeadline('Jane Doe', [])).toBeUndefined();
  });
});
