'use client';

import { useEffect, useState } from 'react';

import { friendlyWhen } from '@/lib/when';

/**
 * A live countdown for a tier-0 task.
 *
 * Announced through a polite live region rather than silently repainted, so a
 * screen-reader user is told the visit is starting. It updates once a minute
 * under a minute-granularity format — a per-second announcement would be
 * unusable, which is why the seconds view is capped to the final five minutes.
 *
 * Renders the server's own text until mounted, so the markup does not differ
 * between server and client and there is no hydration flash.
 */
const plural = (count, unit) => `in ${count} ${unit}${count === 1 ? '' : 's'}`;

/**
 * Seconds for the last five minutes, minutes up to the hour, hours up to
 * twelve, then the moment itself ("Tomorrow, 3:00 PM", "Fri, 3:00 PM"):
 * "in 25 hours" made the patient work out a clock time, and a visit or a
 * deadline a day away is planned around the time, not the count.
 */
function format(remaining, target) {
  const totalSeconds = Math.floor(remaining / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const hours = Math.floor(minutes / 60);

  if (minutes < 5) return `${minutes}:${String(totalSeconds % 60).padStart(2, '0')}`;
  if (minutes < 60) return `in ${minutes} min`;
  if (hours < 12) return plural(hours, 'hour');

  return friendlyWhen(new Date(target));
}

export default function Countdown({ deadline, fallback }) {
  const [label, setLabel] = useState(fallback);

  useEffect(() => {
    if (!deadline) return undefined;

    const target = new Date(deadline).getTime();

    if (Number.isNaN(target)) return undefined;

    const tick = () => {
      const remaining = target - Date.now();

      // A deadline already passed (a request the provider made yesterday) has
      // nothing to count: the task's own chip says what it is.
      if (remaining <= 0) {
        setLabel(fallback);

        return;
      }

      setLabel(format(remaining, target));
    };

    tick();

    // One second while it matters, one minute once it does not.
    const interval = setInterval(tick, 1000);

    return () => clearInterval(interval);
  }, [deadline, fallback]);

  return (
    <span role="status" aria-live="polite">
      {label}
    </span>
  );
}
