import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { ReactElement } from 'react';
import { buildDataset } from '../src/data/dataset';
import { comparisonPage, homePage, pickerPage, profilePage, type Page } from '../src/pages';
import { CARD, comparisonCard, homeCard, profileCard } from './cards';
import { encodePng } from './png';

const FONT_WEIGHTS = [400, 600] as const;

/** Every page with a link preview, and every card, keyed by its address. `root` is the frontend folder. */
export const describeSite = (root: string) => {
  const readPublic = (file: string) => readFileSync(resolve(root, 'public', file));
  const logo = `data:image/png;base64,${readPublic('images/dino.png').toString('base64')}`;
  const people = buildDataset(
    ...(['celebrities', 'trends', 'sentiment'].map(file => readPublic(`data/${file}.csv`).toString('utf8')) as [string, string, string])
  );

  const pages: Page[] = [homePage, pickerPage];
  const cards = new Map<string, () => ReactElement>([[homePage.card, () => homeCard(logo)]]);
  for (const person of people) {
    const page = profilePage(person, people);
    pages.push(page);
    cards.set(page.card, () => profileCard(person, people, logo));
  }
  for (const first of people) {
    for (const second of people.slice(first.id + 1)) {
      const page = comparisonPage([first, second]);
      pages.push(page);
      cards.set(page.card, () => comparisonCard([first, second], logo));
    }
  }
  return { people, pages, cards };
};

/** Loads the drawing tools, which only the build and the card tests need, and returns a function that draws a card. */
export const createCardRenderer = async (root: string) => {
  const [{ default: satori }, { renderAsync }] = await Promise.all([import('satori'), import('@resvg/resvg-js')]);
  const fonts = FONT_WEIGHTS.map(weight => ({
    name: 'Poppins',
    weight,
    data: readFileSync(resolve(root, `node_modules/@fontsource/poppins/files/poppins-latin-${weight}-normal.woff2`)),
  }));
  return async (card: ReactElement): Promise<Buffer> => {
    const svg = await satori(card, { ...CARD, fonts });
    // The text is already drawn as shapes, so no fonts need loading here.
    const image = await renderAsync(svg, { font: { loadSystemFonts: false } });
    return encodePng(image.width, image.height, image.pixels);
  };
};
