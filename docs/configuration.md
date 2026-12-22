# Configuration & Tool Reference (`dsh-retraction-watch`)

## Plugin Configuration

| Key | Type | Default | Description |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Set to `false` to disable mounting all tools. |
| `root` | `string` | `.retraction-watch` | Directory for REP snapshots, cache, timeline, and records. |
| `userAgent` | `string` | `dsh-retraction-watch/0.1.0 (...)` | HTTP `User-Agent` header sent to Crossref. |
| `mailto` | `string` | — | Optional Crossref polite-pool contact email (excluded from stored evidence). |
| `timeoutMs` | `number` | `15000` | Per-request timeout in milliseconds. |
| `minIntervalMs` | `number` | `150` | Minimum per-host request interval in milliseconds. |
| `retries` | `number` | `1` | Bounded retry count for transient failures. |
| `maxRedirects` | `number` | `3` | Maximum manual redirects, each re-validated against the allowlist. |
| `cacheTtlMs` | `number` | `604800000` | Response cache TTL (7 days; pass `fresh` to bypass). |
| `maxBatch` | `number` | `50` | Maximum DOIs per `retraction_watch` call. |
| `batchConcurrency` | `number` | `3` | Concurrent Crossref requests per batch. |

## Tools & Statuses

| Tool | Inputs | Outputs |
|---|---|---|
| `retraction_check` | `{ doi, fresh? }` | Per-DOI status (`retracted`, `concern`, `corrected`, `notice`, `clear`, `unknown`), notice DOIs, and REP evidence holding both Crossref responses. |
| `retraction_watch` | `{ dois[], fresh? }` | Batch check with append-only timeline change detection (e.g. `clear -> retracted`). |
| `retraction_report` | `{ items[] }` | Markdown table and SARIF 2.1.0 output (retractions/concerns as errors, corrections as warnings). |

Verified Crossref endpoints: `GET /works/{doi}` and `GET /works?filter=updates:{doi}` over HTTPS to `api.crossref.org` only. `clear` indicates no registered Crossref notice, never proof of scientific validity; failed notice queries return `unknown` with a `skipped` check.
