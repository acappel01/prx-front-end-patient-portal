import Link from 'next/link';

import GoalPicker from '@/components/shop/GoalPicker';
import SuggestionCard from '@/components/shop/SuggestionCard';
import Screen from '@/components/ui/Screen';
import { shopCopy, unmatchedNote } from '@/lib/shop';

export const dynamic = 'force-dynamic';

/**
 * Shop — suggestions from the patient's own health goals, bought at the
 * storefront checkout with the patient signed in.
 *
 * One call: the admin's `/patient/shop` reads the patient's goals (picked
 * here, else their latest quiz), ranks the catalog with the quiz plan's own
 * scorer and eligibility rules, and words what is missing. This page lays it
 * out; a mobile app reads the same thing. Nothing is bought in the portal.
 * The intro and note are the operator's wording (Settings > Patient portal >
 * Wording), sent in `copy`.
 */
export default function ShopPage() {
  return (
    <Screen
      title="Shop"
      path="/patient/shop"
      rowsOf={(data) => (data?.available ? [data] : [])}
      empty="Shopping from your portal isn't available right now."
      emptyAction={{ href: '/', label: 'Back to Home' }}
    >
      {(rows, data) => {
        const suggestions = data.suggestions ?? [];
        const goals = data.goals?.items ?? [];
        const copy = shopCopy(data);

        return (
          <>
            {copy.intro ? <p className="prx-shop__intro prx-muted">{copy.intro}</p> : null}

            <GoalPicker goals={goals} source={data.goals?.source} available={data.available_goals ?? []} max={data.limits?.max_goals ?? 6} />

            {goals.length > 0 ? (
              <section aria-labelledby="suggested-title">
                <h2 className="prx-section-title" id="suggested-title">
                  Suggested for you
                </h2>
                {suggestions.length > 0 ? (
                  <div className="prx-suggestions">
                    {suggestions.map((item, index) => (
                      <SuggestionCard key={`${item.kind}-${item.id}`} item={item} best={index === 0 && item.first_line} />
                    ))}
                  </div>
                ) : (
                  <p className="prx-muted">Nothing matches your goals right now.</p>
                )}

                {(data.unmatched ?? []).length > 0 ? (
                  <ul className="prx-shop__unmatched">
                    {data.unmatched.map((goal) => (
                      <li key={goal.slug} className="prx-muted">
                        {unmatchedNote(goal)} {goal.outcome === 'restricted' ? <Link href="/talk">Message your care team</Link> : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ) : null}

            <p className="prx-shop__note prx-muted">{copy.note}</p>

            {data.catalog_url ? (
              <p>
                <a className="prx-order__again-btn" href={data.catalog_url} target="_blank" rel="noopener noreferrer">
                  Browse everything
                </a>
              </p>
            ) : null}
          </>
        );
      }}
    </Screen>
  );
}
