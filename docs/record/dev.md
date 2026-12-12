# Record

The Record tab holds what a patient looks up or keeps current: orders and their shipments, the
lists a provider relies on (medications, allergies, conditions), the messages we send, a copy of
the record, past visits, and the memberships and subscriptions they pay for. Every screen reads the admin, and the admin reads the provider with
the patient's own token. Nothing here is stored in this app.

## Screens

| Route | What it shows | Admin call | Files |
|---|---|---|---|
| `/record` | the hub: one row per screen below, each saying what is there now (latest order's status, next subscription or membership payment, or "Your card needs updating" with a badge). Rows for subscriptions and membership show only when the patient has one; the health lists only while `health_record` is on | `GET /patient/orders`, `GET /patient/subscriptions`, `GET /patient/memberships`, `GET /config` (modules) | `app/(portal)/record/page.jsx`, `components/record/BillingRows.jsx`, `components/ui/LinkRow.jsx` |
| `/record/orders` | every order with its progress track, a tracking link per parcel, "Track this order", the journey's action ("Answer your provider") when it waits on the patient, and **Order again** where the admin allows it | `GET /patient/orders`, `POST /patient/orders/{id}/order-again` | `app/(portal)/record/orders/page.jsx`, `components/record/OrderList.jsx`, `components/orders/OrderJourney.jsx`, `components/record/TrackingLinks.jsx`, `components/record/OrderAgainButton.jsx` |
| `/record/account` | profile (with the emergency contact and a link to change contact details), two-step status, messages we send, a copy of the record, "Need help?" (support phone and email from `contact`, the website from `brand.site_url`), sign-in activity and **Sign out**. Also one tap from every screen through the brand bar's account button | `GET /patient/profile`, `GET /patient/two-factor`, `GET /patient/security/events`, `GET /config` | `app/(portal)/record/account/page.jsx`, `components/account/ProfileDetails.jsx`, `components/account/TwoFactorStatusLink.jsx`, `components/account/SecurityHistory.jsx`, `components/ui/SignOutButton.jsx` |
| `/record/orders/{id}` | one order: number, date, total and headline, the journey as a dated timeline, the action when it waits on the patient, every parcel with its tracking, and **Order again** | `GET /patient/orders/{id}` | `app/(portal)/record/orders/[id]/page.jsx`, `components/orders/OrderJourney.jsx` |
| `/record/health` | medications, allergies and conditions, each with add and remove, when the list was last checked, and **Nothing has changed** (PRX-6a; an add or remove also counts as checked) | `GET /patient/health-record` (`confirmed.{kind}`), `POST /patient/health-record/{kind}`, `POST …/{kind}/{id}/remove`, `POST …/{kind}/search`, `POST …/{kind}/confirm` | `app/(portal)/record/health/page.jsx`, `components/record/HealthRecordManager.jsx` |
| `/record/notifications` | a master switch and one switch per channel (email, text, in-app) | `GET` and `POST /patient/communication-preferences` | `app/(portal)/record/notifications/page.jsx`, `components/record/PreferencesForm.jsx` |
| `/record/export` | ask for a copy of the record, then download it | `POST /patient/export`, `GET /patient/export/{id}`, `GET …/{id}/download` | `app/(portal)/record/export/page.jsx`, `components/record/ExportPanel.jsx`, `app/api/export/[id]/route.js` |
| `/record/documents` | documents the provider shares (visit summaries, released lab reports, consents), newest first; each opens in a new tab through `app/api/documents/[id]`, which fetches a five-minute signed link at the tap and redirects (303, `no-store`, `no-referrer`), so no link sits in a page | `GET /patient/documents`, `GET /patient/documents/{id}/download` | `app/(portal)/record/documents/page.jsx`, `app/api/documents/[id]/route.js` |
| `/record/account/contact` | the phone the care team calls and an emergency contact, saved to the clinical record. Blank fields are left as they are. Name, date of birth and email are corrected by the care team | `GET /patient/profile`, `POST /patient/profile` | `app/(portal)/record/account/contact/page.jsx`, `components/account/ContactForm.jsx`, `lib/format.js` `phoneDisplay` |
| `/record/visits` | past visits, newest first | `GET /patient/encounters?per_page=50` | `app/(portal)/record/visits/page.jsx` |
| `/record/membership` | each membership: price, next payment or end date, the card and its expiry, past-due and expiring-card notices, Update card, and Cancel or Undo | `GET /patient/memberships`, `POST /patient/memberships/{id}/cancel`, `POST …/{id}/resume`, `GET …/{id}/gateway-config`, `POST …/{id}/card` | `app/(portal)/record/membership/page.jsx`, `components/record/MembershipCard.jsx`, `components/record/BillingRows.jsx`, `components/record/renewals/*`, `components/payments/**`, `lib/payments/*`, `lib/paymentPage.js` |
| `/record/subscriptions` | each site-billed subscription: what renews and how often, the total each renewal, next payment or end date, the card and its expiry, past-due and expiring-card notices, Update card, and Cancel or Undo | `GET /patient/subscriptions`, `POST /patient/subscriptions/{id}/cancel`, `POST …/{id}/resume`, `GET …/{id}/gateway-config`, `POST …/{id}/card` | `app/(portal)/record/subscriptions/page.jsx`, `components/record/SubscriptionCard.jsx`, `components/record/BillingRows.jsx`, `components/record/renewals/*`, `components/payments/**` |

Browser calls go through `lib/portalClient.js` and the `/api/portal` proxy. Each write is listed
in `lib/portalProxy.js`; anything not listed is refused before it leaves this app.

## Why Record is a hub

Record used to be one screen: orders, the health lists, account links, profile, two-step status,
sign-in history and sign out, nearly two thousand pixels on a phone with what the patient came for
somewhere in the middle. Now each job is a row (`LinkRow`) that says what is there now and opens its
own screen. A row reads the same endpoint its screen does, so the hub never shows something the
screen would not. The hub does not redirect a session that still has to set up two-step
verification (it does not use `Screen`): subscriptions and membership stay reachable, as they must,
and opening Orders sends that session to set-up as before.

## Order journey

Every order carries `journey` from the admin: `{state, headline, action, steps}`, with steps
`placed`, `review` (only when a visit is linked), `preparing`, `shipped`, `delivered`, each
`{key, label, state, at, detail}`. The admin builds it from the visit, the order and its parcels
(backend `PatientOrderJourney`, documented in the admin's `docs/portal/dev.md`), so this app only
draws it and never decides where an order is. A future app reads the same field.

`components/orders/OrderJourney.jsx` draws it two ways:

- `full`: the order screen's vertical timeline. A tick for done, a brand ring for now, `!` in the
  warning colour for "needs you", `×` in the urgent colour where it stopped, hollow for upcoming.
  Each step shows its detail and its date (`LocalTime`, the patient's zone).
- `compact`: one segmented bar with the step names under it, on Home and in the orders list.
  Skipped steps are left out. The current step's name is bold; a hidden line gives screen readers
  "Step 2 of 5: Provider review".

Colours are the theme's (`--prx-brand`, `--prx-warn`, `--prx-urgent`), so each brand's journey
is in its own colours. Home shows `current_order` from `/patient/home` as **Your order**
(`components/orders/CurrentOrder.jsx`): headline, the compact track, the action when there is one,
and "Track this order". It is absent when nothing is on its way.

## Shipments

An order split across pharmacies has one shipment per pharmacy. The admin drops the pharmacy name
and the carrier before the response reaches this app, so a patient sees "Shipment 1 of 2", its
status and its tracking link, not which pharmacy filled it. When the provider returns no shipment
rows, the page falls back to the order's own tracking.

## Order again

A past order shows **Order again** only where the admin's order row says `can_order_again: true`
(Settings > Checkout & payments > Returning patients allows it, the order was placed through this site so the admin has
its items, and at least one is still on sale). This app decides none of that.

Nothing is bought in the portal. The press calls `POST /patient/orders/{id}/order-again`; the
admin checks the order is the patient's, fills a fresh cart with what is still on sale (today's
prices) and answers `{url, added, unavailable}`. `url` is the storefront checkout with a one-use,
five-minute `#handoff=` token; the cart rides on that token, never in the URL.

- `OrderAgainButton` (a wrapper of the shared `components/checkout/HandoffButton.jsx`, also the Shop's Buy) opens `url` with a full navigation straight away, unless `unavailable` names
  items no longer sold: then it lists them and offers **Continue to checkout** (a plain link to the
  same `url`).
- The URL must look like `https://…/checkout#handoff=<43 chars>`; anything else is treated as a
  failure rather than followed.
- A refusal shows the admin's sentence (404 "can't reorder this one", 422 nothing on sale, 409 off);
  a 5xx or a dropped connection shows a generic line and, for a 5xx, the Reference. Trying again is
  safe: it only builds another cart.
- The storefront spends the token (`POST /checkout/sign-in/handoff`), signs the patient in on its
  checkout and adopts the cart (`useCheckoutHandoff` in the storefront).

The admin side is documented in the admin's `docs/checkout-flows/dev.md` (Order again).

## Medications, allergies and conditions

- The admin decides which fields a patient may send, per list (`HealthRecordKind` in the admin).
  Anything else in the request is dropped, because the provider stores whatever it is handed.
- Typing a name searches the provider's terminology after a 250 ms pause. Picking a match sends
  its id, so the provider attaches the code (RxNorm, SNOMED, ICD-10). A patient never types a
  code. A name with no match is still accepted.
- Remove asks for confirmation inline.
- The whole screen is one admin module (`health_record`). Switched off, the Record link is hidden
  and the admin answers 403 `module_off`.

## Message preferences

Each switch saves as soon as it changes, and the page says "Saved." in a live region. Turning the
master switch off disables the channel switches but keeps their values, so turning it back on
restores what the patient had. A rate-limited save says how long to wait instead of "couldn't
save".

## Copy of the record

The provider builds the file in the background. The panel asks once, then checks every five
seconds until the file is ready. A failed check (a 429, a 5xx, a dropped connection) is counted and
the next check waits longer — doubling from five seconds to a one-minute cap, never sooner than a
429's `Retry-After` — and after five failures in a row the panel stops, says it can't check right
now, shows the Reference, and offers "Check again" (`lib/exportPoll.js`, tested in
`scripts/resilience.test.mjs`). A 401 signs the patient in again through `portalCall()`. A second ask while one is being prepared returns the same
export. The download goes through `app/api/export/[id]/route.js`, which streams the admin's
response as an attachment named `my-health-record.json` with `no-store`, so the file never sits in
a cache. The provider's own download URL is dropped by the admin and never reaches the browser.

## Membership

A membership is bought on the storefront and billed by the admin; this screen shows it and lets
the patient stop it.

- The Record row shows only for a patient with a membership (`MembershipRow` in
  `BillingRows.jsx` reads the same list), with the plan and renewal date, or "Your card needs
  updating" and a badge when it is past due or the card is expiring. Reading the list also attaches memberships bought with the patient's address before the
  account was verified, so a new member sees theirs on first sign-in.
- It is never a portal module and never behind two-step verification: cancelling a recurring
  charge has to be as easy to reach as joining was. The admin enforces this.
- Cancel asks once more inline, in words: no further charge, active until the end of the paid
  period (or ends now when a payment is past due), and a founding rate does not come back. Undo
  ("Keep my membership") shows until that period ends.
- Which button shows is the admin's `can_cancel` / `can_resume`; what cancel does (end of period,
  or now when past due) is the admin's `CancelMembershipAction`. This screen decides neither.
- The card is shown by brand, last four and expiry. When the admin says the card has expired, or
  runs out before the next payment (`card.expired`, `card.expiring`, the same rule as its
  `membership.card_expiring` email trigger), the screen says so; a past-due notice already asks
  for a new card and adds that updating it retries the payment.

## Subscriptions

A subscription is bought through the storefront's checkout when the site bills renewals itself
(the admin's Settings > Subscription terms "Who bills renewals" = this site). This screen is the
membership screen's twin, built from the same pieces:

- The Record row shows only for a patient with one (`SubscriptionRow` in `BillingRows.jsx` reads the
  same list), with the count and the next payment, or "Your card needs updating" and a badge.
- Never a portal module, never behind two-step verification: cancelling online has to be as easy
  as buying online was (several states' auto-renewal laws). The admin enforces this.
- Cancel asks once more inline: active until the end of the paid period, or ends now when past due
  or not prescribed yet (`status` `pending`). Undo ("Keep my subscription") shows until the period
  ends. Which buttons show is the admin's `can_cancel` / `can_resume` / `can_update_card`.
- A pending subscription says it starts when the provider approves it; it can still take a new card.

## The shared pieces (`components/record/renewals/`)

Both cards are composed from these, so a fix lands once:

| File | Does |
|---|---|
| `useCardUpdate.js` | The Update card flow: open (reloading under the payment policy first when needed, `?update=<id>`), tokenise, `POST {base}/{id}/card`, the confirmation line from `meta.renewal` (`renewalNote`). |
| `useRenewalActions.js` | Cancel and Undo (`POST {base}/{id}/cancel` / `resume`) and the confirm step's state. |
| `CardUpdateForm.jsx` | The open card form: `PaymentFields` against `{base}/{id}/gateway-config`, Save, Keep the current card. |
| `CardRow.jsx` | The Card row (brand, last four, expiry). |
| `RenewalNotices.jsx` | The card-change result, expired or expiring card, and past-due notices. |

The wording that differs (founding rate, pending, "membership" or "subscription") stays in each card.

### Updating the card

**Update card** shows when the admin's `can_update_card` is true (a membership: active or past due;
a subscription: anything not ended). The steps below say membership; a subscription is the same
against `/patient/subscriptions/{id}/…`. The admin keeps the card on the renewal's own merchant
account while that account can still take it.

1. `PaymentFields` (`components/payments/`) asks the admin which gateway to tokenise against
   (`GET /patient/memberships/{id}/gateway-config`: an account that takes recurring charges, with
   room for the membership's price) and renders that gateway's own card form. The forms in
   `components/payments/gateways/` and `lib/payments/` are a copy of the storefront's
   (`components/checkout/gateways/`, `lib/payments/loadScript.js`, `lib/cardInput.js`), with the
   portal's field classes. Keep the two in step; a fix to one belongs in both.
2. The card is typed into the gateway's fields (Collect.js, Stripe, Square) or, for Authorize.Net,
   into unnamed inputs handed straight to Accept.js. Only the token, brand, last four and expiry
   are sent: `POST /patient/memberships/{id}/card` with `payment_method`.
3. The admin stores the card and, when a payment is past due, charges it at once. The reply's
   `meta.renewal` (`renewed`, `failed`, `lapsed`, or null) picks the confirmation line.

**The payment policy.** Gateway scripts may load only on `/record/membership` and `/record/subscriptions`
(`lib/securityHeaders.js`, `PAYMENT_PATHS`, `GATEWAY_SOURCES`); see
[Security](../security/dev.md). A client-side navigation keeps the policy the document first
loaded with, so the root layout writes `data-payment-csp="on|off"` on `<html>` from the middleware's
`x-payment-csp` request header (`lib/paymentPage.js`), and **Update card** on an "off" document
reloads the page with `?update=<id>`, which reopens the form under the right policy. The Record
link is a plain `<a>`, so it is a full load already.

## What to keep true

- No clinical value in a URL or a log line. That is why terminology search is a POST with the
  term in the body: a GET would write "HIV" into the access log of this app and the admin.
- A failed write here may offer "try again", because none of them moves money (cancelling and
  undoing a membership or subscription charge nothing). Updating a card may charge a past-due
  payment, but the admin's renewal is idempotent, so trying again never charges twice. Approvals are
  the exception and never offer a retry after an uncertain outcome (see
  [Approvals](../approvals/dev.md)).
