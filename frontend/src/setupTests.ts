import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(cleanup);

// Browser features jsdom does not have.
vi.stubGlobal('ResizeObserver', class {
  observe() {}
  disconnect() {}
});
// Current Chromium returns a promise here, so an effect must not return this call's result.
window.scrollTo = (() => Promise.resolve()) as unknown as typeof window.scrollTo;
