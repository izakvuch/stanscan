import { format, line, range, scaleLinear } from 'd3';
import { Box, Link, Typography } from '@mui/material';
import { CHART } from '../colors';
import type { Celebrity } from '../types/Celebrity';
import { shareOfPeak } from '../utils/comparison';
import { formatSentiment, toDisplayScale } from '../utils/format';
import { wrongPersonNote } from '../utils/headlines';
import { useChartWidth } from '../utils/useChartWidth';
import { useYearSelection } from '../utils/useYearSelection';
import { ChartSvg } from './ChartSvg';
import PersonKey, { PERSON_STYLES, PersonMarker } from './PersonKey';

const formatTick = format('d');
const formatIndex = format('.1f');

/** Vertical layout: a title above each of two panels, then the years. */
const SENTIMENT = { titleY: 12, top: 32, bottom: 262 };
const INTEREST = { titleY: 300, top: 320, bottom: 450 };
const TICK_Y = 470;
const HEIGHT = 480;

/** The latest year both people have headlines for or, failing that, the last year there is. */
const startYear = ([first, second]: [Celebrity, Celebrity], lastYear: number) =>
  first.sentiment.filter(({ year }) => second.sentiment.some(point => point.year === year)).pop()?.year ?? lastYear;

const CompareChart = ({ pair }: { pair: [Celebrity, Celebrity] }) => {
  const { frameRef, width } = useChartWidth();
  const dataYears = pair.flatMap(({ trends, sentiment }) => [...trends, ...sentiment].map(({ year }) => year));
  const firstYear = Math.min(...dataYears);
  const lastYear = Math.max(...dataYears);
  const { activeYear, sliderProps } = useYearSelection(firstYear, lastYear, startYear(pair, lastYear));

  if (dataYears.length === 0) {
    return (
      <Typography sx={{ color: 'text.secondary' }}>
        There is no chart data for {pair[0].name} or {pair[1].name}.
      </Typography>
    );
  }

  const compact = width < 520;
  const left = 44;
  const right = width - 14;
  const x = scaleLinear([firstYear, lastYear], [left, right]);
  const ySentiment = scaleLinear([-10, 10], [SENTIMENT.bottom, SENTIMENT.top]);
  const yInterest = scaleLinear([0, 100], [INTEREST.bottom, INTEREST.top]);

  const people = pair.map((person, index) => {
    const shares = shareOfPeak(person.trends);
    // One entry per year, so a year without data leaves a gap instead of a line drawn across it.
    const years = range(firstYear, lastYear + 1).map(year => ({
      year,
      share: shares.get(year),
      interest: person.trends.find(point => point.year === year)?.interest,
      sentiment: person.sentiment.find(point => point.year === year),
    }));
    return { ...person, style: PERSON_STYLES[index], years, active: years[activeYear - firstYear] };
  });
  type Year = (typeof people)[number]['years'][number];

  const sentimentLine = line<Year>()
    .defined(entry => !!entry.sentiment)
    .x(entry => x(entry.year))
    .y(entry => ySentiment(toDisplayScale(entry.sentiment!.average)));
  const interestLine = line<Year>()
    .defined(entry => entry.share !== undefined)
    .x(entry => x(entry.year))
    .y(entry => yInterest(entry.share!));

  const sentimentText = ({ sentiment }: Year) => (sentiment ? formatSentiment(sentiment.average) : 'no headlines');
  const interestText = ({ share }: Year) => (share === undefined ? 'no data' : `${Math.round(share)}% of own highest year`);

  return (
    <>
      <Box component="ul" aria-label="Legend" sx={{ m: 0, mb: 1.5, p: 0, listStyle: 'none', display: 'flex', flexWrap: 'wrap', columnGap: 4, rowGap: 0.5, typography: 'body2' }}>
        {people.map(({ id, name, style }) => (
          <Box component="li" key={id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PersonKey style={style} />
            <span>
              {name} ({style.line})
            </span>
          </Box>
        ))}
      </Box>

      <Box ref={frameRef} sx={{ height: HEIGHT, overflow: 'hidden' }}>
        <ChartSvg
          width={width}
          height={HEIGHT}
          {...sliderProps(x)}
          aria-label={`Year shown for ${pair[0].name} and ${pair[1].name}`}
          aria-valuetext={`${activeYear}. ${people
            .map(({ name, active }) => `${name}: sentiment ${sentimentText(active)}, interest ${interestText(active)}`)
            .join('. ')}`}
        >
          <text x={0} y={SENTIMENT.titleY} style={{ fontWeight: 600 }}>
            Headline sentiment, −10 to +10
          </text>
          {ySentiment.ticks(5).map(tick => (
            <g key={tick} transform={`translate(0,${ySentiment(tick)})`}>
              <line x1={left} x2={right} stroke={tick === 0 ? CHART.zero : CHART.grid} />
              <text x={left - 8} dy="0.32em" textAnchor="end">
                {format('+d')(tick).replace('+0', '0')}
              </text>
            </g>
          ))}

          <text x={0} y={INTEREST.titleY} style={{ fontWeight: 600 }}>
            Search interest, % of own highest year
          </text>
          {[0, 50, 100].map(tick => (
            <g key={tick} transform={`translate(0,${yInterest(tick)})`}>
              <line x1={left} x2={right} stroke={tick === 0 ? CHART.zero : CHART.grid} />
              <text x={left - 8} dy="0.32em" textAnchor="end">
                {tick}%
              </text>
            </g>
          ))}
          {x.ticks(compact ? 4 : 8).map(tick => (
            <text key={tick} x={x(tick)} y={TICK_Y} textAnchor="middle">
              {formatTick(tick)}
            </text>
          ))}

          {[SENTIMENT, INTEREST].map(({ top, bottom }) => (
            <line key={top} x1={x(activeYear)} x2={x(activeYear)} y1={top} y2={bottom} stroke="#3d2a1d" strokeDasharray="3 3" />
          ))}
          {/* In reverse, so the first person's circles are drawn over the second person's squares. */}
          {[...people].reverse().map(({ id, style, years, active, sentiment }) => (
            <g key={id} className="person">
              <path d={sentimentLine(years) ?? ''} fill="none" stroke={style.color} strokeWidth={2} strokeDasharray={style.dash} strokeLinejoin="round" />
              <path d={interestLine(years) ?? ''} fill="none" stroke={style.color} strokeWidth={2} strokeDasharray={style.dash} strokeLinejoin="round" />
              {sentiment.map(point => (
                <PersonMarker
                  key={point.year}
                  style={style}
                  x={x(point.year)}
                  y={ySentiment(toDisplayScale(point.average))}
                  radius={point.year === activeYear ? 6 : compact ? 3 : 4}
                />
              ))}
              {active.share !== undefined && <PersonMarker style={style} x={x(activeYear)} y={yInterest(active.share)} radius={4} />}
            </g>
          ))}
        </ChartSvg>
      </Box>

      <Box data-testid="year-details" sx={{ mt: 1.5, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
        <Typography sx={{ fontWeight: 600 }}>{activeYear}</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2, mt: 1 }}>
          {people.map(({ id, name, style, active }) => {
            const note = active.sentiment && wrongPersonNote(active.sentiment);
            return (
              <Box key={id} sx={{ typography: 'body2', minHeight: { xs: 146, md: 106 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600 }}>
                  <PersonKey style={style} />
                  {name}
                </Box>
                <div>
                  Sentiment <strong>{sentimentText(active)}</strong>
                </div>
                <div>
                  Interest <strong>{interestText(active)}</strong>
                  {active.interest !== undefined && ` (${formatIndex(active.interest)} on their own scale)`}
                </div>
                {active.sentiment ? (
                  <div>
                    Strongest headline:{' '}
                    <Link href={active.sentiment.link} target="_blank" rel="noopener noreferrer">
                      {active.sentiment.title}
                    </Link>
                    {note && ` (${note})`}
                  </div>
                ) : (
                  <div>No headlines were found for this year.</div>
                )}
              </Box>
            );
          })}
        </Box>
      </Box>

      <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary', maxWidth: '80ch' }}>
        Select a year by clicking, tapping or using the arrow keys. Sentiment uses the same scale for both people. Interest
        does not: Google Trends scales each person to their own peak, so the lower panel shows when interest rose and fell,
        not who was searched for more. A year at 0% means Google Trends had little or no data for it, not that nobody
        searched. Data ends in April 2025.
      </Typography>
    </>
  );
};

export default CompareChart;
