import { readFileSync } from 'node:fs';
import { scaleLinear } from 'd3';
import { describe, expect, test } from 'vitest';
import { bundledDataset, point } from '../test/helpers';
import type { SentimentPoint } from '../types/Celebrity';
import { chartLayout, MARKER } from './chartLayout';
import { toDisplayScale } from './format';
import { selectSpikes } from './spikes';

const people = bundledDataset();
/** A year whose strongest headline names Ann Lee. */
const ann = (year: number, average: number, extreme?: number): SentimentPoint => ({ ...point(year, average, extreme), title: `Ann Lee in ${year}` });
const years = (points: SentimentPoint[]) => selectSpikes('Ann Lee', points).map(spike => spike.point.year);

describe('selectSpikes', () => {
  test('takes the three biggest changes and returns them in year order', () => {
    const points = [ann(2004, 0), ann(2005, 0.6), ann(2006, -0.9), ann(2007, 0.9), ann(2008, 0.2, -0.9), ann(2009, 0.9)];
    // Changes: +6, -15, +18, -7, +7.
    expect(years(points)).toEqual([2006, 2007, 2008]);
    expect(selectSpikes('Ann Lee', points).map(({ change }) => Math.round(change))).toEqual([-15, 18, -7]);
  });

  test('ignores changes under 5 points', () => {
    expect(years([ann(2004, 0), ann(2005, 0.49)])).toEqual([]);
    expect(years([ann(2004, 0), ann(2005, 0.5)])).toEqual([2005]);
  });

  test('ignores a swing across a gap in the years', () => {
    expect(years([ann(2004, -0.9), ann(2006, 0.9)])).toEqual([]);
  });

  test('ignores a swing whose strongest headline points the other way', () => {
    expect(years([ann(2004, 0.9), ann(2005, 0.1, 0.95)])).toEqual([]);
    expect(years([ann(2004, 0.9), ann(2005, 0.1, -0.95)])).toEqual([2005]);
  });

  test('ignores a headline that does not name the person', () => {
    expect(years([ann(2004, -0.9), { ...ann(2005, 0.9), title: 'Best actor winners' }])).toEqual([]);
  });

  test('handles one point and no points', () => {
    expect(years([ann(2004, 0.9)])).toEqual([]);
    expect(years([])).toEqual([]);
  });

  test('warns about years with one headline and links from another year', () => {
    const cautions = (before: SentimentPoint, after: SentimentPoint) => selectSpikes('Ann Lee', [before, after])[0].cautions;
    expect(cautions(ann(2004, 0, 0.5), ann(2005, 0.9, 0.99))).toEqual([]);
    expect(cautions(ann(2004, 0, 0.5), ann(2005, 0.9))).toEqual(['based on 1 headline']);
    expect(cautions(ann(2004, 0), ann(2005, 0.9, 0.99))).toEqual(['2004 is based on 1 headline']);
    expect(cautions(ann(2004, 0, 0.5), { ...ann(2005, 0.9), link: 'https://example.com/2018/03/story' })).toEqual([
      'based on 1 headline',
      'link dated 2018',
    ]);
  });
});

describe('bundled data', () => {
  const all = people.map(person => ({ ...person, spikes: selectSpikes(person.name, person.sentiment) }));

  test('has the spike counts quoted in the README', () => {
    const fewer = all.filter(({ spikes }) => spikes.length !== 3).map(({ name, spikes }) => [name, spikes.length]);
    expect(fewer).toEqual([["Shaquille O'Neal", 2], ['Chuck Norris', 1]]);
    const spikes = all.flatMap(person => person.spikes);
    expect(spikes).toHaveLength(147);
    expect(spikes.filter(({ cautions }) => cautions.some(text => text.endsWith('based on 1 headline')))).toHaveLength(35);

    const keepsBiggest = all.filter(({ sentiment, spikes }) => {
      const changes = sentiment.slice(1).flatMap((year, index) =>
        year.year - sentiment[index].year === 1 ? { year: year.year, size: Math.abs(year.average - sentiment[index].average) } : []
      );
      const biggest = changes.reduce((best, change) => (change.size > best.size ? change : best));
      return spikes.some(({ point }) => point.year === biggest.year);
    });
    expect(keepsBiggest).toHaveLength(44);
  });

  test('never uses 2013 for Dwayne Johnson, or a change from it, as its headline is about a different man', () => {
    const { spikes } = all.find(({ name }) => name === 'Dwayne Johnson')!;
    const years = spikes.map(({ point }) => point.year);
    expect(years).toHaveLength(3);
    expect(years).not.toContain(2013);
    expect(years).not.toContain(2014);
  });

  test('an average equals the strongest score exactly in the years with one search result', () => {
    const results: Record<string, Record<string, unknown[]>> = JSON.parse(readFileSync('../search/celebrity_timeline_db.json', 'utf8'));
    const rows = people.flatMap(({ name, sentiment }) => sentiment.map(row => ({ name, row })));
    const equal = rows.filter(({ row }) => row.average === row.extreme);
    expect(equal).toHaveLength(94);
    expect(equal).toEqual(rows.filter(({ name, row }) => results[name][row.year].length === 1));
  });

  // Chart widths on a phone, a tablet and the widest page.
  test.each([326, 672, 1104])('no markers overlap or leave a chart %ipx wide', width => {
    const { left, right, top, bottom, tickY, height } = chartLayout(width, true);
    const x = scaleLinear([2004, 2025], [left, right]);
    const y = scaleLinear([-10, 10], [bottom, top]);
    expect(tickY).toBeLessThan(height);

    for (const { name, spikes } of all) {
      const centres = spikes.map(({ point, change }) => ({
        x: x(point.year),
        y: y(toDisplayScale(point.average)) - Math.sign(change) * MARKER.offset,
      }));
      centres.forEach((centre, index) => {
        expect(centre.y - MARKER.radius, name).toBeGreaterThanOrEqual(0);
        // The year numbers are about 10px tall and sit on tickY.
        expect(centre.y + MARKER.radius, name).toBeLessThanOrEqual(tickY - 10);
        for (const other of centres.slice(index + 1)) {
          expect(Math.hypot(centre.x - other.x, centre.y - other.y), name).toBeGreaterThanOrEqual(MARKER.radius * 2);
        }
      });
    }
  });
});
