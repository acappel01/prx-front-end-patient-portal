import Sparkline from '@/components/charts/Sparkline';
import LabFlag from '@/components/labs/LabFlag';
import { calendarDate } from '@/lib/format';
import { formatValue } from '@/lib/labs';

/**
 * The admin's featured lab values as tiles: name, latest value, its flag in
 * words, the date, and a small line of past values against the normal range.
 * Used by Lab results ("Your key values") and Health, so the two never draw
 * the same value two ways.
 *
 * @param {object} props
 * @param {Array<{label: string, key: string, severity: string, direction?: string, latest: object, series?: Array<object>, ref_low?: number|null, ref_high?: number|null}>} props.tiles
 * @param {(tile: object) => string} props.href  where a tile opens
 * @param {string} props.title
 * @param {string} props.id  heading id
 */
export default function LabTiles({ tiles, href, title, id }) {
  if (!tiles || tiles.length === 0) return null;

  return (
    <section aria-labelledby={id}>
      <h2 className="prx-section-title" id={id}>
        {title}
      </h2>
      <ul className="prx-tiles">
        {tiles.map((tile) => (
          <li key={tile.key}>
            <a className={`prx-tile prx-tile--${tile.severity}`} href={href(tile)}>
              <span className="prx-tile__label">{tile.label}</span>
              <span className="prx-tile__value">{formatValue(tile.latest)}</span>
              <Sparkline
                points={(tile.series ?? []).filter((point) => typeof point.numeric === 'number').map((point) => ({ at: point.at, value: point.numeric }))}
                low={tile.ref_low ?? null}
                high={tile.ref_high ?? null}
              />
              <LabFlag severity={tile.severity} direction={tile.direction} />
              <span className="prx-tile__date prx-muted">{calendarDate(tile.latest?.at)}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
