<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-retraction-watch/main/docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png" width="100%" alt="dsh-retraction-watch 真实工具结果卡片：DeepSeek Harness Web UI 中 retraction_report 工具调用展开后的输入参数与工具真实返回的撤稿状态核查与报告（retracted：Crossref 撤稿通知 10.5555/n.1 指向该 DOI；retraction_report 渲染 Markdown 表格与 SARIF 2.1.0，并重申 `clear` 只表示没有登记在册的通知）">

<sub>真实截图（2026-12-13，DSH <code>dsh-v0.3.0-rc.1</code>）：Web UI 对 <code>retraction_report</code> 工具结果的真实渲染——输入为仓内 `test/tools.spec.ts` 的内联离线 Crossref 夹具（DOI 10.5555/cited.2020.001，撤稿通知 10.5555/n.1），输出是工具真实返回的撤稿状态核查与报告（retracted：Crossref 撤稿通知 10.5555/n.1 指向该 DOI；retraction_report 渲染 Markdown 表格与 SARIF 2.1.0，并重申 `clear` 只表示没有登记在册的通知）。会话由真实工具输出构造成 fixture 再交给宿主读取并渲染，非示意图。</sub>

# dsh-retraction-watch

当前版本 `0.1.15`。

**你引用的论文，后来有没有被撤稿或更正？**

*Crossref 工作记录 + 已实测的 `filter=updates:<doi>` 查询、逐 DOI 状态、可见变化的追加式时间线，以及可复读的 REP 证据。`clear` 只表示没有登记在册的通知，绝不是“这篇论文没问题”。*

[English](README.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()

</div>

---

## 它做什么

- `retraction_check(doi)` → `retracted` / `concern` / `corrected` / `notice` / `clear` / `unknown`，并附通知 DOI，以及一条包含两次 Crossref 响应的 REP 证据记录。
- `retraction_watch(dois)` → 对一份参考文献列表做同样的检查，并**检测变化**：时间线记录每一次观察到的状态，因此“clear → retracted”会作为变化报出。
- `retraction_report(items)` → Markdown 表格 + SARIF 2.1.0（撤稿/关注 = error，更正 = warning）。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-retraction-watch/main/docs/assets/dsh-retraction-watch-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-retraction-watch/main/docs/assets/dsh-retraction-watch-flow-v5-light.svg" width="100%" alt="dsh-retraction-watch 结构图：一个 DOI 经 Crossref 工作记录与已实测的 filter=updates 查询解析，把 update-to 类型按撤稿优先归并为单一状态，每次观察都追加到时间线、存成不可变 REP 快照，并渲染为 Markdown 或 SARIF；图内是真实的工具名、查询与字段名，五语共用同一张图">
</picture>

*结构：查询 → 推导 → 记录；`status` 与 `changed` 是两条输出，更新查询失败记为 `skipped` 检查、状态保持 `unknown`，绝不会变成 `clear`。图内只有工具名、查询与字段名，五语共用同一张结构图。*

README 的 hero 已换成**真实工具结果截图** `docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png`：`retraction_report` 在仓内 `test/tools.spec.ts` 的内联离线 Crossref 夹具（DOI 10.5555/cited.2020.001，撤稿通知 10.5555/n.1）上真实运行（本地执行 `tool.execute()` + `tool.output.render()`；输入与 provider 回答取自仓内测试夹具或内置资源，构造说明记在同目录 `capture.json`），其输出经 `make-session.mjs` 构造成宿主校验通过的 v4 会话 fixture，再由隔离 `DSH_HOME` 中的 DSH dsh-v0.3.0-rc.1 Web UI 渲染并用 Playwright 截图（2026-12-13；采集管线见 [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)）。程序生成的旧 hero、流程图与演示图保留在 `docs/assets/` 供外链使用，均为示意图。

## 已验证的数据源能力（不是猜的）

| 查询 | 结果 |
|---|---|
| `GET /works/{doi}` | 被引用的工作；若其中带有 `update-to`，说明这个 DOI 本身就是一条通知 |
| `GET /works?filter=updates:{doi}` | 更新该 DOI 的工作 —— **实测可用，HTTP 200**（2026-11-08） |
| `GET /works?filter=update-to:{doi}` | **不存在**，HTTP 400 |
| `filter=relation.type:is-retracted-by` | **不是合法的 relation type**，HTTP 400 |

插件只使用这两条可用的查询。更新查询失败时，报告 `unknown` 和一项 `skipped` 检查 —— 绝不会报 `clear`。

## 状态含义

| 状态 | 含义 |
|---|---|
| `retracted` | 有撤稿通知指向该 DOI |
| `concern` | 有关注声明指向它 |
| `corrected` | 有更正通知指向它 |
| `notice` | 有其他类型的更新通知指向它 |
| `clear` | Crossref **没有登记**更新通知 |
| `unknown` | DOI 不在 Crossref，或查询失败 |

`clear` 表示“没有证据”，而不是“证据表明有效”：Crossref 通知可能滞后于发表，而且 v0.1 **不查询** Retraction Watch 的覆盖范围。`unknown` 永远不会被并入 `clear`。

## 它不做什么

- **不接入 Retraction Watch**（接入前需先核对许可与覆盖范围）。
- **不做质量判断**：有更正不代表论文有错，撤稿理由也不作评估。
- **不做抓取**：除这两条 Crossref 查询外不再抓取其他内容；不碰 CNKI，也不碰 Sci-Hub。
- **不做定时运行**：每次调用工具时才更新时间线；调度由宿主（`dsh-jobs`）或用户负责。

## 兼容性与安装

| | |
|---|---|
| DeepSeek Harness | `dsh-v0.3.0-rc.4`（最近核验 2026-12-18）；`engines.dsh`：`>=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0`；DSH peer 包范围见 `package.json`。 |
| Node | `^22.19.0 \|\| >=24.9.0`（实测 `24.22.1`），仅 ESM |
| Peer 依赖 | `@perrylink/dsh-research-core ^0.1.0`、`@deepseek-ai/cordis ^4.0.5-alpha.1 || ~4.2.0-alpha.3`、`@deepseek-ai/dsh-tools`、`@deepseek-ai/schemastery ^3.18.5-alpha.1 || ~3.20.0-alpha.3` |
| 运行时依赖 | **零** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-retraction-watch
dsh --profile <name> --dump-config | grep dsh-retraction-watch
```

## 配置

| 键 | 默认值 | 含义 |
|---|---|---|
| `enabled` | `true` | `false` 时不挂载任何内容 |
| `root` | `.retraction-watch` | 存储、缓存、时间线与记录的根目录 |
| `userAgent` | `dsh-retraction-watch/0.1.0 (…)` | 发送给 Crossref |
| `mailto` | — | Crossref polite pool 联系方式（可选） |
| `timeoutMs` | `15000` | 单次请求的超时 |
| `minIntervalMs` | `150` | 同一 host 的最小间隔 |
| `retries` / `maxRedirects` | `1` / `3` | 有界的重试与重定向预算 |
| `cacheTtlMs` | `604800000` | 响应缓存（7 天；`fresh` 绕过） |
| `maxBatch` / `batchConcurrency` | `50` / `3` | `retraction_watch` 的上限 |

## 安全边界

- 仅使用 HTTPS，采用精确 host 白名单（`api.crossref.org`），URL 中不带凭据，不使用自定义端口。
- 重定向手动跟随，**每一跳都会重新校验**是否在白名单内。
- 响应以不可变快照形式存储；证据只记录 URL，绝不记录密钥。
- 缓存响应是尽力而为：缓存失败只算未命中，绝不作为检查结果。

## 评测

![dsh-retraction-watch 评测：本 checkout 里真实跑通的测试套件 —— 4 个文件 24 条测试全过，覆盖通知类型映射、状态推导、运行时/时间线、工具与挂载契约](https://raw.githubusercontent.com/PerryLink/dsh-retraction-watch/main/docs/assets/dsh-retraction-watch-demo.gif)

*示意渲染（Illustrative mockup）：由真实命令输出渲染的示意帧，不是真实截图。*

*动图是真实的 `pnpm exec vitest run --reporter=verbose` 输出与包门禁（2026-11-21 复跑；当前套件共 24 条测试）。套件里每个 Crossref 回答都用脚本替身，整次运行不联网。*

**24 个测试**，分布在四个文件：更新类型映射、通知过滤、聚合状态优先级、检查构造（clear / retracted / unknown / 网络失败）、运行时（撤稿、带保留说明的 clear、404 → unknown、更新查询失败 → unknown、更正、非法 DOI、重复核查不产生证据冲突、瞬时 5xx 不写入缓存、polite pool 联系方式不写入已存证据）、跨三次运行的时间线变化检测（首次观察不算变化）、批量逐项隔离、批量上限、工具 schema/渲染器、包契约。

人工样例集（本插件不声称基准测试结果；其正确性来自 Crossref 契约，而不是学习得到的判定）：

| 场景 | 预期 | 覆盖 |
|---|---|---|
| 有撤稿通知指向该 DOI | `retracted`，检查 `fail` | 测试 |
| 有更正通知 | `corrected`，检查 `warn` | 测试 |
| 有关注声明 | `concern`，检查 `fail` | 测试 |
| 无通知 | `clear` + 无通知说明 | 测试 |
| DOI 不在 Crossref | `unknown`，`not_found` skipped | 测试 |
| 更新查询 5xx | `unknown`，`network_error` skipped | 测试 |
| 两次运行之间状态变化 | `changed: true`、`previousStatus` | 测试 |
| 首次观察某个 DOI | `changed: false`，无 `previousStatus` | 测试 |

## 已知限制（v0.1）

- 不查询 Retraction Watch 数据，仅覆盖 Crossref。
- 没有 Crossref `update-to` 链接的通知在此不可见。
- 时间线是追加式 JSONL，不做压缩合并；书目很大时需手工裁剪。
- 没有邮件/webhook 告警；轮询必须由调用方驱动。

## 许可

Apache-2.0。运行时不含第三方代码。

## 家族与致谢

<details>
<summary>展开全部插件</summary>

| 插件 | 状态 |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 已退役 — 见仓库 README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 已退役 — 见仓库 README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 已退役 — 见仓库 README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
