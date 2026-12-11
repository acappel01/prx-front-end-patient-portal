/**
 * Small display helpers shared by the read-only screens. No data decisions
 * here: the admin already sends the patient-facing words (`status_label`).
 */

/** "149.00" + "USD" -> "$149.00". An amount that is not a number is shown as sent. */
export function money(amount, currency = 'USD') {
  const value = Number(amount);

  if (amount === null || amount === undefined || amount === '' || Number.isNaN(value)) return null;

  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'USD' }).format(value);
  } catch {
    return String(amount);
  }
}

/** "on_hold" -> "On hold". For provider values that are already words. */
export function humanize(value) {
  if (typeof value !== 'string' || value === '') return null;

  const words = value.replace(/[_-]+/g, ' ').trim().toLowerCase();

  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * A calendar date ("2026-06-01"), not an instant: a lab's draw date, a dose
 * step's start. Formatted as written, in UTC, so it never shifts a day in the
 * reader's timezone. An instant goes through LocalTime instead.
 *
 * @param {string|null|undefined} iso
 * @param {Intl.DateTimeFormatOptions} [options]
 */
export function calendarDate(iso, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  if (!iso) return '';

  return new Date(`${String(iso).slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
}

/**
 * A US number as people write it: "+15555550100" or "5555550100" ->
 * "(555) 555-0100". Anything else is shown as sent.
 *
 * @param {string|null|undefined} phone
 */
export function phoneDisplay(phone) {
  if (!phone) return phone ?? null;

  const digits = String(phone).replace(/\D/g, '');
  const local = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;

  return local.length === 10 ? `(${local.slice(0, 3)}) ${local.slice(3, 6)}-${local.slice(6)}` : String(phone);
}
