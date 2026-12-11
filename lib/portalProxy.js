import 'server-only';

import { UUID_PATTERN } from '@/lib/ids';

/**
 * The browser's only route to the admin — and it is an ALLOWLIST, never a
 * passthrough.
 *
 * A relay that forwards any path while holding a patient's session token is a
 * worse hole than the one it closes: it turns this app into a credential-
 * lending service for the whole admin API. Every entry below is a deliberate
 * decision that a browser may reach that path. A 404 through this proxy is the
 * list working, not a bug.
 *
 * Two rules for adding an entry:
 *
 * 1. **A path parameter is matched, never interpolated.** Patterns are anchored
 *    regexes over a fixed segment shape, so `../` and an encoded slash cannot
 *    walk out of the prefix.
 *
 * 2. **If the admin does not pin the id to the session, it does not belong
 *    here.** The admin's PortalController resolves every identifier from the
 *    authenticated patient's own record; a path that trusts a caller-supplied
 *    id must be fixed there before it is exposed here.
 *
 * Most reads deliberately do NOT appear below. Screens are server components:
 * they call the admin directly through `adminApi`, which never exposes the path
 * to the browser at all. This proxy exists only for interactions that must
 * happen after hydration — posting a vital, sending a message, approving an item.
 *
 * No screen books appointments or joins a video visit yet, so scheduling and
 * the video token are deliberately absent. Add each back WITH the screen that
 * uses it: an entry no screen calls is attack surface with no feature.
 */

const KIND = '(allergies|medications|conditions)';

const ALLOWLIST = [
  // Vitals capture. The empty-state tiles ask for a reading, so this is the
  // most-used write in the app.
  { method: 'POST', pattern: new RegExp('^/patient/vitals$') },
  // The weight goal. The admin validates the provider's bounds; the value lives
  // on the patient's own chart.
  { method: 'POST', pattern: new RegExp('^/patient/vitals/goals$') },

  // Connecting the medical record an order created, in two steps with an email
  // between them. The first takes no body — the admin resolves the order from
  // the session and mails the ORDER's address. The second carries the token in
  // the body, never a path, so it cannot land in a URL or a log line through us.
  // The old `/patient/link-chart` (an order uuid on the caller's word) is gone
  // upstream and must not come back here.
  { method: 'POST', pattern: new RegExp('^/patient/claim-links$') },
  { method: 'POST', pattern: new RegExp('^/patient/claim$') },

  // Two-step verification, managed from Record → Security. Every one of these
  // acts only on the session's own account, and each needs a code (or, to turn
  // it off, the password too) — the admin checks both.
  { method: 'POST', pattern: new RegExp('^/patient/two-factor/setup$') },
  { method: 'POST', pattern: new RegExp('^/patient/two-factor/confirm$') },
  { method: 'POST', pattern: new RegExp('^/patient/two-factor/recovery-codes$') },
  { method: 'POST', pattern: new RegExp('^/patient/two-factor/disable$') },
  // Trusted browsers — the id is a public uuid the admin resolves only within
  // the session's own account (another patient's uuid is a 404).
  { method: 'POST', pattern: new RegExp(`^/patient/trusted-devices/${UUID_PATTERN}/revoke$`) },
  { method: 'POST', pattern: new RegExp('^/patient/trusted-devices/revoke-all$') },

  // Messaging. Read is polled because the provider's real-time channel cannot
  // authorise a bearer token (see the API-parity note in docs/).
  { method: 'GET', pattern: new RegExp('^/patient/conversations$') },
  { method: 'GET', pattern: new RegExp(`^/patient/conversations/${UUID_PATTERN}/messages$`) },
  { method: 'POST', pattern: new RegExp(`^/patient/conversations/${UUID_PATTERN}/messages$`) },
  // Open (or reuse) the conversation for one of the patient's visits; the
  // provider only finds encounters on the session's own chart.
  { method: 'POST', pattern: new RegExp(`^/patient/encounters/${UUID_PATTERN}/conversation$`) },

  // Provider-added items. Accept is a charge on the card the provider holds:
  // the admin checks the item is this patient's and the total still matches,
  // and keeps the evidence. The portal sends an idempotency key per attempt.
  { method: 'POST', pattern: new RegExp(`^/patient/approvals/${UUID_PATTERN}/(accept|decline)$`) },

  // Memberships: cancel at the end of the paid period, or undo that. The admin
  // finds the membership only among the session's own patient's.
  { method: 'POST', pattern: new RegExp(`^/patient/memberships/${UUID_PATTERN}/(cancel|resume)$`) },
  // Replacing the card: the gateway to tokenise against (sized to the
  // membership, recurring only), then the token. The card number never comes
  // here: it goes from the gateway's own fields to the gateway.
  { method: 'GET', pattern: new RegExp(`^/patient/memberships/${UUID_PATTERN}/gateway-config$`) },
  { method: 'POST', pattern: new RegExp(`^/patient/memberships/${UUID_PATTERN}/card$`) },

  // Site-billed subscriptions: the same four as a membership. The admin finds
  // the subscription only among the session's own patient's.
  { method: 'POST', pattern: new RegExp(`^/patient/subscriptions/${UUID_PATTERN}/(cancel|resume)$`) },
  { method: 'GET', pattern: new RegExp(`^/patient/subscriptions/${UUID_PATTERN}/gateway-config$`) },
  { method: 'POST', pattern: new RegExp(`^/patient/subscriptions/${UUID_PATTERN}/card$`) },
  // "Order again" on a past order (Record). Buys nothing: the admin proves the
  // order is the session's (the provider scopes it to their chart), fills a
  // fresh cart with what is still on sale and returns the storefront checkout
  // URL with a one-use handoff token.
  { method: 'POST', pattern: new RegExp(`^/patient/orders/${UUID_PATTERN}/order-again$`) },
  // Shop: save the patient's health goals, and Buy (one item in a cart, then
  // the same signed-in checkout handoff). GET /patient/shop is read server-side.
  { method: 'POST', pattern: new RegExp('^/patient/shop/goals$') },
  { method: 'POST', pattern: new RegExp('^/patient/shop/checkout$') },

  // Medications, allergies and conditions. The provider scopes every entry to
  // the session's chart; the admin forwards only the fields a patient may set.
  { method: 'POST', pattern: new RegExp(`^/patient/health-record/${KIND}/search$`) },
  { method: 'POST', pattern: new RegExp(`^/patient/health-record/${KIND}$`) },
  { method: 'POST', pattern: new RegExp(`^/patient/health-record/${KIND}/${UUID_PATTERN}/remove$`) },
  // "Nothing has changed" on one list (PRX-6a): the provider records when.
  { method: 'POST', pattern: new RegExp(`^/patient/health-record/${KIND}/confirm$`) },

  // Contact details on the clinical record (the phone the care team calls,
  // an emergency contact). The admin forwards only those fields; identity
  // (name, date of birth, email) is not editable from the portal.
  { method: 'POST', pattern: new RegExp('^/patient/profile$') },

  // Which messages the patient gets, on their own account.
  { method: 'POST', pattern: new RegExp('^/patient/communication-preferences$') },

  // A copy of the record: ask for it, then poll until it is ready. The file
  // itself comes through app/api/export/[id], not this JSON proxy.
  { method: 'POST', pattern: new RegExp('^/patient/export$') },
  { method: 'GET', pattern: new RegExp(`^/patient/export/${UUID_PATTERN}$`) },
];

/**
 * Decide whether the browser may reach `path` with `method`.
 *
 * `path` must already be normalised — leading slash, no query string, no
 * scheme. The caller does that; this function only decides.
 */
export function isAllowed(method, path) {
  return ALLOWLIST.some(
    (entry) => entry.method === method.toUpperCase() && entry.pattern.test(path)
  );
}

/**
 * Join a route's catch-all segments into a path, refusing anything that could
 * escape the prefix.
 *
 * Next has already decoded each segment, so a `%2F` in the URL arrives here as
 * a literal slash inside ONE segment — which would let `a%2F..%2Fb` pass a
 * naive check and then mean something else entirely upstream. Rejecting any
 * segment containing a slash, a backslash or a dot-segment is cheaper and more
 * obviously correct than trying to re-normalise it.
 */
export function safePath(segments) {
  if (!Array.isArray(segments) || segments.length === 0) return null;

  for (const segment of segments) {
    if (typeof segment !== 'string' || segment === '') return null;
    if (segment === '.' || segment === '..') return null;
    if (segment.includes('/') || segment.includes('\\')) return null;
    if (segment.includes('\0')) return null;
  }

  return `/${segments.join('/')}`;
}
