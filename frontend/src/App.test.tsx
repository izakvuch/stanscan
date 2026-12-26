import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { serveData, withoutPerson } from './test/helpers';

const TOM_HANKS = '/analysis/36';

/** Renders a fresh app, with nothing loaded yet, as if `path` were the first page opened. */
const open = async (path: string, fetchMock: (url: string) => Promise<Response> = serveData()) => {
  vi.stubGlobal('fetch', fetchMock);
  window.history.pushState({}, '', path);
  const { default: App } = await import('./App');
  return { user: userEvent.setup(), ...render(<App />) };
};
const heading = (name: string) => screen.findByRole('heading', { name, level: 1 });
const searchBox = async () => {
  const input = await screen.findByRole('combobox', { name: 'Search a public figure' });
  await vi.waitFor(() => expect(input).toBeEnabled());
  return input;
};
const chart = () => screen.getByRole('slider');

beforeEach(() => vi.resetModules());
let consoleError: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  consoleError = vi.spyOn(console, 'error');
});
afterEach(() => {
  expect(consoleError).not.toHaveBeenCalled();
  consoleError.mockRestore();
});

describe('search to profile', () => {
  test('finding someone opens a complete profile', async () => {
    const { user, container } = await open('/');
    await user.type(await searchBox(), 'beyonce');
    await user.click(await screen.findByRole('option', { name: 'Beyoncé' }));

    expect(await heading('Beyoncé')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/analysis/41');
    expect(document.title).toBe('Beyoncé | StanScan.ai');
    expect(screen.getByText('Born September 4, 1981')).toBeInTheDocument();
    expect(screen.getByText(/^\d+ out of 100$/)).toBeInTheDocument();
    expect(container.querySelectorAll('.sentiment-point').length).toBeGreaterThan(0);
    expect(screen.getByText(/Highest year/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Related public figures' })).toBeInTheDocument();
  });

  test('Enter picks the first match', async () => {
    const { user } = await open('/');
    await user.type(await searchBox(), 'swift{Enter}');
    expect(await heading('Taylor Swift')).toBeInTheDocument();
  });

  test('choosing the person already shown keeps the profile and clears the box', async () => {
    const { user } = await open(TOM_HANKS);
    await heading('Tom Hanks');
    const input = await searchBox();
    await user.type(input, 'tom hanks{Enter}');
    expect(await heading('Tom Hanks')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(input).toHaveValue('');
  });

  test('searching from one profile opens another', async () => {
    const { user } = await open(TOM_HANKS);
    await heading('Tom Hanks');
    await user.type(await searchBox(), 'oprah{Enter}');
    expect(await heading('Oprah Winfrey')).toBeInTheDocument();
    expect(document.title).toBe('Oprah Winfrey | StanScan.ai');
  });

  test('related people link to a profile only when there is one', async () => {
    const { user } = await open('/analysis/10');
    await heading('Arnold Schwarzenegger');
    expect(screen.getByText('Maria Shriver').closest('a')).toBeNull();
    await user.click(screen.getByRole('link', { name: 'Danny DeVito' }));
    expect(await heading('Danny DeVito')).toBeInTheDocument();
  });

  test('people are shown by initials, never photos', async () => {
    const { container } = await open('/analysis/23');
    await heading('Kanye West');
    expect(screen.getByText('KW')).toBeInTheDocument();
    expect([...container.querySelectorAll('img')].map(img => img.getAttribute('src'))).toEqual(['/images/dino.png']);
  });
});

describe('grade', () => {
  test('shows what each part adds, the total and where it stands among the 50', async () => {
    await open(TOM_HANKS);
    await heading('Tom Hanks');
    const section = screen.getByRole('heading', { name: 'Where the C+ comes from' }).parentElement!;
    expect(within(section).getAllByRole('listitem').map(row => row.textContent)).toEqual([
      'Average of the last 3 years with headlines30.9 of 40',
      'Average of all years15.2 of 25',
      'Change from first to last year8.2 of 15',
      'Steadiness from year to year5.1 of 10',
      'Strongest single headline8.5 of 10',
      'Added to everyone’s grade+10.0',
    ]);
    expect(within(section).getByText('Total, which is a C+').parentElement).toHaveTextContent('77.9 of 100');
    expect(screen.getByText('78 out of 100')).toBeInTheDocument();
    expect(screen.getByText('Higher grade than 66% of the 50')).toBeInTheDocument();
  });
});

describe('chart', () => {
  test('arrow, Home and End keys change the year and its details', async () => {
    const { user } = await open(TOM_HANKS);
    await heading('Tom Hanks');
    const details = within(screen.getByTestId('year-details'));
    expect(chart()).toHaveAttribute('aria-valuenow', '2025');

    chart().focus();
    await user.keyboard('{ArrowLeft}');
    expect(details.getByText('2024')).toBeInTheDocument();
    expect(details.getByRole('link')).toHaveAttribute('href', expect.stringMatching(/^https?:/));
    await user.keyboard('{Home}{ArrowLeft}');
    expect(chart()).toHaveAttribute('aria-valuenow', '2004');
    await user.keyboard('{End}{ArrowRight}');
    expect(chart()).toHaveAttribute('aria-valuenow', '2025');
  });

  test('opens on the latest year that has headlines', async () => {
    await open('/analysis/30');
    await heading('Chuck Norris');
    expect(chart()).toHaveAttribute('aria-valuenow', '2024');
    expect(chart()).toHaveAttribute('aria-valuemax', '2025');
  });

  test('clicking selects the nearest year', async () => {
    const { user } = await open(TOM_HANKS);
    await heading('Tom Hanks');
    await user.pointer({ keys: '[MouseLeft]', target: chart(), coords: { clientX: 60, clientY: 100 } });
    expect(chart()).toHaveAttribute('aria-valuenow', '2004');
  });

  test.each([
    ['above a wide chart', 1104],
    ['in a list below a narrow one', 326],
  ])('biggest swings are labelled %s, and each opens its year', async (_place, width) => {
    const clientWidth = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(width);
    const { user, container } = await open(TOM_HANKS);
    await heading('Tom Hanks');
    const swings = screen.getByRole('heading', { name: 'Biggest swings with a matching headline' }).parentElement!;
    const buttons = within(swings).getAllByRole('button');
    expect(buttons.map(button => button.textContent)).toEqual([
      expect.stringMatching(/2013: down 13\.2 .*Tom Hanks jury duty/),
      expect.stringMatching(/2021: down 16\.8 .*Tulsa Race Massacre.*1 headline/),
      expect.stringMatching(/2024: up 13\.3 .*Governors Awards.*1 headline/),
    ]);
    const isAbove = !!(swings.compareDocumentPosition(chart()) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(isAbove).toBe(width === 1104);
    expect(container.querySelectorAll('.spike-marker')).toHaveLength(3);

    await user.click(buttons[0]);
    expect(chart()).toHaveAttribute('aria-valuenow', '2013');
    expect(buttons[0]).toHaveAttribute('aria-pressed', 'true');
    expect(within(screen.getByTestId('year-details')).getByRole('link')).toHaveTextContent('Tom Hanks jury duty');

    buttons[1].focus();
    await user.keyboard('{Enter}');
    expect(chart()).toHaveAttribute('aria-valuenow', '2021');
    clientWidth.mockRestore();
  });

  test('a headline about someone else with the same name says so', async () => {
    const { user } = await open('/analysis/35');
    await heading('Dwayne Johnson');
    chart().focus();
    await user.keyboard('{Home}' + '{ArrowRight}'.repeat(9));
    expect(screen.getByTestId('year-details')).toHaveTextContent(/^2013.*Defendant Dwayne Johnson.*\(about a different Dwayne Johnson\)$/);
  });
});

describe('no match', () => {
  test('says so and says what is covered', async () => {
    const { user } = await open('/');
    await user.type(await searchBox(), 'zzqqxx');
    expect(await screen.findByText('No match for “zzqqxx”. StanScan covers 50 public figures.')).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(window.location.pathname).toBe('/');
  });
});

describe('no data', () => {
  test('a person with no data gets no grade, chart or highlights', async () => {
    const { container } = await open(
      TOM_HANKS,
      serveData({ 'sentiment.csv': withoutPerson('sentiment.csv', 'Tom Hanks'), 'trends.csv': withoutPerson('trends.csv', 'Tom Hanks') })
    );
    await heading('Tom Hanks');
    expect(screen.getByText('N/A')).toBeInTheDocument();
    expect(screen.getByText('No headlines to grade')).toBeInTheDocument();
    expect(screen.queryByText(/out of 100/)).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /comes from/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/of the \d+$/)).not.toBeInTheDocument();
    expect(screen.getByText('There is no chart data for Tom Hanks.')).toBeInTheDocument();
    expect(screen.getByText('No headlines were found for this person.')).toBeInTheDocument();
    expect(container.querySelector('.sentiment-point')).toBeNull();
  });

  test('a person with trends but no headlines still gets a chart', async () => {
    await open(TOM_HANKS, serveData({ 'sentiment.csv': withoutPerson('sentiment.csv', 'Tom Hanks') }));
    await heading('Tom Hanks');
    expect(screen.getByText('N/A')).toBeInTheDocument();
    expect(chart()).toBeInTheDocument();
    expect(screen.getByText('No headlines were found for this year.')).toBeInTheDocument();
  });
});

describe('bad address', () => {
  test.each(['/analysis/999', '/analysis/abc', '/analysis/36abc', '/nowhere'])('%s shows a way back', async path => {
    const { user } = await open(path);
    expect(await heading('No profile here')).toBeInTheDocument();
    expect(await searchBox()).toBeEnabled();
    await user.click(screen.getByRole('link', { name: 'Back to home' }));
    expect(await heading('STANSCAN.AI')).toBeInTheDocument();
  });

  test('/analysis with no person goes home', async () => {
    await open('/analysis');
    expect(await heading('STANSCAN.AI')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });
});

describe('loading and load failure', () => {
  test('shows a loading state until the data arrives', async () => {
    let release = () => {};
    const gate = new Promise<void>(resolve => (release = resolve));
    await open(TOM_HANKS, async url => gate.then(() => serveData()(url)));
    expect(screen.getByRole('status')).toHaveTextContent('Loading profile…');
    release();
    expect(await heading('Tom Hanks')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  test.each([
    ['a server error', async () => new Response('', { status: 500 })],
    ['no connection', async () => Promise.reject(new TypeError('Failed to fetch'))],
    ['a web page instead of data', async () => new Response('<!doctype html><html></html>')],
  ])('%s on a profile can be retried', async (_reason, failingFetch) => {
    const { user } = await open(TOM_HANKS, failingFetch);
    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t load the celebrity data.');
    expect(screen.getByRole('combobox')).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();

    vi.stubGlobal('fetch', serveData());
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await heading('Tom Hanks')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  test('a failure on the landing page can be retried', async () => {
    const { user } = await open('/', async () => new Response('', { status: 404 }));
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    vi.stubGlobal('fetch', serveData());
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await searchBox()).toBeEnabled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
