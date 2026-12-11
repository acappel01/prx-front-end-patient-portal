import LocalTime from '@/components/ui/LocalTime';

/**
 * What a patient needs to know about paying for a renewal: the result of a
 * card change, a card that has run out or will before the next payment, and
 * a payment that is past due (when it is tried again, when the renewal ends).
 * Shared by membership and subscription cards; the admin decides each flag.
 *
 * @param {object} props
 * @param {any} props.card the admin's `card`
 * @param {any} props.pastDue the admin's `past_due`
 * @param {string | null} props.notice the last card change's result
 * @param {boolean} props.canUpdateCard the admin's `can_update_card`
 * @param {string} props.noun "membership" or "subscription"
 */
export default function RenewalNotices({ card, pastDue, notice, canUpdateCard, noun }) {
  return (
    <>
      {notice ? (
        <p className="prx-membership__notice prx-membership__notice--ok" role="status">
          {notice}
        </p>
      ) : null}

      {/* A past-due notice below already asks for a new card. */}
      {card && !pastDue && (card.expired || card.expiring) ? (
        <p className="prx-membership__notice" role="status">
          {card.expired
            ? 'The card on file has expired. Update it so your next payment goes through.'
            : 'The card on file expires before your next payment. Update it so the payment goes through.'}
        </p>
      ) : null}

      {pastDue ? (
        <p className="prx-membership__notice" role="status">
          Your last payment didn’t go through.
          {pastDue.next_attempt_at ? (
            <>
              {' '}
              We’ll try again on <LocalTime value={pastDue.next_attempt_at} format="date" />.
            </>
          ) : null}
          {pastDue.grace_ends_at ? (
            <>
              {' '}
              If it still fails by <LocalTime value={pastDue.grace_ends_at} format="date" />, the {noun} ends.
            </>
          ) : null}
          {canUpdateCard ? ' Updating your card retries the payment straight away.' : null}
        </p>
      ) : null}
    </>
  );
}
