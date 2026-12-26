import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { linkPreviews } from './prerender/plugin';

export default defineConfig({
  plugins: [react(), linkPreviews()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
  },
});
