import { redirect } from 'next/navigation';

import TrendChart from '@/components/charts/TrendChart';
import LabTiles from '@/components/labs/LabTiles';
import LinkRow, { LinkGroup } from '@/components/ui/LinkRow';
import LocalTime from '@/components/ui/LocalTime';
import Screen from '@/components/ui/Screen';
import { deploymentConfig } from '@/lib/adminApi';

export const dynamic = 'force-dynamic';

/**
 * Health — one mental model: my numbers over time.
 *
 * One call: the admin's `/patient/health/series` composes the chart series
 * (weight, BMI, blood pressure, heart rate, glucose), each chart's headline and
 * sentence, the goal, treatment starts on the weight line, the featured lab
 * tiles and the recent readings, so drawing the screen is never several
 * sequential fetches from a phone.
 *
 * The empty state ASKS for a reading rather than reporting its absence. A tile
 * that says "no data yet" spends prime space advertising that the product is
 * empty and never asks for the thing that would fill it.
 *
 * The readings list is also where the log form sends anyone whose save could
 * not be confirmed (a write can commit before an error — P0-7 did it on every
 * call), so every row has to be legible enough to answer "is the reading I just
 * took in here?". That is why it renders every measurement rather than only
 * weight, and why the timestamp is localised rather than left as a UTC ISO
 * string.
 *
 * The period is in the URL (`?period=all`), so the server renders it and a
 * shared link keeps it. A year is the default; "All time" is there for a patient
 * who has been in care longer — the history lives with the provider and is never
 * lost by choosing the shorter view.
 */

const PERIODS = [
  { key: '1year', label: 'Past year' },
  { key: 'all', label: 'All time' },
];

/**
 * Every headline and sentence comes from the admin (`summaries`), so the portal
 * and the mobile app say the same thing and neither works it out itself.
 */
function Charts({ data }) {
  const series = data?.series ?? {};
  const summaries = data?.summaries ?? {};
  const goal = data?.goal ?? {};
  const weight = series.weight ?? [];
  const bmi = series.bmi ?? [];
  const pressure = series.blood_pressure ?? [];
  const heart = series.heart_rate ?? [];
  const glucose = series.blood_glucose ?? [];

  return (
    <>
      {weight.length > 0 && summaries.weight ? (
        <TrendChart
          title="Weight"
          headline={summaries.weight.headline}
          lines={[{ label: 'Weight', points: weight }]}
          target={goal.weight != null ? { value: goal.weight, label: `Goal ${goal.weight}` } : null}
          markers={data?.markers ?? []}
          summary={summaries.weight.text}
        />
      ) : data?.period === '1year' && (data?.items ?? []).some((vital) => vital.weight != null) ? (
        // Weights exist, just none this year: point at them rather than asking
        // for a "first" reading the list below plainly shows they have taken.
        <p className="prx-stack__clear">
          No weight readings in the past year. <a href="/health?period=all">See all time</a>.
        </p>
      ) : (
        <div className="prx-stack__clear">
          <p>Log your weight and your progress line starts from today.</p>
        </div>
      )}

      {weight.length > 0 && goal.weight == null ? (
        <p className="prx-screen__action">
          <a href="/health/goal">Set a goal</a> and it will be drawn on your chart.
        </p>
      ) : null}

      {bmi.length > 0 && summaries.bmi ? (
        <TrendChart
          title="BMI"
          headline={summaries.bmi.headline}
          lines={[{ label: 'BMI', points: bmi }]}
          target={goal.bmi != null ? { value: goal.bmi, label: `At goal ${goal.bmi}` } : null}
          summary={summaries.bmi.text}
        />
      ) : weight.length > 0 && data?.height == null ? (
        <p className="prx-screen__action">
          <a href="/health/log?add=height">Add your height</a> and your BMI is charted from every weight you log.
        </p>
      ) : null}

      {pressure.length > 0 && summaries.blood_pressure ? (
        <TrendChart
          title="Blood pressure"
          headline={summaries.blood_pressure.headline}
          lines={[
            { label: 'Systolic', points: pressure.map((p) => ({ at: p.at, value: p.systolic })) },
            { label: 'Diastolic', tone: 'muted', points: pressure.map((p) => ({ at: p.at, value: p.diastolic })) },
          ]}
          summary={summaries.blood_pressure.text}
        />
      ) : null}

      {heart.length > 0 && summaries.heart_rate ? (
        <TrendChart title="Heart rate" headline={summaries.heart_rate.headline} lines={[{ label: 'Heart rate', points: heart }]} summary={summaries.heart_rate.text} />
      ) : null}

      {glucose.length > 0 && summaries.blood_glucose ? (
        <TrendChart
          title="Blood glucose"
          headline={summaries.blood_glucose.headline}
          lines={[{ label: 'Blood glucose', points: glucose }]}
          summary={summaries.blood_glucose.text}
        />
      ) : null}

      {data?.truncated ? (
        <p className="prx-muted">Charts show your most recent {data.readings_considered} readings.</p>
      ) : null}
    </>
  );
}

/**
 * Field names are the RESPONSE names. The provider's vitals endpoint takes
 * `weight_lbs` / `blood_pressure_systolic` in and returns `weight` /
 * `systolic_bp` out; reading the request's names here renders a blank row,
 * which is how this shipped once already.
 */
function measurements(vital) {
  const parts = [];

  if (vital.weight != null) parts.push(`${vital.weight} lbs`);

  // Blood pressure is one measurement written as two numbers. A lone half is
  // not a reading, so it is not rendered as one.
  if (vital.systolic_bp != null && vital.diastolic_bp != null) {
    parts.push(`${vital.systolic_bp}/${vital.diastolic_bp}`);
  }

  if (vital.heart_rate != null) parts.push(`${vital.heart_rate} bpm`);
  if (vital.blood_glucose != null) parts.push(`${vital.blood_glucose} mg/dL`);

  return parts;
}

export default async function HealthPage({ searchParams }) {
  const requested = (await searchParams)?.period;
  const period = PERIODS.some((p) => p.key === requested) ? requested : '1year';

  // The tab shows while tracking OR lab results is on. With tracking off,
  // Lab results is the whole tab.
  const modules = (await deploymentConfig())?.portal?.modules ?? {};
  if (modules.vitals === false) redirect('/health/labs');

  return (
    <>
      <Screen
        title="Your progress"
        path={`/patient/health/series?period=${period}`}
        empty="Add your first reading and your progress starts building from today."
        emptyAction={{ href: '/health/log', label: 'Log a reading' }}
        action={{ href: '/health/log', label: 'Log a reading' }}
      >
        {(rows, data) => (
          <>
            <nav className="prx-periods" aria-label="Period">
              {PERIODS.map((p) => (
                <a key={p.key} href={`/health?period=${p.key}`} aria-current={p.key === period ? 'page' : undefined}>
                  {p.label}
                </a>
              ))}
            </nav>

            <Charts data={data} />

            <LabTiles tiles={data?.labs ?? []} title="Key lab values" id="health-labs-title" href={(tile) => `/health/labs#b-${tile.key}`} />

            <h2 className="prx-section-title">Recent readings</h2>
            <ul className="prx-rows">
              {rows.map((vital) => {
                const parts = measurements(vital);

                return (
                  <li className="prx-row" key={vital.id}>
                    <span>
                      {/* A row with no recognised number still renders, and says
                          so. Dropping it would hide a reading the patient knows
                          they took — on the one screen they came to check. */}
                      {parts.length > 0 ? parts.join(' · ') : 'Reading recorded'}
                    </span>
                    <span className="prx-row__meta">
                      <LocalTime value={vital.created_at} />
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </Screen>

      {modules.labs !== false ? (
        <LinkGroup title="Lab results" id="health-labs">
          <LinkRow href="/health/labs" icon="labs" label="Your lab results" detail="Each value marked against its normal range, and charted over time" />
        </LinkGroup>
      ) : null}
    </>
  );
}
