import type { Celebrity, TrendPoint } from '../types/Celebrity';

/** The one address for a comparison, whichever order the people were picked in. */
export const comparePath = (one: number, other: number): string => `/compare/${Math.min(one, other)}/${Math.max(one, other)}`;

export type Comparison =
  /** An id in the address matches no one. */
  | { status: 'unknown' }
  /** Nobody or only one person is picked so far. */
  | { status: 'picking'; first?: Celebrity; path: string }
  | { status: 'ready'; pair: [Celebrity, Celebrity]; path: string };

/** Works out what /compare/:first/:second shows. `path` is the address it should have. */
export const resolveComparison = (celebrities: Celebrity[], ...ids: (string | undefined)[]): Comparison => {
  const given = ids.filter(id => id !== undefined);
  const people = given.flatMap(id => celebrities.find(person => String(person.id) === id) ?? []);
  if (people.length < given.length) return { status: 'unknown' };

  const [first, second] = people;
  if (!first) return { status: 'picking', path: '/compare' };
  if (!second || second === first) return { status: 'picking', first, path: `/compare/${first.id}` };
  return { status: 'ready', pair: first.id < second.id ? [first, second] : [second, first], path: comparePath(first.id, second.id) };
};

/**
 * Interest as a percentage of the person's own highest year. Google Trends scales each person separately, so this is
 * the only form in which two people can share an axis: it compares when interest rose, not how large it was.
 */
export const shareOfPeak = (trends: TrendPoint[]): Map<number, number> => {
  const peak = Math.max(...trends.map(point => point.interest));
  return new Map(trends.map(({ year, interest }) => [year, peak > 0 ? (interest / peak) * 100 : 0]));
};
