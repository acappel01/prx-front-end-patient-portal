# Brand forks

A brand can run its own fork of this portal (by convention `<brand>-portal`),
so it can carry code of its own and still take every framework update as a
reviewed pull request. The mechanism is the same for all three apps (admin,
storefront, portal) and is described in full in the admin's documentation:
**Documentation > Brand forks** (`docs/forks/dev.md` in
PRX-Client-Backend-Framework). This page covers what is particular to the
portal.

## How a sync reaches a fork

- On every push to this repository's `main`,
  `.github/workflows/notify-forks.yml` sends a `framework-updated` event to
  each fork in the `FORK_REPOS` Actions variable.
- In a fork, `.github/workflows/sync-upstream.yml` merges this repository's
  `main` into the `framework-sync` branch and opens or updates the pull
  request **Merge framework portal updates**. It also runs every Monday and
  from **Actions > Sync framework > Run workflow**. Nothing merges on its own;
  the fork's CI runs lint, typecheck, tests and the build on the pull request.
- A conflict stops the run and names the files in the job log. Merge by hand:
  `git fetch upstream && git merge upstream/main`.

| Where | What |
|---|---|
| This repository: Actions variable `FORK_REPOS` | The forks, comma-separated. The admin's `scripts/provision/new-site.sh` adds each new one |
| This repository: Actions secret `FORKS_DISPATCH_TOKEN` | Fine-grained token with Contents read and write on every fork |
| Each fork: Actions secret `SYNC_TOKEN` | Fine-grained token on the fork with Contents, Workflows and Pull requests read and write |
| Each fork: Actions secret `FRAMEWORK_TOKEN` | Not needed while this repository is public. If it is made private: Contents read on it |

A fork must share this repository's history (create it by pushing this
repository's `main` into the new, empty repository, as the provisioning script
does). A fork that began as a copy of the files needs one bootstrap merge; see
the admin's guide.

## Where a fork's own code goes

The portal's look, copy and modules come from the admin, so most brands need no
code here. When one does, keep it in **new files only**, so a sync never
conflicts:

| Path | For |
|---|---|
| `site/` | The fork's components and helpers (import as `@/site/...`). The framework ships only `site/README.md` and never adds to it |
| `app/(site)/` | The fork's own screens. A route group adds pages without touching framework routes; the framework never uses this group |

Editing a framework file (a screen, `lib/`, the navigation) means resolving it
by hand on later syncs. Prefer a change here, in the framework, behind a portal
module or setting in the admin, so every brand can switch it on.

Everything in `site/` and `app/(site)/` is held to the same rules as the rest
of the portal (see the [README](../../README.md#non-negotiables)): no tracking
tags, `no-store` and `noindex`, no provider credentials.

## File inventory

| Kind | Path |
|---|---|
| Workflows | `.github/workflows/notify-forks.yml`, `.github/workflows/sync-upstream.yml` |
| Fork folder | `site/README.md` |
| Typecheck coverage | `jsconfig.json` (`include` lists `site/`) |
