import { beforeEach, describe, expect, test, vi } from 'vitest';
import { bundledDataset, readData } from '../test/helpers';
import { parseNameList, parseSentiment, parseTrends } from './dataset';

describe('parsing', () => {
  test('sentiment rows are grouped by person and sorted by year', () => {
    const csv = [
      'name,year,average_sentiment,most_extreme_sentiment,most_extreme_title,most_extreme_link',
      'Ann,2006,0.5,0.9,"Later, with a comma",https://example.com/b',
      'Ann,2004,-0.25,-0.8,"She said ""hi""",https://example.com/a',
      'Bob,2004,0,0.1,Other,https://example.com/c',
    ].join('\n');
    const people = parseSentiment(csv);
    expect(people.get('Ann')).toEqual([
      { year: 2004, average: -0.25, extreme: -0.8, title: 'She said "hi"', link: 'https://example.com/a' },
      { year: 2006, average: 0.5, extreme: 0.9, title: 'Later, with a comma', link: 'https://example.com/b' },
    ]);
    expect(people.get('Bob')).toHaveLength(1);
  });

  test('trends come from a JSON column', () => {
    const csv = 'name,trends_data\nAnn,"[{""x"": 2005, ""y"": 2.5}, {""x"": 2004, ""y"": 1}]"';
    expect(parseTrends(csv).get('Ann')).toEqual([
      { year: 2004, interest: 1 },
      { year: 2005, interest: 2.5 },
    ]);
  });

  test('name lists keep apostrophes', () => {
    expect(parseNameList(`['Kate Winslet', "Conan O'Brien"]`)).toEqual(['Kate Winslet', "Conan O'Brien"]);
    expect(parseNameList('[]')).toEqual([]);
  });

  test('a page of HTML in place of a CSV is an error, not an empty dataset', () => {
    expect(() => parseSentiment('<!doctype html><html></html>')).toThrow('sentiment.csv is missing columns');
  });
});

describe('bundled data', () => {
  const people = bundledDataset();

  test('has 50 people, 1,100 trend points and 1,036 sentiment points', () => {
    expect(people).toHaveLength(50);
    expect(people.flatMap(({ trends }) => trends)).toHaveLength(1100);
    expect(people.flatMap(({ sentiment }) => sentiment)).toHaveLength(1036);
  });

  test('51 yearly interest values are 0, across 12 people', () => {
    const zeros = people.flatMap(({ name, trends }) => trends.filter(({ interest }) => interest === 0).map(({ year }) => ({ name, year })));
    expect(zeros).toHaveLength(51);
    expect(new Set(zeros.map(({ name }) => name)).size).toBe(12);
    const shaq = zeros.filter(({ name }) => name === "Shaquille O'Neal").map(({ year }) => year);
    expect(shaq).toEqual([2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015]);
  });

  test('every person joins to 22 years of trends and 9 to 22 years of sentiment', () => {
    expect(new Set(people.map(({ name }) => name)).size).toBe(50);
    for (const { trends, sentiment } of people) {
      expect(trends).toHaveLength(22);
      expect(sentiment.length).toBeGreaterThanOrEqual(9);
      expect(new Set(sentiment.map(({ year }) => year)).size).toBe(sentiment.length);
    }
  });

  test('every value is in range', () => {
    for (const { trends, sentiment } of people) {
      for (const { year, interest } of trends) {
        expect(year >= 2004 && year <= 2025 && interest >= 0 && interest <= 100).toBe(true);
      }
      for (const { year, average, extreme, title, link } of sentiment) {
        expect(year >= 2004 && year <= 2025 && Math.abs(average) <= 1 && Math.abs(extreme) <= 1).toBe(true);
        expect(title).not.toBe('');
        expect(link).toMatch(/^https?:\/\//);
      }
    }
  });
});

describe('loadDataset', () => {
  beforeEach(() => vi.resetModules());
  const serve = async (url: string) => new Response(readData(url.split('/').pop()!));

  test('callers at the same time share one load and all get full data', async () => {
    const fetchMock = vi.fn(serve);
    vi.stubGlobal('fetch', fetchMock);
    const { loadDataset } = await import('./dataset');
    const results = await Promise.all([loadDataset(), loadDataset(), loadDataset()]);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['/data/celebrities.csv', '/data/trends.csv', '/data/sentiment.csv']);
    for (const people of results) expect(people[36].sentiment).toHaveLength(22);
  });

  test('a failed load rejects, and the next call tries again', async () => {
    vi.stubGlobal('fetch', async () => new Response('', { status: 500 }));
    const { loadDataset } = await import('./dataset');
    await expect(loadDataset()).rejects.toThrow('returned 500');
    vi.stubGlobal('fetch', serve);
    await expect(loadDataset()).resolves.toHaveLength(50);
  });
});
