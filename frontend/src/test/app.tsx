import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, vi } from 'vitest';
import { serveData } from './helpers';

/** Renders a fresh app, with nothing loaded yet, as if `path` were the first page opened. */
export const open = async (path: string, fetchMock: (url: string) => Promise<Response> = serveData()) => {
  vi.stubGlobal('fetch', fetchMock);
  window.history.pushState({}, '', path);
  const { default: App } = await import('../App');
  return { user: userEvent.setup(), ...render(<App />) };
};
export const heading = (name: string) => screen.findByRole('heading', { name, level: 1 });
export const chart = () => screen.getByRole('slider');

/** Starts each test with nothing loaded, and fails it if anything was logged as an error. */
export const useFreshApp = () => {
  let consoleError: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    vi.resetModules();
    consoleError = vi.spyOn(console, 'error');
  });
  afterEach(() => {
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
};
