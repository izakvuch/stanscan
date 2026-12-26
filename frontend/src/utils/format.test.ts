import { expect, test } from 'vitest';
import { formatBirthday, formatOccupation, formatSentiment } from './format';

test.each([
  [0.342, '+3.4 (positive)'],
  [0.7, '+7.0 (very positive)'],
  [0.3, '+3.0 (positive)'],
  [-0.3, '−3.0 (neutral)'],
  [-0.31, '−3.1 (negative)'],
  [-0.99, '−9.9 (very negative)'],
])('%s reads as %s', (average, text) => {
  expect(formatSentiment(average)).toBe(text);
});

test('birthdays and occupations are tidied', () => {
  expect(formatBirthday('July 03, 1962')).toBe('July 3, 1962');
  expect(formatBirthday('July 30, 1947')).toBe('July 30, 1947');
  expect(formatOccupation('film_producer')).toBe('Film producer');
});
