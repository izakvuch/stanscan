import { useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { area, format, line, max, range, scaleLinear } from 'd3';
import { Box, Link, styled, Typography } from '@mui/material';
import { SERIES } from '../theme';
import type { Celebrity } from '../types/Celebrity';
import { chartLayout, MARKER } from '../utils/chartLayout';
import { formatSentiment, toDisplayScale } from '../utils/format';
import { wrongPersonNote } from '../utils/headlines';
import { MIN_CHANGE, selectSpikes } from '../utils/spikes';
import SpikeLabels from './SpikeLabels';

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

  const spikes = selectSpikes(name, sentiment);
  const { compact, labelsAbove, left, right, top, bottom, tickY, height } = chartLayout(width, spikes.length > 0);

  const x = scaleLinear([firstYear, lastYear], [left, right]);
  const ySentiment = scaleLinear([-10, 10], [bottom, top]);
  const topInterest = Math.min(100, Math.max(10, (max(trends, point => point.interest) ?? 0) * 1.2));
  const yInterest = scaleLinear([0, topInterest], [bottom, top]).nice();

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
  const personNote = active.sentiment && wrongPersonNote(active.sentiment);
  const interestText = active.interest ? formatInterest(active.interest.interest) : 'no data';

  const spikeLabels = spikes.length > 0 && (
    <SpikeLabels spikes={spikes} selectedYear={selectedYear} onSelect={selectYear} sideBySide={labelsAbove} />
  );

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

      {labelsAbove && spikeLabels}
      <Box ref={frameRef} sx={{ height, overflow: 'hidden' }}>
        <ChartSvg
          width={width}
          height={height}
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
              <line x1={left} x2={right} stroke={tick === 0 ? '#8a6b52' : '#efdfc0'} />
              <text x={left - 8} dy="0.32em" textAnchor="end">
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
            <text key={tick} x={x(tick)} y={tickY} textAnchor="middle">
              {formatTick(tick)}
            </text>
          ))}
          {!compact && (
            <>
              <text transform={`translate(16,${(top + bottom) / 2}) rotate(-90)`} textAnchor="middle">
                Headline sentiment
              </text>
              <text transform={`translate(${width - 14},${(top + bottom) / 2}) rotate(90)`} textAnchor="middle">
                Google Trends interest
              </text>
            </>
          )}

          <path d={interestArea(years) ?? ''} fill={SERIES.interest} fillOpacity={0.2} />
          <path d={interestArea.lineY1()(years) ?? ''} fill="none" stroke={SERIES.interest} strokeWidth={2} />
          <path d={sentimentLine(years) ?? ''} fill="none" stroke={SERIES.sentiment} strokeWidth={2} strokeLinejoin="round" />

          <line x1={x(active.year)} x2={x(active.year)} y1={top} y2={bottom} stroke="#3d2a1d" strokeDasharray="3 3" />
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
          {spikes.map(({ point, change }, index) => (
            <g
              key={point.year}
              className="spike-marker"
              pointerEvents="none"
              transform={`translate(${x(point.year)},${ySentiment(toDisplayScale(point.average)) - Math.sign(change) * MARKER.offset})`}
            >
              <circle r={MARKER.radius} fill="#3d2a1d" stroke="#fff9e8" />
              <text textAnchor="middle" dy="0.35em" style={{ fill: '#fff9e8', fontSize: 11, fontWeight: 600 }}>
                {index + 1}
              </text>
            </g>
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
              {personNote && ` (${personNote})`}
            </>
          ) : (
            'No headlines were found for this year.'
          )}
        </Typography>
      </Box>

      {!labelsAbove && spikeLabels}

      <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary', maxWidth: '80ch' }}>
        Select a year by clicking, tapping or using the arrow keys. The two axes have different scales, so where the lines
        cross means nothing. Interest is relative to each person’s own peak, so it can’t be compared between people. Data
        ends in April 2025.
        {spikes.length > 0 &&
          ` The numbered swings are changes of at least ${MIN_CHANGE} points from one year to the next, where the strongest headline names the person and points the same way.`}
      </Typography>
    </>
  );
};

export default TrendGraph;
