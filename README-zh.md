# dsh-retraction-watch

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[English](README.md) | 简体中文

**通过 Crossref 官方接口核查 DOI 的撤稿、关切声明与勘误状态，持续追踪状态变化并导出 Markdown / SARIF 报告。**

![dsh-retraction-watch 在 DeepSeek Harness Web UI 中的工具结果卡片](docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` · Node `^22.19.0 || >=24.9.0` · Apache-2.0 · 零运行时依赖
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**3,845**（2026-11-08 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-retraction-watch)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-retraction-watch` 基于 Crossref 官方更新元数据接口，对单篇或批量 DOI 进行撤稿（retraction）、编辑关切（expression of concern）、勘误（correction）及其他通告核查。每次检查均产出 REP 证据条目，并在本地追加写入时间线快照，自动识别后续状态跃迁（例如 `clear -> retracted`），同时支持导出 Markdown 表格与 SARIF 2.1.0 报告用于持续集成门禁。

## 快速上手

安装插件及 `dsh-research-core`：

```bash
dsh plugin --profile <name> add dsh-research-core dsh-retraction-watch
```

在 DSH 配置中启用插件（建议填写 `mailto` 以接入 Crossref polite pool）：

```yaml
plugins:
  "dsh-retraction-watch":
    enabled: true
    root: ".retraction-watch"
    mailto: "research@example.org"
```

安装后在对话中直接试一句：`用 retraction_check 核查 DOI 10.1038/s41586-020-2649-2 是否存在撤稿或更正通告`（批量监测参考文献可用 `retraction_watch`，导出 Markdown/SARIF 报告用 `retraction_report`）。

## 核心能力

- **单篇 DOI 撤稿核查（`retraction_check`）**：将 DOI 判定为 `retracted`、`concern`、`corrected`、`notice`、`clear` 或 `unknown`，并返回关联通告 DOI 与 REP 证据对象。
- **批量监测与时间线变更检测（`retraction_watch`）**：按 `maxBatch`、`minIntervalMs` 与 `batchConcurrency` 限流并发核查，追加记录时间线快照，自动标出 `clear -> retracted` 等状态变化。
- **CI 友好报告导出（`retraction_report`）**：将核查结果导出为易读 Markdown 表格及标准 SARIF 2.1.0 日志。
- **保守失败语义**：`clear` 仅表示 Crossref 当前未登记撤稿/关切通告（不代表论文必然无误）；若更新查询失败则返回 `unknown` 并附 `skipped` 标记，绝不误报 `clear`。

## 工作原理

![dsh-retraction-watch Crossref 核查与时间线追踪流程图](docs/assets/dsh-retraction-watch-flow-v5-light.svg)

针对每个 DOI，插件仅通过 HTTPS 访问 `api.crossref.org` 的两个端点：`GET /works/{doi}` 获取主记录元数据，`GET /works?filter=updates:{doi}` 检索指向该 DOI 的撤稿、关切或勘误通告。响应按 `cacheTtlMs`（默认 7 天）缓存在 `.retraction-watch` 目录，并以只追加日志记录历史状态，供后续 `retraction_watch` 对比状态变化。

## 命令、工具与界面

| 工具 | 用途 | 核心输出 |
|---|---|---|
| `retraction_check` | 核查单个 DOI 的 Crossref 元数据与更新通告 | 状态判定（`retracted`/`concern`/`corrected`/`notice`/`clear`/`unknown`）、通告 DOI、REP 证据 |
| `retraction_watch` | 批量核查 DOI 并与历史时间线快照比对 | 逐条状态、状态变更记录（如 `clear -> retracted`） |
| `retraction_report` | 面向人工审阅或 CI 流水线格式化核查结果 | Markdown 汇总表 + SARIF 2.1.0 报告 |

## 配置

支持 `enabled`、`root`（`.retraction-watch`）、`userAgent`、`mailto`、`timeoutMs`（`15000`）、`minIntervalMs`（`150`）、`retries`（`1`）、`maxRedirects`（`3`）、`cacheTtlMs`（`604800000`）、`maxBatch`（`50`）和 `batchConcurrency`（`3`）。完整配置说明见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **严格外联白名单**：仅向 `api.crossref.org` 发起 HTTPS GET 请求（`/works/{doi}` 与 `/works?filter=updates:{doi}`），受超时、重试与重定向次数上限约束。
- **判定语义边界**：`clear` 仅说明 Crossref 未登记相关通告，无法覆盖尚未向 Crossref 上报撤稿信息的期刊。
- **故障安全降级**：网络超时或更新查询异常时返回 `unknown` 与 `skipped` 检查标记，避免将未检状态误判为安全。
- **工作区本地缓存**：缓存文件与只追加时间线均保存在 `.retraction-watch` 内。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**：`^22.19.0 || >=24.9.0`
- **对等依赖**：`dsh-research-core ^0.1.0`、`@deepseek-ai/cordis`、`@deepseek-ai/schemastery`
- **运行时依赖**：无（零依赖）

## 扩展与进阶

- **联动 `dsh-cite-verify` 与 `dsh-research-skills`**：配合 `citation-audit` 或 `manuscript-preflight` 技能，将元数据核验与撤稿筛查整合到同一投稿前检查流程。
- **接入 CI 代码扫描**：利用 `retraction_report` 生成的 SARIF 2.1.0 文件，在拉取请求中自动拦截包含撤稿引用的稿件变更。

## FAQ

**返回 `clear` 是否意味着论文一定没有被撤稿？**
不是。`clear` 仅表示 Crossref 当前没有登记针对该 DOI 的撤稿、关切或勘误通告；若出版方尚未向 Crossref 提交更新记录，则不在覆盖范围内。

**如果 `api.crossref.org` 暂时不可达会怎样？**
工具会返回 `unknown` 并记录 `skipped` 检查项，不会误报为 `clear`。

**为什么建议配置 `mailto`？**
在请求中附带 `mailto` 联系方式可进入 Crossref polite pool，批量查询时稳定性更高。

## 生态与互操作

`dsh-retraction-watch` 产出的 REP 证据与 `dsh-research-core`、`dsh-cite-verify`、`dsh-research-skills` 及 `dsh-research-report` 原生互通。完整 PerryLink 插件家族见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm test
pnpm run build
```

基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
