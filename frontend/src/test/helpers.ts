import { readFileSync } from 'node:fs';
import { buildDataset } from '../data/dataset';
import type { SentimentPoint } from '../types/Celebrity';

export const readData = (file: string) => readFileSync(`public/data/${file}`, 'utf8');

/** The real bundled data. */
export const bundledDataset = () => buildDataset(readData('celebrities.csv'), readData('trends.csv'), readData('sentiment.csv'));

export const point = (year: number, average: number, extreme = average): SentimentPoint => ({
  year,
  average,
  extreme,
  title: `Headline ${year}`,
  link: `https://example.com/${year}`,
});

/** Serves the bundled CSVs, with optional replacements by file name. */
export const serveData = (replacements: Record<string, string> = {}) =>
  async (url: string) => {
    const file = url.split('/').pop()!;
    return new Response(replacements[file] ?? readData(file));
  };

/** A bundled CSV without the rows of the people named. */
export const withoutPerson = (file: string, ...names: string[]) =>
  readData(file)
    .split('\n')
    .filter(row => !names.some(name => row.startsWith(`${name},`) || row.startsWith(`"${name}",`)))
    .join('\n');
