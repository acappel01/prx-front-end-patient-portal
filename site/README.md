# site/: this fork's own code

The framework portal ships this folder with nothing but this README and never
adds files here, so a brand fork can keep its own components and helpers here
without conflicting with a framework sync. A fork's own screens go in
`app/(site)/`, which the framework never uses either.

Import from here as `@/site/...`. The rules in the main README still apply: no
tracking tags, `no-store` and `noindex`, no provider credentials.

See [docs/forks/dev.md](../docs/forks/dev.md).
