import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';
import { renderPage } from './html';
import { createCardRenderer, describeSite } from './site';

const save = async (file: string, content: string | Buffer) => {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, content);
};

/**
 * Gives every profile and comparison its own link preview. Sites that show previews don't run JavaScript, so the build
 * writes a copy of index.html for each page with that page's title, description and card image already in it.
 */
export const linkPreviews = (): Plugin => {
  let config: ResolvedConfig;
  return {
    name: 'stanscan-link-previews',
    configResolved(resolved) {
      config = resolved;
    },

    // The dev server draws a card when it is opened, so the "Open share card" links work there too.
    configureServer(server) {
      let renderer: ReturnType<typeof createCardRenderer> | undefined;
      server.middlewares.use(async (request, response, next) => {
        if (!request.url?.startsWith('/images/cards/')) return next();
        try {
          const card = describeSite(config.root).cards.get(request.url.split('?')[0]);
          if (!card) return next();
          renderer ??= createCardRenderer(config.root);
          response.setHeader('Content-Type', 'image/png').end(await (await renderer)(card()));
        } catch (error) {
          next(error);
        }
      });
    },

    writeBundle: {
      order: 'post',
      sequential: true,
      async handler({ dir }) {
        const started = performance.now();
        const outDir = dir!;
        const { pages, cards } = describeSite(config.root);
        const template = await readFile(join(outDir, 'index.html'), 'utf8');
        await Promise.all(pages.map(page => save(join(outDir, page.path, 'index.html'), renderPage(template, page))));

        const render = await createCardRenderer(config.root);
        const queue = cards.entries();
        let bytes = 0;
        const work = async () => {
          for (const [path, card] of queue) {
            const png = await render(card());
            bytes += png.length;
            await save(join(outDir, path), png);
          }
        };
        await Promise.all(Array.from({ length: availableParallelism() }, work));

        const seconds = ((performance.now() - started) / 1000).toFixed(1);
        config.logger.info(`link previews: ${pages.length} pages and ${cards.size} cards (${(bytes / 1e6).toFixed(1)} MB) in ${seconds}s`);
      },
    },
  };
};
