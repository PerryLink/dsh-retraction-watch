# 撤稿与更正监测（`dsh-retraction-watch`）

> 面向 DeepSeek Harness 的撤稿与更正监测插件：查询官方 Crossref 文献与更新通告，记录逐 DOI 状态与追加式变更时间线，并输出 REP 快照、Markdown 与 SARIF 2.1.0 报告。

## 适用人群与场景

- **投稿前参考文献筛查**：对整篇稿件引用的 DOI 批量排查撤稿（`retracted`）、关注声明（`concern`）与更正（`corrected`）。
- **长周期课题持续监测**：通过追加式本地时间线自动捕捉跨次运行的状态变化（例如 `clear -> retracted`）。
- **CI 自动化质量门禁**：用 `retraction_report` 输出 SARIF 2.1.0，接入代码/文档扫描流程阻断已撤稿文献合入。

## 核心工具

- `retraction_check`：核查单个 DOI 的 Crossref 元数据与更新通告，返回状态、关联通告 DOI 与 REP 证据。
- `retraction_watch`：受限流与并发控制的批量 DOI 监测，对比历史快照并高亮状态跃迁。
- `retraction_report`：将监测结果格式化为 Markdown 汇总表或 SARIF 2.1.0 报告。

## 快速安装

```bash
dsh plugin --profile <name> add dsh-research-core dsh-retraction-watch
```

建议配置 `mailto` 进入 Crossref polite pool，并搭配 `dsh-cite-verify`、`dsh-research-skills` 与 `dsh-research-report` 组成完整引文审计链路。

## 安全与权限边界

- 严格外联白名单：仅向 `api.crossref.org` 发起 HTTPS 请求（`GET /works/{doi}` 与 `GET /works?filter=updates:{doi}`），受 `timeoutMs`、`retries`、`maxRedirects` 约束。
- 保守不确定性语义：`clear` 仅代表 Crossref 当前无登记通告（不构成有效性证明）；网络异常或查询不完整时返回 `unknown` 并标记 `skipped`，绝不误报 `clear`。
- 缓存与时间线仅写入工作区内的 `.retraction-watch` 目录；兼容 DSH `>=0.4.0-rc.1 <0.5.0-0` 与 Node `^24.22.3 || >=26.13.1`；Apache-2.0 协议。
