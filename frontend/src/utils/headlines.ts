import type { SentimentPoint } from '../types/Celebrity';

/** Headlines that use the right name for the wrong person, by link. */
const WRONG_PERSON: Record<string, string> = {
  'https://www.cbsnews.com/newyork/news/defendant-dwayne-johnson-gets-54-years-for-stomping-man-to-death-in-newark/':
    'about a different Dwayne Johnson',
};

/** A warning to show beside a headline known to be about someone else with the same name. */
export const wrongPersonNote = (point: SentimentPoint): string | undefined => WRONG_PERSON[point.link];

/** True when the title has the person's last name as a whole word and is not known to be about someone else. */
export const namesPerson = (name: string, point: SentimentPoint): boolean => {
  const lastName = name.replace(/ (Jr\.|I+)$/, '').split(' ').pop()!;
  return new RegExp(`(?<!\\p{L})${lastName}(?!\\p{L})`, 'iu').test(point.title) && !wrongPersonNote(point);
};

/** The year in a link such as bbc.com/2018/04/12/story, if it has one. */
export const linkYear = (link: string): number | undefined => {
  const match = link.match(/\/((?:19|20)\d\d)\//);
  return match ? Number(match[1]) : undefined;
};

/**
 * The headline for a person's share card: the one from their most positive year that names them. The year is the one
 * searched for, so the label says when the link itself shows another year.
 */
export const selectCardHeadline = (name: string, points: SentimentPoint[]): { label: string; title: string } | undefined => {
  const [best] = points.filter(point => namesPerson(name, point)).sort((a, b) => b.average - a.average);
  if (!best) return undefined;
  const dated = linkYear(best.link);
  return {
    label: `Headline found for ${best.year}${dated && dated !== best.year ? `, link dated ${dated}` : ''}`,
    title: best.title,
  };
};
