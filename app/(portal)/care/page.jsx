import Link from 'next/link';

import ApprovalsNotice from '@/components/care/ApprovalsNotice';
import PrescriptionCard from '@/components/care/PrescriptionCard';
import Screen from '@/components/ui/Screen';

export const dynamic = 'force-dynamic';

/**
 * Care — the treatment running now, then everything prescribed before.
 *
 * One call: the admin's `/patient/care` splits prescriptions into current and
 * past, words their status and refills, and dates any titration schedule, so
 * this page only lays them out and a mobile app reads the same thing.
 *
 * Items the provider added after the visit are decided under Care → Approvals;
 * the notice above the prescriptions says when any are waiting.
 */
/**
 * Safety notes the provider reviewed (PRX-6e), in the provider's own
 * patient-facing words. Never an unreviewed flag, and never advice from us:
 * the note says what it is, and Talk is one tap away.
 */
function SafetyNotes({ notes }) {
  if (notes.length === 0) return null;

  return (
    <section aria-labelledby="safety-title" className="prx-safety">
      <h2 className="prx-section-title" id="safety-title">
        Safety notes from your provider
      </h2>
      <ul className="prx-rows">
        {notes.map((note) => (
          <li className="prx-card prx-safety__note" key={note.id}>
            {note.interaction?.medication_a && note.interaction?.medication_b ? (
              <strong>
                {note.interaction.medication_a} and {note.interaction.medication_b}
              </strong>
            ) : null}
            <p>{note.summary}</p>
            <p className="prx-row__meta">
              {[note.reviewed_by ? `Reviewed by ${note.reviewed_by}` : 'Reviewed by your provider', note.discussed_with_patient ? 'discussed with you' : null]
                .filter(Boolean)
                .join(', ')}
            </p>
          </li>
        ))}
      </ul>
      <p className="prx-muted">
        Questions about any of these? <Link href="/talk">Message your care team</Link>.
      </p>
    </section>
  );
}

export default function CarePage() {
  return (
    <>
      <ApprovalsNotice />
      <Screen
        title="Your care"
        path="/patient/care"
        rowsOf={(data) => [...(data?.current ?? []), ...(data?.past ?? [])]}
        empty="Nothing is prescribed yet."
        emptyAction={{ href: '/talk', label: 'Talk to a provider' }}
      >
        {(rows, data) => {
          const current = data?.current ?? [];
          const past = data?.past ?? [];

          return (
            <>
              {current.length > 0 ? (
                <div className="prx-rx-list">
                  {current.map((rx) => (
                    <PrescriptionCard key={rx.id} rx={rx} />
                  ))}
                </div>
              ) : (
                <p className="prx-stack__clear">No treatment is running right now. Your past prescriptions are below.</p>
              )}

              <SafetyNotes notes={data?.safety_notes ?? []} />

              {past.length > 0 ? (
                <section aria-labelledby="past-rx-title">
                  <h2 className="prx-section-title" id="past-rx-title">
                    Past prescriptions
                  </h2>
                  {past.map((rx) => (
                    <PrescriptionCard key={rx.id} rx={rx} compact />
                  ))}
                </section>
              ) : null}
            </>
          );
        }}
      </Screen>
    </>
  );
}
