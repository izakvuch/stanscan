import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { line, range, scaleLinear } from 'd3';
import { CHART, gradeColor, PAGE, SERIES } from '../src/colors';
import PersonKey, { PERSON_STYLES, PersonMarker } from '../src/components/PersonKey';
import type { Celebrity, SentimentPoint } from '../src/types/Celebrity';
import { toDisplayScale } from '../src/utils/format';
import { computeGrade } from '../src/utils/grade';
import { selectCardHeadline } from '../src/utils/headlines';
import { describeStanding } from '../src/utils/percentile';

/** The size link previews are designed for. */
export const CARD = { width: 1200, height: 630 };

const FIRST_YEAR = 2004;
const LAST_YEAR = 2025;
const PADDING = 56;

/** The cards are drawn by satori, which lays out plain divs with inline flexbox styles. */
const Box = ({ children, ...style }: CSSProperties & { children?: ReactNode }) => <div style={{ display: 'flex', boxSizing: 'border-box', ...style }}>{children}</div>;

const Frame = ({ children }: { children: ReactNode }) => (
  <Box
    width={CARD.width}
    height={CARD.height}
    padding={PADDING}
    paddingTop={36}
    paddingBottom={30}
    flexDirection="column"
    justifyContent="space-between"
    background={PAGE.paper}
    borderBottom={`14px solid ${SERIES.interest}`}
    color={PAGE.text}
    fontFamily="Poppins"
    fontSize={27}
    lineHeight={1.35}
  >
    {children}
  </Box>
);

const Brand = ({ logo }: { logo: string }) => (
  <Box alignItems="center" flexShrink={0} fontSize={30} fontWeight={600}>
    <img src={logo} width={64} height={64} alt="" style={{ marginRight: 12 }} />
    StanScan.ai
  </Box>
);

const GradeCircle = ({ points, size }: { points: SentimentPoint[]; size: number }) => {
  const letter = computeGrade(points)?.letter;
  return (
    <Box
      width={size}
      height={size}
      flexShrink={0}
      alignItems="center"
      justifyContent="center"
      borderRadius={size}
      background={letter ? gradeColor(letter) : PAGE.muted}
      color="#fff"
      fontSize={size * (letter ? 0.42 : 0.3)}
      fontWeight={600}
    >
      {letter ?? 'N/A'}
    </Box>
  );
};

const scoreText = (points: SentimentPoint[]) => {
  const grade = computeGrade(points);
  return grade ? `${grade.score} out of 100` : 'no headlines to grade';
};

interface Series {
  points: SentimentPoint[];
  color: string;
  dash?: string;
  marker: (x: number, y: number) => ReactElement;
}

/** Headline sentiment by year. Years without headlines leave a gap, as in the app. */
const SentimentChart = ({ series, height }: { series: Series[]; height: number }) => {
  const width = CARD.width - 2 * PADDING;
  const [left, right, top, bottom] = [64, width - 12, 12, height - 38];
  const x = scaleLinear([FIRST_YEAR, LAST_YEAR], [left, right]);
  const y = scaleLinear([-10, 10], [bottom, top]);
  const path = line<SentimentPoint | undefined>()
    .defined(point => !!point)
    .x(point => x(point!.year))
    .y(point => y(toDisplayScale(point!.average)));
  const label = { position: 'absolute', fontSize: 24, lineHeight: 1, color: PAGE.muted } as const;

  return (
    <Box position="relative" width={width} height={height}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {[-10, 0, 10].map(tick => (
          <line key={tick} x1={left} x2={right} y1={y(tick)} y2={y(tick)} stroke={tick === 0 ? CHART.zero : CHART.grid} strokeWidth={2} />
        ))}
        {series.map(({ points, color, dash }) => (
          <path
            key={color}
            d={path(range(FIRST_YEAR, LAST_YEAR + 1).map(year => points.find(point => point.year === year))) ?? ''}
            fill="none"
            stroke={color}
            strokeWidth={4}
            strokeDasharray={dash}
            strokeLinejoin="round"
          />
        ))}
        {series.flatMap(({ points, marker }) => points.map(point => marker(x(point.year), y(toDisplayScale(point.average)))))}
      </svg>
      {[
        [10, '+10'],
        [0, '0'],
        [-10, '−10'],
      ].map(([tick, text]) => (
        <Box key={text} {...label} left={0} top={y(Number(tick)) - 12} width={left - 14} justifyContent="flex-end">
          {text}
        </Box>
      ))}
      {[2004, 2008, 2012, 2016, 2020, 2024].map(year => (
        <Box key={year} {...label} left={x(year) - 40} top={height - 22} width={80} justifyContent="center">
          {String(year)}
        </Box>
      ))}
    </Box>
  );
};

export const profileCard = (person: Celebrity, everyone: Celebrity[], logo: string) => {
  const { name, sentiment } = person;
  const headline = selectCardHeadline(name, sentiment);
  return (
    <Frame>
      <Box justifyContent="space-between" alignItems="center">
        <Box flexDirection="column">
          <Box fontSize={68} fontWeight={600} lineHeight={1.15}>
            {name}
          </Box>
          <Box color={PAGE.muted} marginTop={6}>
            {[`Headline sentiment: ${scoreText(sentiment)}`, describeStanding(person, everyone)].filter(Boolean).join('. ')}
          </Box>
        </Box>
        <GradeCircle points={sentiment} size={132} />
      </Box>
      <Box flexDirection="column">
        <Box fontWeight={600} marginBottom={6}>
          By year, from −10 (very negative) to +10 (very positive)
        </Box>
        <SentimentChart
          height={208}
          series={[
            {
              points: sentiment,
              color: SERIES.sentiment,
              marker: (cx, cy) => <circle cx={cx} cy={cy} r={8} fill={SERIES.sentiment} stroke={PAGE.paper} strokeWidth={2} />,
            },
          ]}
        />
      </Box>
      <Box justifyContent="space-between" alignItems="center" height={106}>
        <Box flexDirection="column" flexGrow={1} flexBasis={0} marginRight={40}>
          {headline && (
            <>
              <Box color={PAGE.muted} fontSize={24}>
                {headline.label}
              </Box>
              <Box>{headline.title}</Box>
            </>
          )}
        </Box>
        <Brand logo={logo} />
      </Box>
    </Frame>
  );
};

export const comparisonCard = (pair: [Celebrity, Celebrity], logo: string) => (
  <Frame>
    <Box justifyContent="space-between">
      {pair.map(({ id, name, sentiment }, index) => (
        <Box key={id} width={524}>
          <GradeCircle points={sentiment} size={116} />
          <Box flexDirection="column" flexGrow={1} flexBasis={0} marginLeft={24}>
            <PersonKey style={PERSON_STYLES[index]} scale={2} />
            <Box fontSize={38} fontWeight={600} lineHeight={1.15} marginTop={6}>
              {name}
            </Box>
            <Box color={PAGE.muted}>{scoreText(sentiment)}</Box>
          </Box>
        </Box>
      ))}
    </Box>
    <SentimentChart
      height={270}
      // The second person first, so the first person's circles are drawn over the second person's squares.
      series={[1, 0].map(index => {
        const style = PERSON_STYLES[index];
        return {
          points: pair[index].sentiment,
          color: style.color,
          dash: style.dash && '12 8',
          marker: (x, y) => PersonMarker({ style, x, y, radius: 8 }),
        };
      })}
    />
    <Box justifyContent="space-between" alignItems="center">
      <Box flexDirection="column">
        <Box fontWeight={600}>Headline sentiment by year</Box>
        <Box color={PAGE.muted}>−10 very negative, +10 very positive</Box>
      </Box>
      <Brand logo={logo} />
    </Box>
  </Frame>
);

export const homeCard = (logo: string) => (
  <Frame>
    <Box flexGrow={1} alignItems="center">
      <img src={logo} width={400} height={400} alt="" style={{ marginRight: 48 }} />
      <Box flexDirection="column" flexGrow={1} flexBasis={0}>
        <Box fontSize={84} fontWeight={600} lineHeight={1.1}>
          StanScan.ai
        </Box>
        <Box fontSize={36} marginTop={16}>
          Headline sentiment and search interest for 50 public figures
        </Box>
        <Box fontSize={28} marginTop={20} color={PAGE.muted}>
          2004 to April 2025
        </Box>
      </Box>
    </Box>
  </Frame>
);
