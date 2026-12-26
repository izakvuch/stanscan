// @vitest-environment node
import { inflateSync } from 'node:zlib';
import { beforeAll, describe, expect, test } from 'vitest';
import { encodePng } from './png';
import { createCardRenderer, describeSite } from './site';

const { cards } = describeSite('.');
let render: Awaited<ReturnType<typeof createCardRenderer>>;
beforeAll(async () => {
  render = await createCardRenderer('.');
});

/** Reads an opaque, unfiltered PNG back into its size and pixels. */
const decode = (png: Buffer) => {
  expect(png.subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  expect(png.toString('latin1', 12, 16)).toBe('IHDR');
  const [width, height] = [png.readUInt32BE(16), png.readUInt32BE(20)];
  const rows = inflateSync(png.subarray(41, 41 + png.readUInt32BE(33)));
  const pixel = (x: number, y: number) => [...rows.subarray(y * (1 + width * 3) + 1 + x * 3).subarray(0, 3)];
  return { width, height, pixel };
};

test('the PNG encoder keeps every pixel', async () => {
  const rgba = Uint8Array.from([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 1, 2, 3, 255]);
  const { width, height, pixel } = decode(await encodePng(2, 2, rgba));
  expect([width, height]).toEqual([2, 2]);
  expect([pixel(0, 0), pixel(1, 0), pixel(0, 1), pixel(1, 1)]).toEqual([[255, 0, 0], [0, 255, 0], [0, 0, 255], [1, 2, 3]]);
});

describe('cards', () => {
  test.each([
    ['the home page', '/images/cards/home.png'],
    ['a profile', '/images/cards/36.png'],
    ['a name with an apostrophe', '/images/cards/25.png'],
    ['a comparison', '/images/cards/36-41.png'],
  ])('%s gets a 1200 by 630 PNG that fits its frame', async (_what, path) => {
    const { width, height, pixel } = decode(await render(cards.get(path)!()));
    expect([width, height]).toEqual([1200, 630]);
    const paper = [0xff, 0xf9, 0xe8];
    const stripe = [0xc5, 0x6a, 0x1a];
    // Nothing touches the margins, and the stripe is along the bottom edge.
    for (let y = 0; y < 616; y += 1) expect([pixel(20, y), pixel(1180, y)]).toEqual([paper, paper]);
    for (let x = 0; x < 1200; x += 50) expect([pixel(x, 10), pixel(x, 612), pixel(x, 625)]).toEqual([paper, paper, stripe]);
  });
});
