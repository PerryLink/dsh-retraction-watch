# Changelog

## [Unreleased]

## [0.1.20] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.1.19] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.1.18] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.1.17] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.16] - 2026-12-22

- Migrate peer/dev dependency from scoped `@perrylink/dsh-research-core` to bare `dsh-research-core`.

## [0.1.15] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.14] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.1.13] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.12] - 2026-12-15

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies aligned to the 0.3 line.

### Fixed

- Docs: fix the version line in `README.md` — the English edition carried the Chinese sentence — and add the version line to the Chinese, Spanish, Portuguese and Hindi READMEs (`0.1.11`). No code/API change.

## [0.1.11] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool results are this plugin's genuine `retraction_check` + `retraction_report` output on the repo's inline offline Crossref fixtures: DOI 10.5555/cited.2020.001 is retracted (notice 10.5555/n.1) and the report renders the Markdown table plus SARIF 2.1.0 with the clear-means-no-notice caveat. `capture.json` (new) and `screenshots.json` (new) record the capture as `real: true` together with the session fixture, generation command, selectors, assertions and sha256, plus how the input was constructed (inline offline test fixtures; no network). README version line synced to 0.1.11; `src/version.ts` bumped with `package.json`. Generated banner/flow/demo images stay in docs/assets as illustrative mockups. No code/API change.

## [0.1.10] - 2026-12-13

### Changed

- Docs structure: added the canonical PerryLink family table where missing, made relative image URLs absolute (raw.githubusercontent.com), and added a compatibility section where absent. No code/API change.

## [0.1.9] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.1.8] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.1.7] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.6] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.5] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.1.4] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.1.3] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.1] - 2026-11-08

### Changed

- Release-engineering refresh: CHANGELOG accuracy, package metadata and authors; no runtime changes.

## [0.1.0] - 2026-11-08

### Fixed

- Re-checking the same Crossref answers no longer fails with `STORE_ERROR`:
  evidence identity includes the checks and retrieval times come from the
  immutable snapshots, so unchanged answers dedupe.
- The first observation of a DOI is no longer reported as `changed: true`:
  `changed` now requires a recorded previous status that differs, matching the
  tool description.
- A transient update-query 5xx was cached for the full TTL and replayed as
  `unknown`; only 2xx/3xx answers are cached now.
- `mailto` was documented as the Crossref polite-pool contact but never sent.
  It is now added to both Crossref requests and stripped from cached/stored
  URLs so the address does not leak into evidence.
- `package.json#author` said `dsh-statcheck contributors`.

First release: retraction and correction monitoring.

### Added

- `retraction_check`: per-DOI status from two **verified** Crossref queries
  (`/works/{doi}` and `/works?filter=updates:{doi}`), with notice DOIs,
  expression-of-concern/correction distinction, and REP evidence holding both
  provider responses.
- `retraction_watch`: bounded-concurrency bibliography check with an
  append-only timeline and change detection (`clear → retracted`).
- `retraction_report`: Markdown + SARIF 2.1.0.
- `clear` carries an explicit absence-of-evidence caveat; `unknown` is never
  collapsed into `clear`; a failed update query is a `skipped` check.
- Bounded HTTP client (allowlist, manual redirect re-validation, timeout,
  interval, retry) with an injectable fetch for offline tests.
- 23 tests; manual sample table in the README.

### Notes

- Retraction Watch ingestion is out of scope in v0.1 (licence/coverage review
  required first).
- No scheduler: the caller decides when to poll.
