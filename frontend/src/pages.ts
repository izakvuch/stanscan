import type { Celebrity } from './types/Celebrity';
import { comparePath } from './utils/comparison';
import { computeGrade } from './utils/grade';
import { selectCardHeadline } from './utils/headlines';
import { describeStanding } from './utils/percentile';

/** Where the site is published. Link previews need full addresses, so this can't be worked out from the page. */
export const SITE_URL = 'https://stanscan.vercel.app';

const SITE_NAME = 'StanScan.ai';
const COVERAGE = 'news-headline tone and Google Trends interest, 2004 to April 2025';

/** What a page is called and how it looks when its link is shared. */
export interface Page {
  path: string;
  /** Browser tab title. */
  title: string;
  /** Title, text and image of the link preview. */
  shareTitle: string;
  description: string;
  card: string;
  cardAlt: string;
}

export const tabTitle = (name?: string) => (name ? `${name} | ${SITE_NAME}` : SITE_NAME);

const gradeText = ({ sentiment }: Celebrity) => {
  const grade = computeGrade(sentiment);
  return grade ? `${grade.letter} (${grade.score} out of 100)` : 'no headlines to grade';
};

export const homePage: Page = {
  path: '/',
  title: tabTitle(),
  shareTitle: 'StanScan.ai: headline grades for 50 public figures',
  description: `Look up or compare 50 public figures by yearly ${COVERAGE}.`,
  card: '/images/cards/home.png',
  cardAlt: 'StanScan.ai, headline sentiment and search interest for 50 public figures, with its dinosaur mascot.',
};

export const pickerPage: Page = {
  ...homePage,
  path: '/compare',
  title: tabTitle('Compare two people'),
  shareTitle: 'Compare two public figures on StanScan.ai',
  description: `Pick two of 50 public figures to compare yearly ${COVERAGE}.`,
};

/** The app shows this for an address that matches nothing. Such links get the home page's preview. */
export const notFoundPage: Page = { ...homePage, title: tabTitle('Not found') };

export const profilePage = (person: Celebrity, everyone: Celebrity[]): Page => {
  const standing = describeStanding(person, everyone);
  const headline = selectCardHeadline(person.name, person.sentiment);
  return {
    path: `/analysis/${person.id}`,
    title: tabTitle(person.name),
    shareTitle: `${person.name}: headline sentiment grade ${computeGrade(person.sentiment)?.letter ?? 'not available'}`,
    description: `${person.name}: ${gradeText(person)}.${standing ? ` ${standing}.` : ''} Yearly ${COVERAGE}.`,
    card: `/images/cards/${person.id}.png`,
    cardAlt:
      `${person.name}, ${gradeText(person)}, with a chart of headline sentiment by year.` +
      (headline ? ` ${headline.label}: ${headline.title}` : ''),
  };
};

export const comparisonPage = ([first, second]: [Celebrity, Celebrity]): Page => ({
  path: comparePath(first.id, second.id),
  title: tabTitle(`${first.name} vs ${second.name}`),
  shareTitle: `${first.name} vs ${second.name}: headline sentiment grades`,
  description: `${first.name}: ${gradeText(first)}. ${second.name}: ${gradeText(second)}. Compare their yearly ${COVERAGE}.`,
  card: `/images/cards/${first.id}-${second.id}.png`,
  cardAlt: `${first.name}, ${gradeText(first)}, and ${second.name}, ${gradeText(second)}, with both people’s headline sentiment by year on one chart.`,
});
