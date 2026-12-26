import { useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { area, format, line, max, range, scaleLinear } from 'd3';
import { Box, Link, styled, Typography } from '@mui/material';
import { SERIES } from '../theme';
import type { Celebrity } from '../types/Celebrity';
import { formatSentiment, toDisplayScale } from '../utils/format';

const HEIGHT = 300;
const COMPACT_WIDTH = 520;
const formatTick = format('d');
const formatInterest = format('.1f');

const ChartSvg = styled('svg')(({ theme }) => ({
  display: 'block',
  cursor: 'pointer',
  fontSize: 12,
  borderRadius: 4,
  '& text': { fill: theme.palette.text.secondary },
  '&:focus-visible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: -2 },
}));

const TrendGraph = ({ celebrity }: { celebrity: Celebrity }) => {
  const { name, trends, sentiment } = celebrity;
  const frameRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);

  const dataYears = [...trends, ...sentiment].map(({ year }) => year);
  const firstYear = Math.min(...dataYears);
  const lastYear = Math.max(...dataYears);
  const [selectedYear, setSelectedYear] = useState(sentiment.length > 0 ? Math.max(...sentiment.map(({ year }) => year)) : lastYear);
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);

  // Measure before the first paint so the chart never appears at the wrong size.
  useLayoutEffect(() => {
    if (!frameRef.current) return;
    setWidth(width => frameRef.current?.clientWidth || width);
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(frameRef.current);
    return () => observer.disconnect();
  }, []);

  if (dataYears.length === 0) {
    return <Typography sx={{ color: 'text.secondary' }}>There is no chart data for {name}.</Typography>;
  }

  // One entry per year, so a year without headlines leaves a gap instead of a line drawn across it.
  const years = range(firstYear, lastYear + 1).map(year => ({
    year,
    interest: trends.find(point => point.year === year),
    sentiment: sentiment.find(point => point.year === year),
  }));
  const active = years[(hoveredYear ?? selectedYear) - firstYear];

  const compact = width < COMPACT_WIDTH;
  const margin = compact ? { top: 12, right: 30, bottom: 28, left: 30 } : { top: 12, right: 60, bottom: 30, left: 60 };
  const right = width - margin.right;
  const bottom = HEIGHT - margin.bottom;

  const x = scaleLinear([firstYear, lastYear], [margin.left, right]);
  const ySentiment = scaleLinear([-10, 10], [bottom, margin.top]);
  const topInterest = Math.min(100, Math.max(10, (max(trends, point => point.interest) ?? 0) * 1.2));
  const yInterest = scaleLinear([0, topInterest], [bottom, margin.top]).nice();

  const interestArea = area<(typeof years)[number]>()
    .defined(entry => !!entry.interest)
    .x(entry => x(entry.year))
    .y0(bottom)
    .y1(entry => yInterest(entry.interest!.interest));
  const sentimentLine = line<(typeof years)[number]>()
    .defined(entry => !!entry.sentiment)
    .x(entry => x(entry.year))
    .y(entry => ySentiment(toDisplayScale(entry.sentiment!.average)));

  const clampYear = (year: number) => Math.max(firstYear, Math.min(lastYear, year));
  const yearAt = (event: MouseEvent<SVGSVGElement>) =>
    clampYear(Math.round(x.invert(event.clientX - event.currentTarget.getBoundingClientRect().left)));

  // Clears the hover preview too: after a tap, browsers fire a mouse move but never a mouse leave.
  const selectYear = (year: number) => {
    setSelectedYear(clampYear(year));
    setHoveredYear(null);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const next = {
      ArrowLeft: selectedYear - 1,
      ArrowDown: selectedYear - 1,
      ArrowRight: selectedYear + 1,
      ArrowUp: selectedYear + 1,
      Home: firstYear,
      End: lastYear,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectYear(next);
  };

  const sentimentText = active.sentiment ? formatSentiment(active.sentiment.average) : 'no headlines';
  const interestText = active.interest ? formatInterest(active.interest.interest) : 'no data';

  return (
    <>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 3, rowGap: 0.5, mb: 1, typography: 'body2' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <svg width="20" height="12" aria-hidden>
            <line x1="0" x2="20" y1="6" y2="6" stroke={SERIES.sentiment} strokeWidth="2" />
            <circle cx="10" cy="6" r="4" fill={SERIES.sentiment} />
          </svg>
          Headline sentiment (left axis)
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <svg width="20" height="12" aria-hidden>
            <rect width="20" height="12" fill={SERIES.interest} fillOpacity="0.2" />
            <line x1="0" x2="20" y1="1" y2="1" stroke={SERIES.interest} strokeWidth="2" />
          </svg>
          Google Trends interest (right axis)
        </Box>
      </Box>

      <Box ref={frameRef} sx={{ height: HEIGHT, overflow: 'hidden' }}>
        <ChartSvg
          width={width}
          height={HEIGHT}
          role="slider"
          tabIndex={0}
          aria-label={`Year shown for ${name}`}
          aria-valuemin={firstYear}
          aria-valuemax={lastYear}
          aria-valuenow={active.year}
          aria-valuetext={`${active.year}: sentiment ${sentimentText}, interest ${interestText}`}
          onKeyDown={handleKeyDown}
          onClick={event => selectYear(yearAt(event))}
          onMouseMove={event => setHoveredYear(yearAt(event))}
          onMouseLeave={() => setHoveredYear(null)}
        >
          {ySentiment.ticks(5).map(tick => (
            <g key={tick} transform={`translate(0,${ySentiment(tick)})`}>
              <line x1={margin.left} x2={right} stroke={tick === 0 ? '#8a6b52' : '#efdfc0'} />
              <text x={margin.left - 8} dy="0.32em" textAnchor="end">
                {format('+d')(tick).replace('+0', '0')}
              </text>
            </g>
          ))}
          {yInterest.ticks(5).map(tick => (
            <text key={tick} x={right + 8} y={yInterest(tick)} dy="0.32em">
              {tick}
            </text>
          ))}
          {x.ticks(compact ? 4 : 8).map(tick => (
            <text key={tick} x={x(tick)} y={bottom + 20} textAnchor="middle">
              {formatTick(tick)}
            </text>
          ))}
          {!compact && (
            <>
              <text transform={`translate(16,${(margin.top + bottom) / 2}) rotate(-90)`} textAnchor="middle">
                Headline sentiment
              </text>
              <text transform={`translate(${width - 14},${(margin.top + bottom) / 2}) rotate(90)`} textAnchor="middle">
                Google Trends interest
              </text>
            </>
          )}

          <path d={interestArea(years) ?? ''} fill={SERIES.interest} fillOpacity={0.2} />
          <path d={interestArea.lineY1()(years) ?? ''} fill="none" stroke={SERIES.interest} strokeWidth={2} />
          <path d={sentimentLine(years) ?? ''} fill="none" stroke={SERIES.sentiment} strokeWidth={2} strokeLinejoin="round" />

          <line x1={x(active.year)} x2={x(active.year)} y1={margin.top} y2={bottom} stroke="#3d2a1d" strokeDasharray="3 3" />
          {active.interest && (
            <circle cx={x(active.year)} cy={yInterest(active.interest.interest)} r={5} fill={SERIES.interest} stroke="#fff9e8" strokeWidth={2} />
          )}
          {sentiment.map(point => (
            <circle
              key={point.year}
              className="sentiment-point"
              cx={x(point.year)}
              cy={ySentiment(toDisplayScale(point.average))}
              r={point.year === active.year ? 7 : compact ? 3.5 : 4.5}
              fill={SERIES.sentiment}
              stroke="#fff9e8"
              strokeWidth={compact ? 1 : 2}
            />
          ))}
        </ChartSvg>
      </Box>

      <Box data-testid="year-details" sx={{ mt: 1.5, p: 2, bgcolor: 'background.default', borderRadius: 1, minHeight: { xs: 172, sm: 100, md: 80 } }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 3 }}>
          <Typography sx={{ fontWeight: 600, width: { xs: '100%', sm: 'auto' } }}>{active.year}</Typography>
          <Typography>
            Sentiment <strong>{sentimentText}</strong>
          </Typography>
          <Typography>
            Interest <strong>{interestText}</strong>
          </Typography>
        </Box>
        <Typography variant="body2" sx={{ mt: 0.5 }}>
          {active.sentiment ? (
            <>
              Strongest headline:{' '}
              <Link href={active.sentiment.link} target="_blank" rel="noopener noreferrer">
                {active.sentiment.title}
              </Link>
            </>
          ) : (
            'No headlines were found for this year.'
          )}
        </Typography>
      </Box>

      <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary', maxWidth: '80ch' }}>
        Select a year by clicking, tapping or using the arrow keys. The two axes have different scales, so where the lines
        cross means nothing. Interest is relative to each person’s own peak, so it can’t be compared between people. Data
        ends in April 2025.
      </Typography>
    </>
  );
};

export default TrendGraph;
