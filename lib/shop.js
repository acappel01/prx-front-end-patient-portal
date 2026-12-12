/**
 * Pure helpers for the Shop screen, kept out of the components so `node
 * --test` can check them and a later screen (Home, a mobile app's web view)
 * words goals the same way.
 */

/** The storefront checkout the admin hands back, carrying its one-use `#handoff=` token. */
export const HANDOFF_URL = /^https?:\/\/[^\s#]+\/checkout#handoff=[A-Za-z0-9_-]{43}$/;

/**
 * Three steps of "how much does this matter", over the admin's 1-10 rating
 * scale. A patient picks a word, not a number; the number is what the
 * ranking reads.
 */
export const IMPORTANCE = Object.freeze([
  { key: 'top', label: 'Top priority', rating: 9 },
  { key: 'important', label: 'Important', rating: 6 },
  { key: 'nice', label: 'Nice to have', rating: 3 },
]);

/** The importance step a stored rating falls in. */
export function importanceOf(rating) {
  const value = Number(rating);

  if (!Number.isFinite(value)) return IMPORTANCE[1];
  if (value >= 8) return IMPORTANCE[0];
  if (value >= 5) return IMPORTANCE[1];

  return IMPORTANCE[2];
}

/** Where the shown goals came from, in a sentence; null when there is nothing to say. */
export function goalSourceNote(source) {
  switch (source) {
    case 'quiz':
      return 'These come from your health quiz. Change them any time.';
    case 'none':
      return 'Pick what you would like help with, and we will suggest options that fit.';
    default:
      return null;
  }
}

/** The line shown for a goal that suggests nothing for this patient. */
export function unmatchedNote({ name, outcome }) {
  return outcome === 'restricted'
    ? `Nothing we offer for ${name} is suitable for you. Your care team can talk through other options.`
    : `We don't have suggestions for ${name} yet.`;
}

/** The body POST /patient/shop/goals takes, from the picker's state (order kept, at most `max`). */
export function goalsPayload(picked, max) {
  return {
    goals: picked.slice(0, max).map(({ slug, rating }) => ({ slug, rating })),
  };
}

/**
 * The style that tints a goal with the admin's goal colour, or nothing. Only a
 * hex colour or a plain colour name is used: the value is the admin's text.
 *
 * @param {unknown} color
 * @returns {import('react').CSSProperties | undefined}
 */
export function goalStyle(color) {
  if (typeof color !== 'string' || !/^(#[0-9a-f]{3,8}|[a-z]{3,20})$/i.test(color.trim())) return undefined;

  return Object.fromEntries([['--prx-goal', color.trim()]]);
}

/** The note shown when an older admin sends no `copy` (before Settings > Patient portal > Wording). */
export const DEFAULT_SHOP_NOTE =
  'Suggestions come from the goals you choose, not from a diagnosis. Anything that needs a prescription is reviewed by a provider before it ships.';

/**
 * The Shop's wording from the admin's `copy`. The admin always sends both
 * (falling back to its own defaults); an older admin sends none, so the
 * intro is left out and the note keeps the wording this page always had.
 *
 * @param {{ copy?: { intro?: string, note?: string } } | null | undefined} data
 * @returns {{ intro: string | null, note: string }}
 */
export function shopCopy(data) {
  const intro = typeof data?.copy?.intro === 'string' ? data.copy.intro.trim() : '';
  const note = typeof data?.copy?.note === 'string' ? data.copy.note.trim() : '';

  return { intro: intro || null, note: note || DEFAULT_SHOP_NOTE };
}
