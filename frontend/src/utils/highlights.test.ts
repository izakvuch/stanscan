import { expect, test } from 'vitest';
import { bundledDataset, point } from '../test/helpers';
import { selectHighlights } from './highlights';

const summary = (points: Parameters<typeof selectHighlights>[0]) =>
  selectHighlights(points).map(({ labels, point: { year } }) => [year, ...labels]);

test('picks the highest, lowest and most recent years', () => {
  expect(summary([point(2004, 0.1), point(2005, 0.9), point(2006, -0.7), point(2007, 0.2)])).toEqual([
    [2005, 'Highest year'],
    [2006, 'Lowest year'],
    [2007, 'Most recent'],
  ]);
});

test('lists a year once when it fits two labels', () => {
  expect(summary([point(2004, 0.1), point(2005, -0.4), point(2006, 0.8)])).toEqual([
    [2006, 'Highest year', 'Most recent'],
    [2005, 'Lowest year'],
  ]);
});

test('handles one point and no points', () => {
  expect(summary([point(2010, 0.5)])).toEqual([[2010, 'Highest year', 'Lowest year', 'Most recent']]);
  expect(summary([])).toEqual([]);
});

test('ranks by the yearly average, not by the strongest headline', () => {
  expect(summary([point(2004, 0.5, -0.99), point(2005, 0.1, 0.99), point(2006, 0.2, 0.5)])[0]).toEqual([2004, 'Highest year']);
});

test('the highest year is never below the lowest for any bundled person', () => {
  for (const { sentiment } of bundledDataset()) {
    const averages = sentiment.map(({ average }) => average);
    const [highest] = selectHighlights(sentiment);
    expect(highest.point.average).toBe(Math.max(...averages));
  }
});
