'use client';

import { useEffect, useState } from 'react';

import { friendlyWhen } from '@/lib/when';

/**
 * An instant, shown in the reader's own timezone.
 *
 * There is no server-side option here that is not wrong. Formatting on the
 * server uses the SERVER's timezone, which for a patient a few hours away is
 * the wrong time and, close to midnight, the wrong DAY — the same class of
 * defect as the provider's scheduling bug, arrived at from the other end. So
 * the server renders the raw ISO string, which is unambiguous, and the browser
 * replaces it on mount with the only timezone that is definitely right.
 *
 * Safe to do here and not for a visit time: `created_at` carries a real offset
 * (`…+00:00`), so it names one instant. A NAIVE timestamp must never be run
 * through this — it has no instant to convert, and guessing one is the bug.
 */
export default function LocalTime({ value, format = 'datetime' }) {
  // Starts as the server's output so the first paint matches and React has no
  // hydration mismatch to warn about.
  const [text, setText] = useState(value);

  useEffect(() => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return;

    // `when` / `day`: "Tomorrow, 3:00 PM" / "Tomorrow", for things ahead the patient plans around.
    if (format === 'when' || format === 'day') {
      setText(friendlyWhen(date, { withTime: format === 'when' }));

      return;
    }

    setText(
      new Intl.DateTimeFormat(
        undefined,
        // `date` for chart axes, where a time of day is noise.
        format === 'date' ? { dateStyle: 'medium' } : { dateStyle: 'medium', timeStyle: 'short' }
      ).format(date)
    );
  }, [value, format]);

  return <time dateTime={value}>{text}</time>;
}
