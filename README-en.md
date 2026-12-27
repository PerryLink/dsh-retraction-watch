# dsh-retraction-watch

[![npm version](https://img.shields.io/npm/v/dsh-retraction-watch?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-retraction-watch)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-retraction-watch?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-retraction-watch?ref=badge)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

**Retraction and correction monitoring for DeepSeek Harness: queries Crossref work and update notices, tracks per-DOI status (retracted, concern, corrected, notice, clear, unknown) in an append-only timeline, and outputs REP v1 snapshots, Markdown, and SARIF.**

<!-- automd:compat -->
> Compatibility: DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · License `Apache-2.0`
<!-- /automd:compat -->

> Community plugin maintained by PerryLink (not affiliated with DeepSeek).

## Quick Start

1. Install in your DSH profile:

```bash
dsh plugin --profile <name> add dsh-retraction-watch
```

2. Verify the plugin is mounted:

```bash
# macOS / Linux
dsh --profile <name> --dump-config | grep -A4 'perrylink-retraction-watch'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'perrylink-retraction-watch' -Context 0,4
```

3. Uninstall anytime:

```bash
dsh plugin --profile <name> remove dsh-retraction-watch
```

### Try this first after install

> Use dsh-retraction-watch to run a quick dry-run check on my current workspace and summarize the results.

### Install from DSH Desktop Marketplace

Browse all PerryLink plugins inside DSH Desktop: **Marketplace -> Sources -> Add Source -> paste** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **-> Select**. Installation still goes through npm identity verification and your confirmation.

## Tools & Capabilities

| Tool | Permission / Risk | Purpose |
| --- | --- | --- |
| `retraction_check` | Check one DOI against Crossref metadata and update notices | Status (`retracted`/`concern`/`corrected`/`notice`/`clear`/`unknown`), notice DOIs, REP evidence |
| `retraction_watch` | Batch-check DOIs and compare against prior timeline snapshots | Per-DOI status, detected status transitions (e.g. `clear -> retracted`) |
| `retraction_report` | Format retraction check items for review or CI | Markdown summary table + SARIF 2.1.0 report |

## Permissions & Security Boundary

- **Declared Capabilities**: `tools:register`
- **Local-First Execution**: Runs inside your local DeepSeek Harness runtime with zero telemetry sent to PerryLink.
- **Compatibility**: DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25 || >=26.13.1`.

## Development & License

```bash
pnpm install
pnpm test
```

Released under the Apache-2.0 License.

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`).
