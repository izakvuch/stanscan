import type { Celebrity } from '../types/Celebrity';
import { gradeBreakdown } from './grade';

/** Share of `scores` that are strictly lower than `score`, 0-100. Equal scores get equal percentiles. */
export const percentileOf = (score: number, scores: number[]): number =>
  (scores.filter(other => other < score).length / scores.length) * 100;

/**
 * "Higher grade than 66% of the 50". Compares exact scores, as the letter does, because many people share a rounded one.
 * Returns null for someone with no grade.
 */
export const describeStanding = (person: Celebrity, everyone: Celebrity[]): string | null => {
  const own = gradeBreakdown(person.sentiment);
  if (!own) return null;
  const scores = everyone.flatMap(({ sentiment }) => gradeBreakdown(sentiment)?.total ?? []);
  const percentile = percentileOf(own.total, scores);
  return percentile === 0 ? `Lowest of the ${scores.length}` : `Higher grade than ${Math.round(percentile)}% of the ${scores.length}`;
};
