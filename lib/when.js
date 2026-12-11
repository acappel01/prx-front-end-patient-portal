/**
 * "Today, 3:00 PM", "Tomorrow, 3:00 PM", "Fri, 3:00 PM", then "Dec 20, 3:00 PM":
 * a moment the way a person says it, in the reader's own timezone. Used where
 * the patient needs to plan around a time (a visit, a deadline a day or more
 * away), so they never turn "in 25 hours" into a clock in their head.
 *
 * Runs in the browser only (LocalTime, Countdown): the server's timezone is
 * not the patient's.
 *
 * @param {Date} date
 * @param {{ now?: Date, withTime?: boolean, locale?: string }} [options]
 * @returns {string}
 */
export function friendlyWhen(date, { now = new Date(), withTime = true, locale } = {}) {
  const startOf = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOf(date) - startOf(now)) / 864e5);
  const time = withTime ? new Intl.DateTimeFormat(locale, { timeStyle: 'short' }).format(date) : '';
  const join = (day) => (time ? `${day}, ${time}` : day);

  if (days === 0) return join('Today');
  if (days === 1) return join('Tomorrow');
  if (days > 1 && days < 7) return join(new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date));

  return join(new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(date));
}
