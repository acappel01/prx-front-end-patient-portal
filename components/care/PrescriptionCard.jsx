import DoseSchedule from '@/components/care/DoseSchedule';
import { calendarDate } from '@/lib/format';

/**
 * One prescription on Care, as the admin shaped it (`/patient/care`): each
 * medicine leads with how to take it, because that is what the patient opened
 * the screen for; the schedule, instructions and the prescription's own facts
 * follow. `compact` is the past list: name, status and date only, with the
 * directions one tap away.
 *
 * @param {object} props
 * @param {object} props.rx
 * @param {boolean} [props.compact]
 */
export default function PrescriptionCard({ rx, compact = false }) {
  const items = rx.items ?? [];
  const facts = [rx.status_label, rx.refills_label, rx.prescriber ? `Prescribed by ${rx.prescriber}` : null].filter(Boolean);

  if (compact) {
    return (
      <details className="prx-rx prx-rx--past">
        <summary className="prx-rx__summary">
          <span className="prx-rx__name">{items.map((item) => item.product_name).join(', ') || 'Prescription'}</span>
          <span className="prx-row__meta">
            {rx.status_label}
            {rx.prescribed_at ? ` · ${calendarDate(rx.prescribed_at)}` : ''}
          </span>
        </summary>
        <div className="prx-rx__body">
          {items.map((item, index) => (
            <p key={index}>
              <strong>{item.product_name}</strong>
              {item.directions ? `: ${item.directions}` : ''}
            </p>
          ))}
          {facts.length > 0 ? <p className="prx-row__meta">{facts.join(' · ')}</p> : null}
        </div>
      </details>
    );
  }

  return (
    <article className="prx-card prx-rx">
      {items.map((item, index) => (
        <div className="prx-rx__item" key={`${rx.id}-${index}`}>
          <div className="prx-rx__head">
            <h2 className="prx-rx__name">{item.product_name}</h2>
            {item.form ? <span className="prx-chip">{item.form}</span> : null}
          </div>

          {item.directions ? (
            <div className="prx-rx__how">
              <span className="prx-rx__how-label">How to take it</span>
              <p className="prx-rx__directions">{item.directions}</p>
            </div>
          ) : null}

          {item.instructions ? <p className="prx-rx__instructions">{item.instructions}</p> : null}

          <DoseSchedule titration={item.titration} />

          {item.quantity != null || item.days_supply != null ? (
            <p className="prx-row__meta">
              {[item.quantity != null ? `Quantity ${item.quantity}` : null, item.days_supply ? `${item.days_supply}-day supply` : null]
                .filter(Boolean)
                .join(' · ')}
            </p>
          ) : null}
        </div>
      ))}

      <p className="prx-rx__facts prx-row__meta">
        {[...facts, rx.prescribed_at ? `Written ${calendarDate(rx.prescribed_at)}` : null].filter(Boolean).join(' · ')}
      </p>
    </article>
  );
}
