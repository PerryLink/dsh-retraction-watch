# dsh-retraction-watch

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](package.json) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

**Check DOIs for retractions, expressions of concern, and corrections via Crossref, track status changes over time, and export Markdown or SARIF reports.**

![dsh-retraction-watch tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**3,845**（2026-11-08 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-retraction-watch)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### Try This First

> Run `retraction_check` on DOI `10.1038/s41586-020-2649-2`, or audit a reference list with `retraction_watch` and export a SARIF report via `retraction_report`.

## Overview

`dsh-retraction-watch` checks individual DOIs or batches of references against official Crossref update metadata to surface retractions, expressions of concern, corrections, and related editorial notices. Every check emits REP evidence items, records append-only timeline snapshots so later status flips (such as `clear -> retracted`) are detected automatically, and exports audit results as Markdown tables or SARIF 2.1.0 for CI pipelines.

## Quick Start

Install the plugin alongside `dsh-research-core`:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-retraction-watch
```

Configure the plugin (adding a `mailto` contact is recommended for Crossref's polite pool):

```yaml
plugins:
  "dsh-retraction-watch":
    enabled: true
    root: ".retraction-watch"
    mailto: "research@example.org"
```

Try a first prompt in chat: `Use retraction_check on DOI 10.1038/s41586-020-2649-2` (or run `retraction_watch` on a manuscript's reference list and export with `retraction_report`).

## Core Capabilities

- **Single-DOI status audit (`retraction_check`)**: Classifies a DOI as `retracted`, `concern`, `corrected`, `notice`, `clear`, or `unknown`, returning linked notice DOIs and REP evidence objects.
- **Batch monitoring with timeline diffing (`retraction_watch`)**: Checks up to `maxBatch` DOIs concurrently (throttled by `minIntervalMs` and `batchConcurrency`), appends results to an append-only timeline, and highlights status transitions such as `clear -> retracted`.
- **CI-ready reporting (`retraction_report`)**: Exports check results as a readable Markdown table or a SARIF 2.1.0 log for automated manuscript checks.
- **Conservative failure semantics**: A `clear` verdict strictly means no Crossref notice is currently registered (never proof of validity); if the Crossref updates query fails, the status degrades to `unknown` with a `skipped` check rather than a false `clear`.

## How It Works

![dsh-retraction-watch Crossref verification and timeline workflow](docs/assets/dsh-retraction-watch-flow-v5-light.svg)

For each DOI, the plugin queries two HTTPS endpoints on `api.crossref.org`: `GET /works/{doi}` for record metadata and `GET /works?filter=updates:{doi}` for cross-referenced retraction, concern, or correction notices. Responses are cached locally for `cacheTtlMs` (default 7 days) under `.retraction-watch`, rate-limited by `minIntervalMs`, and appended to a local timeline log so subsequent `retraction_watch` runs detect newly issued notices.

## Commands, Tools & UI

| Tool | Purpose | Key Output |
|---|---|---|
| `retraction_check` | Check one DOI against Crossref metadata and update notices | Status (`retracted`/`concern`/`corrected`/`notice`/`clear`/`unknown`), notice DOIs, REP evidence |
| `retraction_watch` | Batch-check DOIs and compare against prior timeline snapshots | Per-DOI status, detected status transitions (e.g. `clear -> retracted`) |
| `retraction_report` | Format retraction check items for review or CI | Markdown summary table + SARIF 2.1.0 report |

## Configuration

Configurable parameters include `enabled`, `root` (`.retraction-watch`), `userAgent`, `mailto`, `timeoutMs` (`15000`), `minIntervalMs` (`150`), `retries` (`1`), `maxRedirects` (`3`), `cacheTtlMs` (`604800000`), `maxBatch` (`50`), and `batchConcurrency` (`3`). See [docs/configuration.md](docs/configuration.md) for the full parameter reference.

## Security Boundaries, Permissions & Known Limitations

- **Restricted outbound allowlist**: Outbound network traffic is limited strictly to HTTPS requests against `api.crossref.org` (`GET /works/{doi}` and `GET /works?filter=updates:{doi}`), bounded by `timeoutMs`, `retries`, and `maxRedirects`.
- **No proof of validity**: `clear` indicates only that Crossref has no registered retraction, concern, or correction notice for the DOI; notices not yet deposited in Crossref will not appear.
- **Fail-safe uncertainty**: Network failures or incomplete update queries return `unknown` with a `skipped` check flag instead of reporting `clear`.
- **Workspace-scoped cache**: Cached responses and append-only timeline logs stay inside `.retraction-watch`.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Peer dependencies**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/schemastery`
- **Runtime dependencies**: None (zero dependencies)

## Extensions & Advanced Usage

- **Pair with `dsh-cite-verify` and `dsh-research-skills`**: Run `citation-audit` or `manuscript-preflight` to combine metadata resolution with Crossref retraction screening.
- **CI integration with SARIF 2.1.0**: Pipe `retraction_report` SARIF output into code-scanning workflows to block merges containing retracted references.

## FAQ

**Does `clear` guarantee a paper has never been retracted?**
No. `clear` only means Crossref currently holds no registered update notice for that DOI. Journals that have not deposited retraction notices with Crossref are outside Crossref's coverage.

**What happens if `api.crossref.org` is temporarily unreachable?**
The tool returns `unknown` with a `skipped` check entry rather than falsely marking the reference as `clear`.

**Why should I set `mailto` in configuration?**
Crossref routes requests with a contact email in `mailto` to its polite pool, providing more reliable throughput during batch checks.

## Ecosystem & Interoperability

`dsh-retraction-watch` emits REP evidence compatible with `dsh-research-core`, `dsh-cite-verify`, `dsh-research-skills`, and `dsh-research-report`. See the full catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm test
pnpm run build
```

Licensed under the [Apache-2.0](LICENSE) license.

<!-- automd:footer -->
<!-- /automd:footer -->

### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。
