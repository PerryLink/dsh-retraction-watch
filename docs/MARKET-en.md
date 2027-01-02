# Retraction & Correction Watch (`dsh-retraction-watch`)

> Retraction and correction monitoring plugin for DeepSeek Harness: queries official Crossref metadata and update notices, tracks per-DOI status in an append-only timeline, and exports REP snapshots, Markdown tables, and SARIF 2.1.0 reports.

## Who It Is For

- **Pre-submission reference screening**: Batch-check manuscript DOIs for retractions (`retracted`), expressions of concern (`concern`), and corrections (`corrected`).
- **Longitudinal monitoring**: Detect status transitions across runs (such as `clear -> retracted`) via an append-only local timeline.
- **CI manuscript gates**: Emit SARIF 2.1.0 logs via `retraction_report` to block merges referencing retracted papers.

## Core Tools

- `retraction_check`: Checks a single DOI against Crossref metadata and update notices, returning status, linked notice DOIs, and REP evidence.
- `retraction_watch`: Rate-limited concurrent batch check with append-only timeline diffing.
- `retraction_report`: Formats audit items as a Markdown summary table or SARIF 2.1.0 log.

## Quick Install

```bash
dsh plugin --profile <name> add dsh-research-core dsh-retraction-watch
```

Set `mailto` for Crossref's polite pool, and pair with `dsh-cite-verify`, `dsh-research-skills`, and `dsh-research-report` for full citation auditing.

## Security & Compatibility

- Strict outbound allowlist: HTTPS requests go only to `api.crossref.org` (`GET /works/{doi}` and `GET /works?filter=updates:{doi}`), bounded by `timeoutMs`, `retries`, and `maxRedirects`.
- Conservative semantics: `clear` strictly means no Crossref notice is currently registered; failed update queries degrade to `unknown` with a `skipped` check rather than false `clear`.
- Local cache and append-only timeline stay inside `.retraction-watch`; compatible with DSH `>=0.4.0-rc.1 <0.5.0-0` and Node `^24.22.3 || >=26.13.1`; Apache-2.0 license.
