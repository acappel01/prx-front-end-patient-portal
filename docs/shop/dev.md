# Shop

The patient's health goals and what they suggest, bought at the storefront checkout with the
patient signed in. Nothing is bought in the portal.

## Data

One read, server-side: `GET /patient/shop` (admin `PatientShopService`). The admin decides
everything; this screen only lays it out, so a mobile app gets the same answer.

| Field | Use |
|---|---|
| `available` | false when the admin turned the shop off (Settings > Checkout & payments > Returning patients > Shop in the patient portal) or there is no storefront; the page shows the empty state and nothing else is sent. |
| `goals.source` | `portal` (picked here), `quiz` (from their latest intake quiz, until they pick) or `none`. `lib/shop.js` `goalSourceNote()` words it. |
| `goals.items` | `{slug, name, description, icon, color, rating}`; `rating` 1-10 shown as one of three words (`importanceOf()`). |
| `available_goals` | What the picker offers: the goals the site's quiz offers. |
| `suggestions` | Cards, best first, already filtered by the admin's eligibility rules (sex and age from the chart). `why` names the patient's goals each serves; `first_line` marks the admin's default answer, shown as **Best match** on the first card only. |
| `unmatched` | Goals that suggest nothing: `restricted` (not suitable for this patient; offers Talk) or `unmapped` (nothing set up yet). `unmatchedNote()` words both. |
| `limits.max_goals` | The picker's cap (6). |
| `catalog_url` | "Browse everything", the storefront's shop. |
| `copy` | `{intro, note}`: the admin's wording (Settings > Patient portal > Wording), shown under the title and under the suggestions. `shopCopy()` trims it; an older admin sends none, so the intro is left out and the note keeps the page's original wording (`DEFAULT_SHOP_NOTE`). The page holds no other wording for these. |

## Writes

Both go through the same-origin proxy (`lib/portalProxy.js` allowlist):

- `POST /patient/shop/goals` `{goals: [{slug, rating}]}` from `GoalPicker` (`goalsPayload()`),
  then `router.refresh()` so the server re-ranks. An empty list clears the goals; it does not bring
  the quiz's back.
- `POST /patient/shop/checkout` `{type, id}` from `HandoffButton` (Buy). The answer's `url` must
  match `HANDOFF_URL` and is opened at once with a full navigation (single use, five minutes).

`components/checkout/HandoffButton.jsx` is shared with **Order again** (`OrderAgainButton` is a thin
wrapper). Its props are plain values only: it is rendered from server components, which cannot pass
functions to a client component.

## Look

Goal chips and picker options take the admin's goal colour as `--prx-goal` (`goalStyle()` accepts
a hex colour or a colour name only, as the value is admin text), else the brand. Suggestions are a
one-column list on a phone and two columns from 720px. Product images are admin-hosted, which
`img-src` allows; any other host is logged once (`warnIfImageBlocked`) and the shop icon shows.

## Entry points

`/shop` is not one of the five tabs. Home's **Shop for your goals** shortcut comes from the admin's
`quick_actions` (sent only while the shop is on). The admin places, renames or hides it under
Settings > Patient portal > Home shortcuts.

## Files

- `app/(portal)/shop/page.jsx`
- `components/shop/GoalPicker.jsx`, `components/shop/SuggestionCard.jsx`
- `components/checkout/HandoffButton.jsx` (also `components/record/OrderAgainButton.jsx`)
- `lib/shop.js` (tested in `scripts/shop.test.mjs`); allowlist entries in `lib/portalProxy.js`
  (`scripts/security.test.mjs`); icons `shop`, `target` in `components/ui/Icon.jsx`
- Styles: "Shop: goals and suggestions" in `public/scss/main.scss`
