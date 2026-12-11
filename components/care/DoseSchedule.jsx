import { calendarDate } from '@/lib/format';

/**
 * A medicine's titration schedule as the admin dated it (`titration` on a
 * Care item): the step the patient is on, what comes next, and every step
 * with its dose. Drawn with the order journey's timeline so the portal has
 * one visual language for "where am I in this".
 *
 * Dates are approximate (counted from the day it was prescribed, not the
 * patient's first dose) and the screen says so beside them, every time.
 *
 * @param {object} props
 * @param {{summary: ?string, steps: Array<{order: number, label: string, dose: ?string, frequency: ?string, instructions: ?string, starts_on: ?string, ends_on: ?string, state: string}>}} props.titration
 */
export default function DoseSchedule({ titration }) {
  const steps = titration?.steps ?? [];

  if (steps.length === 0) return null;

  return (
    <section className="prx-dose" aria-label="Dose schedule">
      <h3 className="prx-dose__title">Your dose schedule</h3>
      {titration.summary ? <p className="prx-dose__summary">{titration.summary}</p> : null}

      <ol className="prx-journey prx-dose__steps">
        {steps.map((step) => (
          <li
            key={step.order}
            className={`prx-journey__step prx-journey__step--${step.state}`}
            aria-current={step.state === 'current' ? 'step' : undefined}
          >
            <span className="prx-journey__marker" aria-hidden="true">
              {step.state === 'done' ? '✓' : ''}
            </span>
            <span className="prx-journey__text">
              <strong className="prx-journey__label">
                {[step.dose, step.frequency?.toLowerCase()].filter(Boolean).join(', ') || step.label}
              </strong>
              <span className="prx-visually-hidden">{`, ${STATE_WORDS[step.state] ?? step.state}`}</span>
              {step.dose ? <span className="prx-journey__detail">{step.label}</span> : null}
              {step.instructions ? <span className="prx-journey__detail">{step.instructions}</span> : null}
              {step.starts_on ? (
                <span className="prx-journey__at">
                  {step.ends_on
                    ? `About ${calendarDate(step.starts_on, SHORT)} to ${calendarDate(step.ends_on, SHORT)}`
                    : `From about ${calendarDate(step.starts_on, SHORT)}`}
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ol>

      <p className="prx-dose__note prx-muted">
        Dates count from when this was prescribed, so they are approximate. Your first dose is your real day 1, and your
        care team&rsquo;s directions always come first.
      </p>
    </section>
  );
}

/** @type {Intl.DateTimeFormatOptions} */
const SHORT = { month: 'short', day: 'numeric' };

const STATE_WORDS = { done: 'done', current: 'your dose now', upcoming: 'coming up' };
