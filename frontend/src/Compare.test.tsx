import { screen, within } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { chart, heading, open, useFreshApp } from './test/app';
import { serveData, withoutPerson } from './test/helpers';

const HANKS_AND_BEYONCE = '/compare/36/41';

const picker = async (name: 'First person' | 'Second person') => {
  const input = await screen.findByRole('combobox', { name });
  await vi.waitFor(() => expect(input).toBeEnabled());
  return input;
};
const address = () => window.location.pathname;
const details = () => screen.getByTestId('year-details');

useFreshApp();

describe('picking two people', () => {
  test('from the landing page to a comparison', async () => {
    const { user } = await open('/');
    await user.click(await screen.findByRole('link', { name: 'Compare two people' }));
    expect(await heading('Compare two people')).toBeInTheDocument();
    expect(address()).toBe('/compare');
    expect(document.title).toBe('Compare two people | StanScan.ai');
    expect(screen.queryByRole('slider')).not.toBeInTheDocument();

    await user.type(await picker('First person'), 'beyonce{Enter}');
    expect(address()).toBe('/compare/41');
    expect(screen.getByText('Pick someone to compare with Beyoncé.')).toBeInTheDocument();
    expect(await picker('First person')).toHaveValue('Beyoncé');
    expect(await picker('Second person')).toHaveFocus();

    // Tom Hanks has the lower id, so he moves to the first box.
    await user.keyboard('tom hanks{Enter}');
    expect(address()).toBe(HANKS_AND_BEYONCE);
    expect(document.title).toBe('Tom Hanks vs Beyoncé | StanScan.ai');
    expect(await picker('First person')).toHaveValue('Tom Hanks');
    expect(await picker('Second person')).toHaveValue('Beyoncé');
    expect(chart()).toBeInTheDocument();
  });

  test('starting from a profile keeps that person', async () => {
    const { user } = await open('/analysis/36');
    await user.click(await screen.findByRole('link', { name: 'Compare with someone' }));
    expect(address()).toBe('/compare/36');
    expect(await picker('First person')).toHaveValue('Tom Hanks');
    expect(await picker('Second person')).toHaveValue('');
  });

  test('changing one person opens the new comparison, and Back returns', async () => {
    const { user } = await open(HANKS_AND_BEYONCE);
    const second = await picker('Second person');
    await user.clear(second);
    await user.type(second, 'schwarzenegger{Enter}');
    expect(address()).toBe('/compare/10/36');
    expect(await picker('First person')).toHaveValue('Arnold Schwarzenegger');
    expect(await picker('Second person')).toHaveValue('Tom Hanks');
    expect(chart()).toHaveAccessibleName('Year shown for Arnold Schwarzenegger and Tom Hanks');

    window.history.back();
    await vi.waitFor(() => expect(address()).toBe(HANKS_AND_BEYONCE));
    await vi.waitFor(async () => expect(await picker('Second person')).toHaveValue('Beyoncé'));
  });

  test('typing without choosing puts the name back', async () => {
    const { user } = await open(HANKS_AND_BEYONCE);
    const second = await picker('Second person');
    await user.clear(second);
    await user.type(second, 'zzqqxx');
    expect(await screen.findByText(/No match for “zzqqxx”/)).toBeInTheDocument();
    await user.tab();
    expect(second).toHaveValue('Beyoncé');
    expect(address()).toBe(HANKS_AND_BEYONCE);
  });

  test('the person already picked cannot be picked twice', async () => {
    const { user } = await open('/compare/36');
    await user.type(await picker('Second person'), 'tom hanks');
    expect(await screen.findByRole('option', { name: 'Tom Hanks' })).toHaveAttribute('aria-disabled', 'true');
  });
});

describe('comparison address', () => {
  test('a copied address opens the same comparison', async () => {
    await open(HANKS_AND_BEYONCE);
    expect(await picker('First person')).toHaveValue('Tom Hanks');
    expect(await picker('Second person')).toHaveValue('Beyoncé');
    expect(address()).toBe(HANKS_AND_BEYONCE);
  });

  test('a reversed address is corrected without adding to the history', async () => {
    const before = window.history.length;
    await open('/compare/41/36');
    expect(await picker('First person')).toHaveValue('Tom Hanks');
    expect(address()).toBe(HANKS_AND_BEYONCE);
    // One entry for opening the page, and none for the correction.
    expect(window.history.length).toBe(before + 1);
  });

  test('the same person twice asks for a second person', async () => {
    await open('/compare/36/36');
    expect(await screen.findByText('Pick someone to compare with Tom Hanks.')).toBeInTheDocument();
    expect(address()).toBe('/compare/36');
    expect(screen.queryByRole('slider')).not.toBeInTheDocument();
  });

  test.each(['/compare/999', '/compare/36/999', '/compare/abc/36', '/compare/36/41abc'])('%s shows a way back', async path => {
    const { user } = await open(path);
    expect(await heading('No comparison here')).toBeInTheDocument();
    expect(document.title).toBe('Not found | StanScan.ai');
    await user.click(screen.getByRole('link', { name: 'Pick two people' }));
    expect(await heading('Compare two people')).toBeInTheDocument();
    expect(address()).toBe('/compare');
  });
});

describe('comparison', () => {
  test('shows both grades and where each stands', async () => {
    await open(HANKS_AND_BEYONCE);
    const hanks = await screen.findByRole('region', { name: 'Tom Hanks' });
    const beyonce = screen.getByRole('region', { name: 'Beyoncé' });
    expect(hanks).toHaveTextContent('C+Tom Hanks78 out of 100Higher grade than 66% of the 50');
    expect(beyonce).toHaveTextContent('B-Beyoncé82 out of 100Higher grade than 80% of the 50');
    expect(within(hanks).getByRole('link', { name: 'Tom Hanks' })).toHaveAttribute('href', '/analysis/36');
  });

  test('shows what each part adds for both people', async () => {
    await open(HANKS_AND_BEYONCE);
    const rows = within(await screen.findByRole('table')).getAllByRole('row');
    const cells = rows.map(row => [...row.children].map(cell => cell.textContent));
    expect(cells).toEqual([
      ['Part of the grade', 'Tom Hanks', 'Beyoncé'],
      ['Average of the last 3 years with headlines (out of 40)', '30.9', '31.2'],
      ['Average of all years (out of 25)', '15.2', '19.7'],
      ['Change from first to last year (out of 15)', '8.2', '6.8'],
      ['Steadiness from year to year (out of 10)', '5.1', '6.0'],
      ['Strongest single headline (out of 10)', '8.5', '8.5'],
      ['Added to everyone’s grade', '10.0', '10.0'],
      ['Total out of 100', '77.9, C+', '82.2, B-'],
    ]);
  });

  test('the legend names both people, and tells them apart by line and marker as well as colour', async () => {
    const { container } = await open(HANKS_AND_BEYONCE);
    const [first, second] = within(await screen.findByRole('list', { name: 'Legend' })).getAllByRole('listitem');
    expect(first).toHaveTextContent('Tom Hanks (solid line)');
    expect(first.querySelector('line')).not.toHaveAttribute('stroke-dasharray');
    expect(first.querySelector('circle')).toBeInTheDocument();
    expect(second).toHaveTextContent('Beyoncé (dashed line)');
    expect(second.querySelector('line')).toHaveAttribute('stroke-dasharray');
    expect(second.querySelector('rect')).toBeInTheDocument();

    // The chart draws each person the way the legend says. The first person is drawn last, on top.
    const [beyonce, hanks] = container.querySelectorAll('.person');
    expect(hanks.querySelectorAll('path[stroke-dasharray], rect')).toHaveLength(0);
    expect(hanks.querySelectorAll('circle').length).toBeGreaterThan(0);
    expect(beyonce.querySelectorAll('path:not([stroke-dasharray]), circle')).toHaveLength(0);
    expect(beyonce.querySelectorAll('rect').length).toBeGreaterThan(0);
  });

  test('each year shows both people, with interest as a share of their own highest year', async () => {
    const { user } = await open(HANKS_AND_BEYONCE);
    await picker('First person');
    expect(chart()).toHaveAttribute('aria-valuenow', '2025');
    chart().focus();
    await user.keyboard('{Home}' + '{ArrowRight}'.repeat(16));
    expect(chart()).toHaveAttribute('aria-valuenow', '2020');
    // 2020 is the year Tom Hanks was searched for most.
    expect(chart()).toHaveAttribute(
      'aria-valuetext',
      expect.stringMatching(/^2020\. Tom Hanks: sentiment \+.*, interest 100% of own highest year\. Beyoncé: sentiment \+.*, interest \d\d% of own highest year$/)
    );
    expect(details()).toHaveTextContent(/^2020Tom Hanks.*100% of own highest year.*Beyoncé.*% of own highest year/);
    expect(within(details()).getAllByRole('link')).toHaveLength(2);
  });

  test('clicking selects the nearest year', async () => {
    const { user } = await open(HANKS_AND_BEYONCE);
    await picker('First person');
    await user.pointer({ keys: '[MouseLeft]', target: chart(), coords: { clientX: 50, clientY: 400 } });
    expect(chart()).toHaveAttribute('aria-valuenow', '2004');
  });

  test('opens on the latest year both people have headlines', async () => {
    await open('/compare/30/36');
    await picker('First person');
    expect(chart()).toHaveAttribute('aria-valuenow', '2024');
  });

  test('a headline about someone else with the same name says so', async () => {
    const { user } = await open('/compare/35/36');
    await picker('First person');
    chart().focus();
    await user.keyboard('{Home}' + '{ArrowRight}'.repeat(9));
    expect(details()).toHaveTextContent(/Defendant Dwayne Johnson.*\(about a different Dwayne Johnson\)Tom Hanks/);
  });
});

describe('no data', () => {
  const without = (...names: string[]) =>
    serveData({ 'sentiment.csv': withoutPerson('sentiment.csv', ...names), 'trends.csv': withoutPerson('trends.csv', ...names) });

  test('someone with no data gets no grade, and the other person still shows', async () => {
    const { container } = await open(HANKS_AND_BEYONCE, without('Tom Hanks'));
    const hanks = await screen.findByRole('region', { name: 'Tom Hanks' });
    expect(hanks).toHaveTextContent('N/ATom HanksNo headlines to grade');
    expect(screen.getByRole('region', { name: 'Beyoncé' })).toHaveTextContent('82 out of 100');
    expect(screen.getByRole('row', { name: /^Total/ })).toHaveTextContent('Total out of 100No grade82.2, B-');
    expect(details()).toHaveTextContent('Tom HanksSentiment no headlinesInterest no dataNo headlines were found for this year.');
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  });

  test('two people with no data get a message instead of a chart', async () => {
    const { container } = await open(HANKS_AND_BEYONCE, without('Tom Hanks', 'Beyoncé'));
    expect(await screen.findByText('There is no chart data for Tom Hanks or Beyoncé.')).toBeInTheDocument();
    expect(screen.getByText('Neither person has headlines to grade.')).toBeInTheDocument();
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  });
});

describe('loading and load failure', () => {
  test('shows a loading state until the data arrives', async () => {
    let release = () => {};
    const gate = new Promise<void>(resolve => (release = resolve));
    await open(HANKS_AND_BEYONCE, async url => gate.then(() => serveData()(url)));
    expect(screen.getByRole('status')).toHaveTextContent('Loading comparison…');
    release();
    expect(await picker('First person')).toHaveValue('Tom Hanks');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  test('a failed load can be retried and keeps the address', async () => {
    const { user } = await open(HANKS_AND_BEYONCE, async () => new Response('', { status: 500 }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t load the celebrity data.');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();

    vi.stubGlobal('fetch', serveData());
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await picker('First person')).toHaveValue('Tom Hanks');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(address()).toBe(HANKS_AND_BEYONCE);
  });
});
