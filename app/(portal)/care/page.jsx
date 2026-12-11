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
