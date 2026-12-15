# Static site on GitHub Pages, with a stateless relay for FITDS

The app is a static site on GitHub Pages: it parses PDFs and computes Scenarios in the browser, and keeps imported Matches only in that browser's storage, forgetting any Match not opened for 180 days. There is no backend of ours that stores results or personal data. FITDS's match-list JSON (`/front/archive/search/matches`) and its result PDFs send no CORS headers, so the browser cannot read them directly. The match picker (planned after v1) therefore goes through a stateless Cloudflare Worker that relays only those FITDS URL patterns and stores nothing. In parallel we ask FITDS to allow our origin via CORS, which would let us delete the relay.

## Considered Options

- **Harvesting FITDS into the repo with a scheduled GitHub Action.** Rejected: it would republish ~hundreds of real people's results in a public repository. A catalogue-only harvest still leaves the PDF blocked by CORS.
- **Our own backend.** Rejected: hosting cost, and it would hold personal data.

## Consequences

- v1 imports by PDF upload only; the picker arrives with the relay.
- Real PDFs stay out of git. Committed test fixtures are pseudonymised: every name becomes "COMPETITOR <number>" and membership numbers are removed, while competitor numbers, Match titles and all results stay as published so tests can reproduce the official numbers. Joined with FITDS's public PDFs they can be re-identified, but they add nothing FITDS does not already publish, and no name is ever republished.
