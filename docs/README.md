# Documentation

**Shipped documentation only** — developer guides (`dev.md`) and operator guides (`user.md`).
Tracked and readable by anyone with repository access.

Plans, runbooks, handoff notes, analysis and memory files belong in `agent-docs/`, which is
gitignored. Do not add them here.

| Area | Developer | Operator |
|---|---|---|
| [Interface & IA](ux/dev.md) | mobile-first layout, navigation, the action stack | — |
| [Architecture](architecture/dev.md) | structure, boundaries, what this app may not own | — |
| [Security](security/dev.md) | session, scoping, the rules that cannot be relaxed | — |
| [Care](care/dev.md) | current and past prescriptions, directions, the dose (titration) schedule | — |
| [Shop](shop/dev.md) | the patient's health goals, goal-based suggestions, Buy through the signed-in checkout handoff | — |
| [Approvals](approvals/dev.md) | the provider-added item accept/decline flow | [operator guide](approvals/user.md) |
| [Record](record/dev.md) | the order journey, shipments, Order again, medications/allergies/conditions, message preferences, record export, past visits, membership, subscriptions | — |
| [Tracking](tracking/dev.md) | why conversions fire server-side only | — |
| [Messaging](messaging/dev.md) | threads, polling with the provider's cursor, pausing, starting a conversation | — |
| [Lab results](labs/dev.md) | results list, flags, charts with the normal range, featured values, release and critical rules | — |
| [Vitals](vitals/dev.md) | capture and list, and why a failed save never offers a retry | — |
| [Brand forks](forks/dev.md) | a brand's own fork: the Sync framework pull request, where fork code goes | — |

- [`getting-started/dev.md`](getting-started/dev.md): stack, environment variables, how to run it, where things live, how to add a screen
