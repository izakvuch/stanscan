import Fuse from 'fuse.js';
import type { Celebrity } from '../types/Celebrity';

export const createSearch = (celebrities: Celebrity[]) => {
  const fuse = new Fuse(celebrities, { keys: ['name'], threshold: 0.3, ignoreDiacritics: true });
  return (query: string): Celebrity[] => {
    const text = query.trim();
    return text ? fuse.search(text, { limit: 5 }).map(result => result.item) : celebrities;
  };
};
