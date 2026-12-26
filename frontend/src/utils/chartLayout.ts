const PLOT_HEIGHT = 258;
const COMPACT_WIDTH = 520;
/** Below this, three spike labels side by side would be too narrow to read. */
const LABELS_ABOVE_WIDTH = 720;

/** The numbered markers on spikes: their size, and how far they sit above or below the point. */
export const MARKER = { radius: 8, offset: 17 };

/** Sizes for a chart `width` wide. With spikes, it leaves room for markers above and below the plot. */
export const chartLayout = (width: number, hasSpikes: boolean) => {
  const compact = width < COMPACT_WIDTH;
  const left = compact ? 30 : 60;
  const top = hasSpikes ? 28 : 12;
  const bottom = top + PLOT_HEIGHT;
  const tickY = bottom + (hasSpikes ? 38 : 20);
  return { compact, labelsAbove: width >= LABELS_ABOVE_WIDTH, left, right: width - left, top, bottom, tickY, height: tickY + 10 };
};
