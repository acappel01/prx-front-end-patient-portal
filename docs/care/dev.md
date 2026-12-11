# Care

Care is the treatment running now, then everything prescribed before. The admin decides what is
current, words every status and dates any dose schedule; this app lays it out. Nothing is stored
here.

## Screens

| Route | What it shows | Admin call | Files |
|---|---|---|---|
| `/care` | the approvals notice, each current prescription (directions first, instructions, dose schedule, supply, status, refills, prescriber), the provider-reviewed safety notes, then past prescriptions collapsed | `GET /patient/care` (`{current, past, safety_notes}`) and `GET /patient/approvals` (the notice) | `app/(portal)/care/page.jsx` |
| `/care/approvals` | items the provider added after the visit | see [Approvals](../approvals/dev.md) | `app/(portal)/care/approvals/page.jsx` |

Shared pieces:

- `components/care/PrescriptionCard.jsx`: one prescription. Full card for current ones; `compact`
  is a `<details>` row for past ones (name, status, date; directions one tap away).
- `components/care/DoseSchedule.jsx`: the titration schedule. It draws the admin's
  `titration.steps` (`done`, `current`, `upcoming`) on the order journey's timeline styles
  (`.prx-journey`), so "where am I in this" looks the same on Care and on an order. The summary line
  ("Now: 0.5 mg, once weekly. Next: 1 mg … from about Jan 2.") comes from the admin.
- `lib/format.js` `calendarDate`: step dates are calendar dates, formatted in UTC.

## Rules

- **Directions lead.** "How to take it" is the first thing under each medicine name.
- **Schedule dates say "about", every time.** The provider records steps as days from the start of
  treatment, not the day the patient started, so the admin dates them from `prescribed_at`. The note
  under every schedule says the first dose is the real day 1 and the care team's directions come
  first.
- **No clinical notes.** The admin's `prescriptions` spec drops the provider's `clinical_notes`;
  only what was written for the patient (directions, instructions) is shown.
- **Safety notes are the provider's words.** Only notes the provider reviewed come (PRX-6e), with
  who reviewed them and whether they were discussed with the patient. The screen adds no advice of
  its own, only a link to Talk.
- **Drafts never show**, and past prescriptions are collapsed so they never read as current.
