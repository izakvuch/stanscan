import { PAGE, PEOPLE } from '../colors';

/** How each person in a comparison is drawn. The line and marker differ too, so colour is never the only difference. */
export const PERSON_STYLES = [
  { color: PEOPLE.first, dash: undefined, line: 'solid line', marker: 'circle' },
  { color: PEOPLE.second, dash: '6 4', line: 'dashed line', marker: 'square' },
] as const;

export type PersonStyle = (typeof PERSON_STYLES)[number];

/**
 * A marker centred on x, y. The circle is solid and the square is hollow and slightly larger, so when both people have
 * the same value the circle shows inside the square. Draw the square first.
 */
export const PersonMarker = ({ style, x, y, radius }: { style: PersonStyle; x: number; y: number; radius: number }) =>
  style.marker === 'circle' ? (
    <circle cx={x} cy={y} r={radius} fill={style.color} stroke={PAGE.paper} />
  ) : (
    <rect x={x - radius} y={y - radius} width={radius * 2} height={radius * 2} fill={PAGE.paper} stroke={style.color} strokeWidth={2} />
  );

/** The line and marker used for a person, to put beside their name. */
const PersonKey = ({ style, scale = 1 }: { style: PersonStyle; scale?: number }) => (
  <svg width={36 * scale} height={12 * scale} viewBox="0 0 36 12" aria-hidden style={{ flexShrink: 0 }}>
    <line x1="1" x2="35" y1="6" y2="6" stroke={style.color} strokeWidth="2" strokeDasharray={style.dash} />
    <PersonMarker style={style} x={18} y={6} radius={4} />
  </svg>
);

export default PersonKey;
