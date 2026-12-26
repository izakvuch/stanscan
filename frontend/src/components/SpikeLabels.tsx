import { Box, ButtonBase, Typography } from '@mui/material';
import { MAX_SPIKES, type Spike } from '../utils/spikes';

interface SpikeLabelsProps {
  spikes: Spike[];
  selectedYear: number;
  onSelect: (year: number) => void;
  /** Side by side when there is room, stacked when there is not. */
  sideBySide: boolean;
}

/** The headlines behind the numbered markers on the chart. Each is a button that selects its year. */
const SpikeLabels = ({ spikes, selectedYear, onSelect, sideBySide }: SpikeLabelsProps) => (
  <Box sx={{ mt: 2.5 }}>
    <Typography component="h3" variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
      Biggest swings with a matching headline
    </Typography>
    <Box
      component="ol"
      sx={{
        m: 0,
        p: 0,
        listStyle: 'none',
        display: 'grid',
        gridTemplateColumns: sideBySide ? `repeat(${MAX_SPIKES}, minmax(0, 1fr))` : 'minmax(0, 1fr)',
        columnGap: 3,
        rowGap: 0.5,
      }}
    >
      {spikes.map(({ point, change, cautions }, index) => (
        <li key={point.year}>
          <ButtonBase
            onClick={() => onSelect(point.year)}
            aria-pressed={point.year === selectedYear}
            sx={{
              width: '100%',
              justifyContent: 'flex-start',
              alignItems: 'flex-start',
              gap: 1.25,
              py: 0.75,
              borderRadius: 1,
              textAlign: 'left',
              typography: 'body2',
              '&:hover .headline, &[aria-pressed="true"] .headline': { textDecoration: 'underline', textUnderlineOffset: 3 },
              '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' },
            }}
          >
            <Box
              component="span"
              aria-hidden
              sx={{
                width: 20,
                height: 20,
                flexShrink: 0,
                display: 'grid',
                placeItems: 'center',
                borderRadius: '50%',
                bgcolor: 'text.primary',
                color: 'background.paper',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {index + 1}
            </Box>
            <span>
              <strong>
                {point.year}: {change > 0 ? 'up' : 'down'} {Math.abs(change).toFixed(1)}
              </strong>{' '}
              <Box component="span" className="headline" sx={{ display: 'block' }}>
                {point.title}
              </Box>{' '}
              {cautions.length > 0 && (
                <Box component="span" sx={{ display: 'block', color: 'text.secondary' }}>
                  {cautions.join(', ')}
                </Box>
              )}
            </span>
          </ButtonBase>
        </li>
      ))}
    </Box>
  </Box>
);

export default SpikeLabels;
