import { useLayoutEffect, useRef, useState } from 'react';

/** The width of the element the ref is on, kept up to date as the page resizes. */
export const useChartWidth = () => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);

  // Measure before the first paint so the chart never appears at the wrong size.
  useLayoutEffect(() => {
    if (!frameRef.current) return;
    setWidth(width => frameRef.current?.clientWidth || width);
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(frameRef.current);
    return () => observer.disconnect();
  }, []);

  return { frameRef, width };
};
