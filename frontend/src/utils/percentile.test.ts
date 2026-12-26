import { expect, test } from 'vitest';
import { bundledDataset, point } from '../test/helpers';
import { gradeBreakdown } from './grade';
import { describeStanding, percentileOf } from './percentile';

const people = bundledDataset();
const standing = (name: string) => describeStanding(people.find(person => person.name === name)!, people);

test('counts only strictly lower scores, so equal scores get equal percentiles', () => {
  const scores = [10, 20, 20, 30];
  expect(scores.map(score => percentileOf(score, scores))).toEqual([0, 25, 25, 75]);
});

test('reads as a share of the 50', () => {
  expect(standing('Taylor Swift')).toBe('Higher grade than 98% of the 50');
  expect(standing('Tom Hanks')).toBe('Higher grade than 66% of the 50');
  expect(standing('Jim Carrey')).toBe('Higher grade than 2% of the 50');
  expect(standing('Bill Cosby')).toBe('Lowest of the 50');
});

test('separates people who share a rounded score, in the same order as their letters', () => {
  // All three show 60 out of 100. Kamala Harris has a D−, the other two an F.
  expect(standing('Kamala Harris')).toBe('Higher grade than 26% of the 50');
  expect(standing('Justin Timberlake')).toBe('Higher grade than 24% of the 50');
  expect(standing('Elon Musk')).toBe('Higher grade than 22% of the 50');
});

test('no two of the 50 have the same exact score, so percentiles run from 0 to 98 in steps of 2', () => {
  const scores = people.map(({ sentiment }) => gradeBreakdown(sentiment)!.total);
  expect(new Set(scores).size).toBe(50);
  const percentiles = scores.map(score => Math.round(percentileOf(score, scores))).sort((a, b) => a - b);
  expect(percentiles).toEqual(Array.from({ length: 50 }, (_, rank) => rank * 2));
});

test('a person with no grade has no standing and is left out of the count', () => {
  const nobody = { ...people[0], sentiment: [] };
  const somebody = { ...people[1], sentiment: [point(2020, 1)] };
  const everyone = [nobody, somebody, ...people.slice(2)];
  expect(describeStanding(nobody, everyone)).toBeNull();
  expect(describeStanding(somebody, everyone)).toBe('Higher grade than 98% of the 49');
});
