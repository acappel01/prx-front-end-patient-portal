/**
 * A small line of past values for a tile: no axes, no labels, the normal range
 * as a faint band and the latest value ringed. Decorative: the tile beside it
 * already says the value, its flag and its date in words, so it is hidden from
 * screen readers. Colours are the theme's CSS variables, like TrendChart.
 *
 * @param {object} props
 * @param {Array<{at: string, value: number}>} props.points  oldest first
 * @param {number|null} [props.low]   normal range, either end may be open
 * @param {number|null} [props.high]
 */

const WIDTH = 120;
const HEIGHT = 32;
const PAD = 3;

export default function Sparkline({ points, low = null, high = null }) {
  const placed = points
    .map((point) => ({ time: Date.parse(point.at), value: point.value }))
    .filter((point) => !Number.isNaN(point.time) && typeof point.value === 'number');

  if (placed.length < 2) return null;

  const edges = [low, high].filter((edge) => typeof edge === 'number');
  const values = [...placed.map((point) => point.value), ...edges];
  let bottom = Math.min(...values);
  let top = Math.max(...values);

  if (top - bottom < 1e-9) {
    bottom -= 1;
    top += 1;
  }

  const first = placed[0].time;
  const span = placed.at(-1).time - first || 1;
  const x = (time) => PAD + ((time - first) / span) * (WIDTH - PAD * 2);
  const y = (value) => PAD + ((top - value) / (top - bottom)) * (HEIGHT - PAD * 2);
  const latest = placed.at(-1);

  return (
    <svg className="prx-spark" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" focusable="false" preserveAspectRatio="none">
      {edges.length > 0 ? (
        <rect
          className="prx-spark__band"
          x={0}
          width={WIDTH}
          y={typeof high === 'number' ? y(high) : 0}
          height={(typeof low === 'number' ? y(low) : HEIGHT) - (typeof high === 'number' ? y(high) : 0)}
        />
      ) : null}
      <polyline className="prx-spark__line" points={placed.map((point) => `${x(point.time)},${y(point.value)}`).join(' ')} />
      {/* Stretched to the tile's width, so a circle would draw as an oval. A
          zero-length line with a round cap and a non-scaling stroke stays round. */}
      <line className="prx-spark__dot" x1={x(latest.time)} x2={x(latest.time)} y1={y(latest.value)} y2={y(latest.value)} />
    </svg>
  );
}
