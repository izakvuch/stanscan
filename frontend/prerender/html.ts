import { SITE_URL, type Page } from '../src/pages';
import { CARD } from './cards';

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, character => ENTITIES[character]);

/** Swaps the one place `pattern` matches. Fails the build otherwise, so a changed template can't ship blank previews. */
const replaceOne = (html: string, pattern: RegExp, replacement: string) => {
  if (html.match(new RegExp(pattern, 'g'))?.length !== 1) throw new Error(`Expected exactly one ${pattern} in index.html`);
  // A function, so "$" in a headline is not read as a pattern.
  return html.replace(pattern, () => replacement);
};

/** The built index.html with one page's title, description and link preview in its head. */
export const renderPage = (template: string, page: Page): string => {
  const url = SITE_URL + page.path;
  const image = SITE_URL + page.card;
  const tags = [
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', 'StanScan.ai'],
    ['property', 'og:url', url],
    ['property', 'og:title', page.shareTitle],
    ['property', 'og:description', page.description],
    ['property', 'og:image', image],
    ['property', 'og:image:type', 'image/png'],
    ['property', 'og:image:width', String(CARD.width)],
    ['property', 'og:image:height', String(CARD.height)],
    ['property', 'og:image:alt', page.cardAlt],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', page.shareTitle],
    ['name', 'twitter:description', page.description],
    ['name', 'twitter:image', image],
    ['name', 'twitter:image:alt', page.cardAlt],
  ].map(([attribute, key, content]) => `<meta ${attribute}="${key}" content="${escapeHtml(content)}" />`);

  const head = [`<title>${escapeHtml(page.title)}</title>`, `<link rel="canonical" href="${escapeHtml(url)}" />`, ...tags].join('\n    ');
  const described = replaceOne(
    template,
    /<meta name="description"[^>]*>/,
    `<meta name="description" content="${escapeHtml(page.description)}" />`
  );
  return replaceOne(described, /<title>[^<]*<\/title>/, head);
};
