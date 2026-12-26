import { describe, expect, test } from 'vitest';
import { bundledDataset, point } from '../test/helpers';
import { ADJUSTMENT, computeGrade, gradeBreakdown, gradeComponents, WEIGHTS } from './grade';

const people = bundledDataset();

describe('gradeBreakdown', () => {
  test.each(people.map(({ name, sentiment }) => [name, sentiment] as const))('%s: the parts are the grade', (_name, sentiment) => {
    const { parts, total, letter } = gradeBreakdown(sentiment)!;

    // The scoring line as it was before the breakdown existed. toBe, so not even rounding may differ.
    const values = gradeComponents(sentiment);
    const original =
      values.recent * WEIGHTS.recent +
      values.overall * WEIGHTS.overall +
      values.trend * WEIGHTS.trend +
      values.volatility * WEIGHTS.volatility +
      values.extremeness * WEIGHTS.extremeness;
    expect(total).toBe(original + ADJUSTMENT);
    expect(parts.reduce((sum, { points }) => sum + points, 0) + ADJUSTMENT).toBe(total);
    expect({ letter, score: Math.round(total) }).toEqual(computeGrade(sentiment));

    expect(parts.map(({ part, max }) => [part, max])).toEqual([
      ['recent', 40], ['overall', 25], ['trend', 15], ['volatility', 10], ['extremeness', 10],
    ]);
    for (const { points, max } of parts) expect(points >= 0 && points <= max).toBe(true);
  });

  test('caps the total at 100', () => {
    expect(gradeBreakdown([point(2020, 1)])!.total).toBe(100);
  });

  test('is null when there is nothing to grade', () => {
    expect(gradeBreakdown([])).toBeNull();
  });
});
