# dsh-retraction-watch

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**透過 Crossref 查詢 DOI 的撤稿、關注聲明與更正通告，追蹤跨次狀態變化，並匯出 Markdown 或 SARIF 報告。**

![dsh-retraction-watch tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）· Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 零執行期依賴
<!-- /automd:compat -->

### 首次體驗

> 對 DOI `10.1038/s41586-020-2649-2` 執行 `retraction_check`，或使用 `retraction_watch` 稽核整份參考文獻清單並透過 `retraction_report` 匯出 SARIF 報告。

## 概覽

`dsh-retraction-watch` 對照官方 Crossref 更新中繼資料檢查單一 DOI 或批次參考文獻，揭露撤稿、關注聲明（expression of concern）、更正及相關編輯通告。每次核查都會產出 REP 證據條目，寫入追加式時間線快照以自動偵測後續狀態翻轉（如 `clear -> retracted`），並可匯出 Markdown 表格或供 CI 管線使用的 SARIF 2.1.0 報告。

## 快速上手

與 `dsh-research-core` 一併安裝：

```bash
dsh plugin --profile <name> add dsh-research-core dsh-retraction-watch
```

設定外掛（建議填寫 `mailto` 聯絡信箱以進入 Crossref polite pool）：

```yaml
plugins:
  "dsh-retraction-watch":
    enabled: true
    root: ".retraction-watch"
    mailto: "research@example.org"
```

在對話中輸入首條指令：`對 DOI 10.1038/s41586-020-2649-2 執行 retraction_check`（或對稿件參考文獻執行 `retraction_watch` 並用 `retraction_report` 匯出）。

## 核心能力

- **單一 DOI 狀態稽核（`retraction_check`）**：將 DOI 分類為 `retracted`、`concern`、`corrected`、`notice`、`clear` 或 `unknown`，並回傳關聯通告 DOI 與 REP 證據物件。
- **批次監測與時間線比對（`retraction_watch`）**：一次並發檢查最多 `maxBatch` 個 DOI（受 `minIntervalMs` 與 `batchConcurrency` 限流），追加寫入時間線並標出 `clear -> retracted` 等狀態變動。
- **CI 就緒報告匯出（`retraction_report`）**：將核查結果匯出為易讀的 Markdown 表格或 SARIF 2.1.0 日誌，便於自動化稿件檢查。
- **保守失敗語意**：`clear` 僅代表 Crossref 目前未登錄相關通告（絕不代表論文有效性證明）；若更新查詢失敗，狀態會降級為 `unknown` 並標記 `skipped`，絕不誤報 `clear`。

## 運作原理

![dsh-retraction-watch Crossref verification and timeline workflow](docs/assets/dsh-retraction-watch-flow-v5-light.svg)

針對每個 DOI，外掛會向 `api.crossref.org` 查詢兩個 HTTPS 端點：`GET /works/{doi}` 取得文獻中繼資料，以及 `GET /works?filter=updates:{doi}` 查詢交叉引用的撤稿、關注聲明或更正通告。回應會在 `.retraction-watch` 下快取 `cacheTtlMs`（預設 7 天），依 `minIntervalMs` 節流，並追加至本地時間線日誌供後續 `retraction_watch` 偵測新增通告。

## 指令、工具與介面

| 工具 | 用途 | 核心輸出 |
|---|---|---|
| `retraction_check` | 對照 Crossref 中繼資料與更新通告核查單一 DOI | 狀態（`retracted`/`concern`/`corrected`/`notice`/`clear`/`unknown`）、通告 DOI、REP 證據 |
| `retraction_watch` | 批次核查 DOI 並與既有時間線快照比對 | 逐 DOI 狀態、偵測到的狀態變化（如 `clear -> retracted`） |
| `retraction_report` | 將撤稿核查結果格式化供審閱或 CI 使用 | Markdown 彙總表 + SARIF 2.1.0 報告 |

## 設定

可設定參數包含 `enabled`、`root`（`.retraction-watch`）、`userAgent`、`mailto`、`timeoutMs`（`15000`）、`minIntervalMs`（`150`）、`retries`（`1`）、`maxRedirects`（`3`）、`cacheTtlMs`（`604800000`）、`maxBatch`（`50`）與 `batchConcurrency`（`3`）。完整說明見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **嚴格限制外連白名單**：對外網路流量僅限對 `api.crossref.org` 發起 HTTPS 請求（`GET /works/{doi}` 與 `GET /works?filter=updates:{doi}`），並受 `timeoutMs`、`retries` 與 `maxRedirects` 約束。
- **不構成有效性保證**：`clear` 僅表示 Crossref 尚無登錄通告，未向 Crossref 報備的撤稿通告不會出現。
- **故障安全不確定性**：網路故障或更新查詢不完整時回傳 `unknown` 與 `skipped` 標記，避免誤報 `clear`。
- **工作區範圍快取**：快取回應與追加式時間線皆保留於 `.retraction-watch` 目錄內。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer 依賴**：`dsh-research-core ^0.1.0`、`@deepseek-ai/cordis`、`@deepseek-ai/schemastery`
- **執行期依賴**：無（零依賴）

## 擴充與進階用法

- **搭配 `dsh-cite-verify` 與 `dsh-research-skills`**：透過 `citation-audit` 或 `manuscript-preflight` 結合中繼資料解析與 Crossref 撤稿篩查。
- **SARIF 2.1.0 整合 CI**：將 `retraction_report` 的 SARIF 輸出串接至程式碼掃描流程，阻擋含已撤稿文獻的合併。

## 常見問題

**`clear` 能保證論文從未被撤稿嗎？**
不能。`clear` 僅代表 Crossref 目前未登錄該 DOI 的更新通告，未提交至 Crossref 的期刊撤稿不在覆蓋範圍內。

**若 `api.crossref.org` 暫時無法連線會怎樣？**
工具會回傳 `unknown` 並附帶 `skipped` 檢查項，而非誤標為 `clear`。

**為何建議在設定中填寫 `mailto`？**
Crossref 會將帶有聯絡信箱的請求導向 polite pool，在批次檢查時提供更穩定的吞吐與可靠度。

## 生態與互通性

`dsh-retraction-watch` 產出的 REP 證據與 `dsh-research-core`、`dsh-cite-verify`、`dsh-research-skills` 與 `dsh-research-report` 完全相容。完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install
pnpm test
pnpm run build
```

採用 [Apache-2.0](LICENSE) 授權條款。
