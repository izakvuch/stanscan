import { useState, type KeyboardEvent, type MouseEvent } from 'react';
import type { ScaleLinear } from 'd3';

/** Lets someone pick a year on a chart by mouse, touch or keyboard. */
export const useYearSelection = (firstYear: number, lastYear: number, initialYear: number) => {
  const [selectedYear, setSelectedYear] = useState(initialYear);
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);
  const activeYear = hoveredYear ?? selectedYear;

  const clampYear = (year: number) => Math.max(firstYear, Math.min(lastYear, year));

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

  /** Props that turn the chart's svg into a slider over the years. `x` is its year scale. */
  const sliderProps = (x: ScaleLinear<number, number>) => {
    const yearAt = (event: MouseEvent<SVGSVGElement>) =>
      clampYear(Math.round(x.invert(event.clientX - event.currentTarget.getBoundingClientRect().left)));
    return {
      role: 'slider',
      tabIndex: 0,
      'aria-valuemin': firstYear,
      'aria-valuemax': lastYear,
      'aria-valuenow': activeYear,
      onKeyDown: handleKeyDown,
      onClick: (event: MouseEvent<SVGSVGElement>) => selectYear(yearAt(event)),
      onMouseMove: (event: MouseEvent<SVGSVGElement>) => setHoveredYear(yearAt(event)),
      onMouseLeave: () => setHoveredYear(null),
    };
  };

  return { selectedYear, activeYear, selectYear, sliderProps };
};
