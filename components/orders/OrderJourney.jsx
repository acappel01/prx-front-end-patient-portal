import LocalTime from '@/components/ui/LocalTime';

/**
 * One order's journey, as the admin composed it (`journey` on an order row):
 * placed, provider review, being prepared, shipped, delivered. The admin
 * decides the steps, their states and the copy; this only draws them, so the
 * portal and a future app can never disagree about where an order is.
 *
 * `full` is the order screen's vertical timeline with dates and details.
 * `compact` is a one-line progress track for Home and the orders list.
 *
 * @param {object} props
 * @param {{state: string, headline: string, steps: Array<{key: string, label: string, state: string, at: ?string, detail: ?string}>}} props.journey
 * @param {'full'|'compact'} [props.variant]
 */
export default function OrderJourney({ journey, variant = 'full' }) {
  const steps = (journey?.steps ?? []).filter((step) => step.state !== 'skipped' || variant === 'full');

  if (steps.length === 0) return null;

  if (variant === 'compact') {
    const now = steps.find((step) => NOW.includes(step.state));

    return (
      <div className={`prx-journey-track prx-journey-track--${journey.state}`}>
        <ol className="prx-journey-track__bar" aria-hidden="true">
          {steps.map((step) => (
            <li key={step.key} className={`prx-journey-track__seg prx-journey-track__seg--${step.state}`} />
          ))}
        </ol>
        <p className="prx-visually-hidden">
          {now ? `Step ${steps.indexOf(now) + 1} of ${steps.length}: ${now.label}` : `${steps.length} steps done`}
        </p>
        <ol className="prx-journey-track__labels" aria-hidden="true">
          {steps.map((step) => (
            <li key={step.key} className={`prx-journey-track__label prx-journey-track__label--${step.state}`}>
              {step.label}
            </li>
          ))}
        </ol>
      </div>
    );
  }

  return (
    <ol className={`prx-journey prx-journey--${journey.state}`}>
      {steps.map((step) => (
        <li
          key={step.key}
          className={`prx-journey__step prx-journey__step--${step.state}`}
          aria-current={NOW.includes(step.state) ? 'step' : undefined}
        >
          <span className="prx-journey__marker" aria-hidden="true">
            {MARK[step.state] ?? ''}
          </span>
          <span className="prx-journey__text">
            <strong className="prx-journey__label">{step.label}</strong>
            <span className="prx-visually-hidden">{`, ${STATE_WORDS[step.state] ?? step.state}`}</span>
            {step.detail ? <span className="prx-journey__detail">{step.detail}</span> : null}
            {step.at ? (
              <span className="prx-journey__at">
                <LocalTime value={step.at} format="date" />
              </span>
            ) : null}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** States that mean "the order is here now". */
const NOW = ['current', 'attention', 'stopped'];

const MARK = { done: '✓', attention: '!', stopped: '×' };

/** What a screen reader says after each step, since the colours carry it on screen. */
const STATE_WORDS = {
  done: 'done',
  current: 'in progress',
  attention: 'needs you',
  stopped: 'stopped here',
  upcoming: 'not yet',
  skipped: 'not needed',
};
