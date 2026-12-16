# IPSC What-if

An AI-implemented tool to create scenarios different from the real scoreboard results.

A calculator for IPSC match results scored with the Comstock system: it rebuilds a Match's Official Results and lets a Competitor change a Stage Result to see how the ranking would have changed. See [`CONTEXT.md`](CONTEXT.md) for the domain language and [`docs/adr/`](docs/adr/) for the main decisions.

Unofficial tool, not affiliated with FITDS or IPSC. The only Official Results are those published by the match organiser.

## Development

Requires Node 24 (see `.nvmrc`).

```sh
npm install
npm run dev        # local dev server
npm test           # Vitest
npm run typecheck
npm run lint       # includes react/jsx-no-literals: UI text goes through src/i18n
npm run format     # Prettier; CI runs format:check
npm run build      # static site in dist/
```

## Test fixtures

Tests run on pseudonymised fixtures in [`fixtures/`](fixtures/): the positioned text pieces of real sample Match PDFs, with every Competitor shown as `COMPETITOR <number>`. The real PDFs contain personal data and stay in the git-ignored `doc/` folder (ADR 0002), so only the maintainer can regenerate the fixtures:

```sh
npm run fixtures   # reads the PDFs listed in fixtures/manifest.ts
```

The generator refuses to write if any name is left, and a test fails if a "SURNAME, NAME" string ever reaches a committed fixture.

Every user-facing string lives in [`src/i18n/it.ts`](src/i18n/it.ts); Italian is the only locale for now.

## Deployment

Every push to `main` runs the checks and deploys the site to GitHub Pages (`.github/workflows/deploy.yml`). Pull requests run the same checks without deploying (`.github/workflows/ci.yml`). No analytics or trackers.

One-time setup: in the repository's Settings → Pages, set **Source** to **GitHub Actions**. Until then the deploy job fails.

## Licence

[MIT](LICENSE)
