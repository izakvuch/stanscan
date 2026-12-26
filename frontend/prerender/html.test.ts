import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { homePage, SITE_URL, type Page } from '../src/pages';
import { renderPage } from './html';
import { describeSite } from './site';

const template = readFileSync('index.html', 'utf8');
const { people, pages, cards } = describeSite('.');
const pageAt = (path: string) => pages.find(page => page.path === path)!;

/** Reads the page the way a preview crawler does: the HTML as served, with no JavaScript. */
const crawl = (page: Page) => {
  const html = renderPage(template, page);
  const head = new DOMParser().parseFromString(html, 'text/html').head;
  const meta = (key: string) => {
    const tags = head.querySelectorAll(`meta[property="${key}"], meta[name="${key}"]`);
    expect(tags, key).toHaveLength(1);
    return tags[0].getAttribute('content')!;
  };
  return { html, head, meta, canonical: head.querySelector('link[rel="canonical"]')?.getAttribute('href') };
};

describe('pages', () => {
  test('there is one for each person and pair, plus home and the picker', () => {
    expect(people).toHaveLength(50);
    expect(pages.filter(({ path }) => path.startsWith('/analysis/'))).toHaveLength(50);
    expect(pages.filter(({ path }) => /^\/compare\/\d+\/\d+$/.test(path))).toHaveLength(1225);
    expect(pages).toHaveLength(1277);
    expect(new Set(pages.map(({ path }) => path)).size).toBe(1277);
  });

  test('pairs always have the lower id first', () => {
    for (const { path } of pages.filter(({ path }) => path.startsWith('/compare/'))) {
      const [first, second] = path.split('/').slice(2).map(Number);
      expect(first).toBeLessThan(second);
    }
  });

  test('each has its own title and description, and a card that gets drawn', () => {
    expect(new Set(pages.map(({ shareTitle }) => shareTitle)).size).toBe(1277);
    expect(new Set(pages.map(({ description }) => description)).size).toBe(1277);
    expect(cards.size).toBe(1276);
    expect(new Set(pages.map(({ card }) => card))).toEqual(new Set(cards.keys()));
  });
});

describe('link preview tags', () => {
  test('a profile', () => {
    const { head, meta, canonical } = crawl(pageAt('/analysis/36'));
    expect(head.querySelector('title')!.textContent).toBe('Tom Hanks | StanScan.ai');
    expect(meta('og:title')).toBe('Tom Hanks: headline sentiment grade C+');
    expect(meta('og:description')).toBe(
      'Tom Hanks: C+ (78 out of 100). Higher grade than 66% of the 50. Yearly news-headline tone and Google Trends interest, 2004 to April 2025.'
    );
    expect(meta('description')).toBe(meta('og:description'));
    expect(meta('og:url')).toBe('https://stanscan.vercel.app/analysis/36');
    expect(canonical).toBe('https://stanscan.vercel.app/analysis/36');
    expect(meta('og:image')).toBe('https://stanscan.vercel.app/images/cards/36.png');
    expect([meta('og:image:width'), meta('og:image:height'), meta('og:image:type')]).toEqual(['1200', '630', 'image/png']);
    expect(meta('twitter:card')).toBe('summary_large_image');
    expect([meta('twitter:title'), meta('twitter:description'), meta('twitter:image')]).toEqual([
      meta('og:title'),
      meta('og:description'),
      meta('og:image'),
    ]);
  });

  test('a comparison', () => {
    const { head, meta } = crawl(pageAt('/compare/36/41'));
    expect(head.querySelector('title')!.textContent).toBe('Tom Hanks vs Beyoncé | StanScan.ai');
    expect(meta('og:title')).toBe('Tom Hanks vs Beyoncé: headline sentiment grades');
    expect(meta('og:description')).toMatch(/^Tom Hanks: C\+ \(78 out of 100\)\. Beyoncé: B- \(82 out of 100\)\. /);
    expect(meta('og:image')).toBe('https://stanscan.vercel.app/images/cards/36-41.png');
  });

  test('every address is absolute, on every page', () => {
    for (const page of pages) {
      const html = renderPage(template, page);
      const addresses = [...html.matchAll(/(?:og:url|og:image|twitter:image)" content="([^"]*)"|rel="canonical" href="([^"]*)"/g)];
      expect(addresses).toHaveLength(4);
      for (const [, content, href] of addresses) expect((content ?? href).startsWith(`${SITE_URL}/`)).toBe(true);
    }
  });

  test('names and headlines with quotes are escaped, and read back exactly', () => {
    const shaq = crawl(pageAt('/analysis/25'));
    expect(shaq.html).toContain('content="Shaquille O&#39;Neal: headline sentiment grade');
    expect(shaq.meta('og:title')).toMatch(/^Shaquille O'Neal: /);
    // Danny DeVito's headline has quotes around 'Twins'.
    expect(crawl(pageAt('/analysis/9')).meta('og:image:alt')).toContain("Schwarzenegger Honors 'Twins' Costar Danny DeVito");

    const nasty = `"><script>alert('$&')</script> & $1`;
    const { html, head, meta } = crawl({ ...homePage, title: nasty, shareTitle: nasty, description: nasty, cardAlt: nasty });
    expect(html).not.toContain('<script>alert');
    expect(head.querySelector('title')!.textContent).toBe(nasty);
    for (const key of ['description', 'og:title', 'og:description', 'og:image:alt', 'twitter:title']) expect(meta(key)).toBe(nasty);
  });

  test('the rest of the page is left alone', () => {
    const { html } = crawl(homePage);
    expect(html.slice(html.indexOf('<body>'))).toBe(template.slice(template.indexOf('<body>')));
  });

  test('a template without the tags to replace fails the build', () => {
    expect(() => renderPage(template.replace(/<title>.*<\/title>/, ''), homePage)).toThrow('Expected exactly one');
    expect(() => renderPage(template.replace(/<meta name="description".*>/, ''), homePage)).toThrow('Expected exactly one');
  });
});
