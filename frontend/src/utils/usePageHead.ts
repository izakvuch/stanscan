import { useEffect } from 'react';
import { SITE_URL, type Page } from '../pages';

/**
 * Keeps the tab title and the canonical address right as people move around the app. Phones share the canonical
 * address, so a stale one would share the wrong page. While `page` is undefined, the title and address the page was
 * served with stay as they are.
 */
export const usePageHead = (page?: Pick<Page, 'title' | 'path'>) => {
  const { title, path } = page ?? {};
  useEffect(() => {
    if (title === undefined || path === undefined) return;
    document.title = title;
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.append(link);
    }
    link.href = SITE_URL + path;
  }, [title, path]);
};
