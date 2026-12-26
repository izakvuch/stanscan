import { readFile } from 'node:fs/promises';
import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import App from './App';

// The original services each published an empty cache before their fetch finished, so on the first
// page load the chart and highlights saw "no data". This test only touches the rendered page, so it
// can run unchanged against the old code.
test('a profile opened as the first page load has sentiment points and highlights', async () => {
  vi.stubGlobal('fetch', async (url: string) => new Response(await readFile(`public${url}`, 'utf8')));
  window.history.pushState({}, '', '/analysis/36');
  const { container } = render(<App />);

  await screen.findByRole('heading', { name: 'Tom Hanks' }, { timeout: 3000 });
  await new Promise(resolve => setTimeout(resolve, 300));

  expect.soft(container.querySelectorAll('circle.sentiment-point')).toHaveLength(22);
  expect.soft(screen.queryAllByText(/highest/i)).not.toHaveLength(0);
});
