import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import type { Celebrity } from '../types/Celebrity';
import { ADJUSTMENT, gradeBreakdown, WEIGHTS, type GradePart } from '../utils/grade';
import { ADJUSTMENT_COLOR, ADJUSTMENT_LABEL, formatPoints, PART_LABELS, PointsBar } from './GradeBreakdown';
import PersonKey, { PERSON_STYLES } from './PersonKey';

const Points = ({ value, max, color }: { value: number; max: number; color: string }) => (
  <>
    <strong>{formatPoints(value)}</strong>
    <PointsBar value={value} max={max} color={color} />
  </>
);

/** The points each part of the formula gives two people, in one table. */
const CompareBreakdown = ({ pair }: { pair: [Celebrity, Celebrity] }) => {
  const people = pair.map((person, index) => ({ person, style: PERSON_STYLES[index], breakdown: gradeBreakdown(person.sentiment) }));
  if (people.every(({ breakdown }) => !breakdown)) {
    return <Typography sx={{ color: 'text.secondary' }}>Neither person has headlines to grade.</Typography>;
  }

  const row = (key: string, label: ReactNode, cell: (person: (typeof people)[number]) => ReactNode) => (
    <tr key={key} role="row">
      <th scope="row" role="rowheader">
        {label}
      </th>
      {people.map(entry => (
        <td key={entry.person.id} role="cell">
          {entry.breakdown ? cell(entry) : 'No grade'}
        </td>
      ))}
    </tr>
  );

  return (
    // On a phone each row becomes a grid, with the label above the two values. Browsers then drop the built-in table
    // roles, so they are written out.
    <Box
      component="table"
      role="table"
      sx={{
        width: '100%',
        display: { xs: 'block', sm: 'table' },
        tableLayout: 'fixed',
        borderCollapse: 'collapse',
        typography: 'body2',
        fontVariantNumeric: 'tabular-nums',
        '& thead, & tbody': { display: { xs: 'block', sm: 'table-row-group' } },
        '& tr': {
          display: { xs: 'grid', sm: 'table-row' },
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          columnGap: 2,
          rowGap: 0.5,
          py: 1,
          borderBottom: 1,
          borderColor: 'divider',
        },
        '& tbody tr:last-of-type': { fontWeight: 600, borderBottom: 0 },
        '& th, & td': { p: 0, py: { sm: 1 }, pr: { sm: 3 }, textAlign: 'left', verticalAlign: 'top' },
        '& thead th': { fontWeight: 600, verticalAlign: 'bottom' },
        '& tbody th': { fontWeight: 'inherit', gridColumn: '1 / -1' },
      }}
    >
      <thead role="rowgroup">
        <tr role="row">
          <Box component="th" scope="col" role="columnheader" sx={{ width: { sm: '34%', md: '20rem' }, gridColumn: '1 / -1' }}>
            Part of the grade
          </Box>
          {people.map(({ person, style }) => (
            <th key={person.id} scope="col" role="columnheader">
              <PersonKey style={style} />
              <div>{person.name}</div>
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {(Object.keys(WEIGHTS) as GradePart[]).map(part =>
          row(
            part,
            <>
              {PART_LABELS[part]}{' '}
              <Box component="span" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
                (out of {WEIGHTS[part] * 100})
              </Box>
            </>,
            ({ breakdown, style }) => {
              const { points, max } = breakdown!.parts.find(entry => entry.part === part)!;
              return <Points value={points} max={max} color={style.color} />;
            }
          )
        )}
        {row('adjustment', ADJUSTMENT_LABEL, () => (
          <Points value={ADJUSTMENT} max={ADJUSTMENT} color={ADJUSTMENT_COLOR} />
        ))}
        {row('total', 'Total out of 100', ({ breakdown }) => `${formatPoints(breakdown!.total)}, ${breakdown!.letter}`)}
      </tbody>
    </Box>
  );
};

export default CompareBreakdown;
