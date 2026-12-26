import { alpha, Box, Typography } from '@mui/material';
import { format } from 'd3';
import { CHART, SERIES } from '../colors';
import { ADJUSTMENT, RECENT_POINTS, WEIGHTS, type GradeBreakdown as Breakdown, type GradePart } from '../utils/grade';

export const formatPoints = format('.1f');
/** The heaviest part fills the row, so every bar uses the same length per point. */
const LONGEST = Math.max(...Object.values(WEIGHTS)) * 100;

export const PART_LABELS: Record<GradePart, string> = {
  recent: `Average of the last ${RECENT_POINTS} years with headlines`,
  overall: 'Average of all years',
  trend: 'Change from first to last year',
  volatility: 'Steadiness from year to year',
  extremeness: 'Strongest single headline',
};

export const ADJUSTMENT_LABEL = 'Added to everyone’s grade';
export const ADJUSTMENT_COLOR = CHART.zero;

/** A bar `value` points long on a track `max` points long. */
export const PointsBar = ({ value, max, color }: { value: number; max: number; color: string }) => (
  <Box aria-hidden sx={{ width: `${(max / LONGEST) * 100}%`, height: 10, borderRadius: 0.5, overflow: 'hidden', bgcolor: alpha(color, 0.16) }}>
    <Box sx={{ width: `${(value / max) * 100}%`, height: '100%', borderRadius: 0.5, bgcolor: color }} />
  </Box>
);

const Row = ({ label, value, max, color }: { label: string; value: number; max?: number; color: string }) => (
  <Box
    component="li"
    sx={{
      display: 'grid',
      gridTemplateColumns: { xs: 'minmax(0, 1fr) auto', md: '20rem minmax(0, 1fr) 6rem' },
      gridTemplateAreas: { xs: '"label value" "bar bar"', md: '"label bar value"' },
      alignItems: 'center',
      columnGap: 2,
      rowGap: 0.5,
    }}
  >
    <Box component="span" sx={{ gridArea: 'label' }}>
      {label}
    </Box>
    <Box sx={{ gridArea: 'bar' }}>
      <PointsBar value={value} max={max ?? value} color={color} />
    </Box>
    <Box component="span" sx={{ gridArea: 'value', textAlign: 'right', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
      <strong>{max ? formatPoints(value) : `+${formatPoints(value)}`}</strong>
      {max && ` of ${max}`}
    </Box>
  </Box>
);

/** Shows how many points each part of the formula gives this person. */
const GradeBreakdown = ({ breakdown }: { breakdown: Breakdown }) => (
  <Box sx={{ mt: 3, pt: 2.5, borderTop: 1, borderColor: 'divider' }}>
    <Typography variant="h2" sx={{ mb: 1.5 }}>
      Where the {breakdown.letter} comes from
    </Typography>
    <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: { xs: 1.5, md: 1 }, typography: 'body2' }}>
      {breakdown.parts.map(({ part, points: value, max }) => (
        <Row key={part} label={PART_LABELS[part]} value={value} max={max} color={SERIES.sentiment} />
      ))}
      <Row label={ADJUSTMENT_LABEL} value={ADJUSTMENT} color={ADJUSTMENT_COLOR} />
    </Box>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mt: 1.5, pt: 1.5, borderTop: 1, borderColor: 'divider', fontWeight: 600 }}>
      <span>Total, which is {/^[AF]/.test(breakdown.letter) ? 'an' : 'a'} {breakdown.letter}</span>
      <Box component="span" sx={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
        {formatPoints(breakdown.total)} of 100
      </Box>
    </Box>
  </Box>
);

export default GradeBreakdown;
