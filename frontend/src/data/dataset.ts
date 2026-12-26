import Papa from 'papaparse';
import type { Celebrity, SentimentPoint, TrendPoint } from '../types/Celebrity';

type Row = Record<string, string>;

const parseRows = (csv: string, file: string, columns: string[]): Row[] => {
  const { data, meta } = Papa.parse<Row>(csv, { header: true, skipEmptyLines: true });
  // Dev servers answer a missing file with index.html and a 200, so check the header, not just the status.
  const missing = columns.filter(column => !meta.fields?.includes(column));
  if (missing.length > 0) throw new Error(`${file} is missing columns: ${missing.join(', ')}`);
  return data;
};

const byYear = (a: { year: number }, b: { year: number }) => a.year - b.year;

export const parseTrends = (csv: string): Map<string, TrendPoint[]> =>
  new Map(
    parseRows(csv, 'trends.csv', ['name', 'trends_data']).map(row => {
      const points: { x: number; y: number }[] = JSON.parse(row.trends_data);
      return [row.name, points.map(({ x, y }) => ({ year: x, interest: y })).sort(byYear)];
    })
  );

export const parseSentiment = (csv: string): Map<string, SentimentPoint[]> => {
  const columns = ['name', 'year', 'average_sentiment', 'most_extreme_sentiment', 'most_extreme_title', 'most_extreme_link'];
  const people = new Map<string, SentimentPoint[]>();
  for (const row of parseRows(csv, 'sentiment.csv', columns)) {
    const points = people.get(row.name) ?? [];
    points.push({
      year: Number(row.year),
      average: Number(row.average_sentiment),
      extreme: Number(row.most_extreme_sentiment),
      title: row.most_extreme_title,
      link: row.most_extreme_link,
    });
    people.set(row.name, points);
  }
  people.forEach(points => points.sort(byYear));
  return people;
};

/** "Also Viewed" holds a Python-style list: ['Kate Winslet', 'Bar Refaeli']. */
export const parseNameList = (list: string): string[] =>
  Array.from(list.matchAll(/'([^']*)'|"([^"]*)"/g), match => match[1] ?? match[2]);

export const buildDataset = (celebritiesCsv: string, trendsCsv: string, sentimentCsv: string): Celebrity[] => {
  const trends = parseTrends(trendsCsv);
  const sentiment = parseSentiment(sentimentCsv);
  const columns = ['Name', 'Birthday', 'Occupation', 'Bio', 'Also Viewed'];
  return parseRows(celebritiesCsv, 'celebrities.csv', columns).map((row, id) => ({
    id,
    name: row.Name,
    birthday: row.Birthday,
    occupation: row.Occupation,
    bio: row.Bio,
    related: parseNameList(row['Also Viewed']),
    trends: trends.get(row.Name) ?? [],
    sentiment: sentiment.get(row.Name) ?? [],
  }));
};

const fetchCsv = async (file: string): Promise<string> => {
  const response = await fetch(`${import.meta.env.BASE_URL}data/${file}`);
  if (!response.ok) throw new Error(`${file} returned ${response.status}`);
  return response.text();
};

let pending: Promise<Celebrity[]> | null = null;

/** Every caller shares one load. A failed load is forgotten so the next call can retry. */
export const loadDataset = (): Promise<Celebrity[]> => {
  pending ??= Promise.all(['celebrities.csv', 'trends.csv', 'sentiment.csv'].map(fetchCsv))
    .then(([celebrities, trends, sentiment]) => buildDataset(celebrities, trends, sentiment))
    .catch(error => {
      pending = null;
      throw error;
    });
  return pending;
};
