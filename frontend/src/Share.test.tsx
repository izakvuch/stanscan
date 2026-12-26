import { screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { chart, heading, open, useFreshApp } from './test/app';
import { serveData } from './test/helpers';

const canonical = () => document.querySelector('link[rel="canonical"]')?.getAttribute('href');
const copyButton = () => screen.findByRole('button', { name: 'Copy link' });

useFreshApp();
afterEach(() => document.querySelector('link[rel="canonical"]')?.remove());

describe('sharing', () => {
  test.each([
    ['a profile', '/analysis/36', '/analysis/36', '/images/cards/36.png'],
    ['a comparison', '/compare/36/41', '/compare/36/41', '/images/cards/36-41.png'],
    ['a comparison opened in the other order', '/compare/41/36', '/compare/36/41', '/images/cards/36-41.png'],
    ['a profile opened with extra text in its address', '/analysis/36?utm_source=x#top', '/analysis/36', '/images/cards/36.png'],
  ])('%s copies its public address and links to its card', async (_what, opened, shared, card) => {
    const { user } = await open(opened);
    await user.click(await copyButton());
    expect(await screen.findByText('Link copied')).toHaveAttribute('aria-live', 'polite');
    expect(await navigator.clipboard.readText()).toBe(`https://stanscan.vercel.app${shared}`);
    expect(canonical()).toBe(`https://stanscan.vercel.app${shared}`);
    expect(screen.getByRole('link', { name: 'Open share card' })).toHaveAttribute('href', card);
  });

  test('when copying is blocked, the link is shown to copy by hand', async () => {
    const { user } = await open('/analysis/36');
    await copyButton();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));
    await user.click(await copyButton());
    expect(await screen.findByText('Copy this link: https://stanscan.vercel.app/analysis/36')).toBeInTheDocument();
  });

  test('“Link copied” goes away when the comparison changes', async () => {
    const { user } = await open('/compare/36/41');
    await user.click(await copyButton());
    await screen.findByText('Link copied');
    const second = screen.getByRole('combobox', { name: 'Second person' });
    await user.clear(second);
    await user.type(second, 'schwarzenegger{Enter}');
    expect(chart()).toHaveAccessibleName(/Schwarzenegger/);
    expect(screen.queryByText('Link copied')).not.toBeInTheDocument();
    await user.click(await copyButton());
    expect(await navigator.clipboard.readText()).toBe('https://stanscan.vercel.app/compare/10/36');
  });

  test('there is nothing to share until two people are picked', async () => {
    await open('/compare/36');
    await screen.findByText('Pick someone to compare with Tom Hanks.');
    expect(screen.queryByRole('button', { name: 'Copy link' })).not.toBeInTheDocument();
  });
});

describe('page title and canonical address', () => {
  test('follow along as someone moves around the app', async () => {
    const { user } = await open('/');
    expect(canonical()).toBe('https://stanscan.vercel.app/');
    await user.click(await screen.findByRole('link', { name: 'Compare two people' }));
    expect(canonical()).toBe('https://stanscan.vercel.app/compare');
    await user.click(screen.getByRole('link', { name: 'StanScan.ai home' }));
    expect(canonical()).toBe('https://stanscan.vercel.app/');
    expect(document.title).toBe('StanScan.ai');
    expect(document.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
  });

  test('stay as served while the data loads', async () => {
    document.title = 'Tom Hanks | StanScan.ai';
    let release = () => {};
    const gate = new Promise<void>(resolve => (release = resolve));
    await open('/analysis/36', async url => gate.then(() => serveData()(url)));
    expect(screen.getByRole('status')).toHaveTextContent('Loading profile…');
    expect(document.title).toBe('Tom Hanks | StanScan.ai');
    release();
    await heading('Tom Hanks');
    expect(document.title).toBe('Tom Hanks | StanScan.ai');
  });
});
