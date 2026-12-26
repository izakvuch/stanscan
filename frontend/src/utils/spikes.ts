import type { SentimentPoint } from '../types/Celebrity';
import { toDisplayScale } from './format';
import { linkYear, namesPerson, wrongPersonNote } from './headlines';

export const MAX_SPIKES = 3;
/** Smallest change worth a label, on the -10 to 10 scale the chart shows. */
export const MIN_CHANGE = 5;

export interface Spike {
  /** The year the sentiment moved to. Its strongest headline is the one shown. */
  point: SentimentPoint;
  /** Change from the year before, on the -10 to 10 scale. */
  change: number;
  /** Things a reader should know before trusting it, such as "based on 1 headline". */
  cautions: string[];
}

/** A year's average equals its strongest score exactly when it has one headline. This holds for all 94 such years. */
const hasOneHeadline = (point: SentimentPoint) => point.average === point.extreme;

/**
 * The biggest year-to-year swings that a headline can stand for, in year order. The strongest headline must name the
 * person and point the same way as the swing. A swing across a gap in the data does not count, as the chart draws no
 * line there. Nor does a swing from a year whose headline is about someone else. `points` must be sorted by year.
 */
export const selectSpikes = (name: string, points: SentimentPoint[]): Spike[] =>
  points
    .slice(1)
    .map((point, index) => ({ point, before: points[index], change: toDisplayScale(point.average - points[index].average) }))
    .filter(
      ({ point, before, change }) =>
        point.year - before.year === 1 &&
        Math.abs(change) >= MIN_CHANGE &&
        Math.sign(change) === Math.sign(point.extreme) &&
        namesPerson(name, point) &&
        !wrongPersonNote(before)
    )
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, MAX_SPIKES)
    .sort((a, b) => a.point.year - b.point.year)
    .map(({ point, before, change }) => {
      const cautions: string[] = [];
      if (hasOneHeadline(point)) cautions.push('based on 1 headline');
      else if (hasOneHeadline(before)) cautions.push(`${before.year} is based on 1 headline`);
      const dated = linkYear(point.link);
      if (dated !== undefined && dated !== point.year) cautions.push(`link dated ${dated}`);
      return { point, change, cautions };
    });
