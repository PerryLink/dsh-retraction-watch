# dsh-retraction-watch

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Crossref 経由で DOI の撤回・懸念表明・訂正を確認し、時系列の状態変化を追跡して Markdown または SARIF レポートを出力します。**

![dsh-retraction-watch tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）· Node `^24.22.3 || >=26.13.1` · Apache-2.0 · ランタイム依存なし
<!-- /automd:compat -->

### まずはここから

> DOI `10.1038/s41586-020-2649-2` に `retraction_check` を実行するか、参考文献リストを `retraction_watch` で監査して `retraction_report` で SARIF レポートを出力してください。

## 概要

`dsh-retraction-watch` は、単一 DOI または複数参考文献を公式 Crossref 更新メタデータと照合し、撤回（retraction）、懸念表明（expression of concern）、訂正（correction）および関連編集通知を検出します。各チェックは REP 証拠を生成し、追記型タイムラインへスナップショットを記録して後日の状態変化（`clear -> retracted` など）を自動検出でき、Markdown 表や CI 向け SARIF 2.1.0 としてエクスポートできます。

## クイックスタート

`dsh-research-core` とあわせてインストールします。

```bash
dsh plugin --profile <name> add dsh-research-core dsh-retraction-watch
```

プラグインを設定します（Crossref polite pool のため `mailto` 指定を推奨）。

```yaml
plugins:
  "dsh-retraction-watch":
    enabled: true
    root: ".retraction-watch"
    mailto: "research@example.org"
```

チャットで最初のプロンプト（`DOI 10.1038/s41586-020-2649-2 に retraction_check を実行してください`）を試すか、原稿の参考文献一覧に `retraction_watch` と `retraction_report` を実行してください。

## 主な機能

- **単一 DOI 状態監査（`retraction_check`）**：DOI を `retracted`、`concern`、`corrected`、`notice`、`clear`、`unknown` に分類し、関連通知 DOI と REP 証拠を返します。
- **タイムライン差分付き一括監視（`retraction_watch`）**：最大 `maxBatch` 件を並列チェックし（`minIntervalMs`・`batchConcurrency` で制御）、追記型タイムラインに記録して `clear -> retracted` などの遷移を強調表示します。
- **CI 対応レポート出力（`retraction_report`）**：監査結果を読みやすい Markdown 表または SARIF 2.1.0 ログとして出力します。
- **保守的な失敗セマンティクス**：`clear` は Crossref 上に通知が未登録であることのみを意味します。更新クエリが失敗した場合は誤って `clear` にせず、`skipped` 付きで `unknown` へフォールバックします。

## 仕組み

![dsh-retraction-watch Crossref verification and timeline workflow](docs/assets/dsh-retraction-watch-flow-v5-light.svg)

各 DOI について `api.crossref.org` の 2 つの HTTPS エンドポイント（`GET /works/{doi}` と `GET /works?filter=updates:{doi}`）へ問い合わせます。応答は `.retraction-watch` 配下に `cacheTtlMs`（既定 7 日）キャッシュされ、`minIntervalMs` でレート制御されつつローカルの追記型タイムラインへ保存されます。

## コマンド・ツール・UI

| ツール | 用途 | 主な出力 |
|---|---|---|
| `retraction_check` | 1 件の DOI を Crossref メタデータと更新通知で照合 | 状態（`retracted`/`concern`/`corrected`/`notice`/`clear`/`unknown`）、通知 DOI、REP 証拠 |
| `retraction_watch` | 複数 DOI を一括チェックし過去スナップショットと比較 | DOI ごとの状態、検出された状態変化（例：`clear -> retracted`） |
| `retraction_report` | チェック結果をレビューまたは CI 用に整形 | Markdown 集計表 + SARIF 2.1.0 レポート |

## 設定

設定可能なパラメータは `enabled`、`root`（`.retraction-watch`）、`userAgent`、`mailto`、`timeoutMs`（`15000`）、`minIntervalMs`（`150`）、`retries`（`1`）、`maxRedirects`（`3`）、`cacheTtlMs`（`604800000`）、`maxBatch`（`50`）、`batchConcurrency`（`3`）です。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **厳格な外部通信許可リスト**：外部通信は `api.crossref.org` への HTTPS リクエスト（`GET /works/{doi}`、`GET /works?filter=updates:{doi}`）のみに限定され、`timeoutMs`・`retries`・`maxRedirects` で上限管理されます。
- **有効性の証明ではない**：`clear` は Crossref に通知が登録されていないことのみを示し、未登録の撤回通知は検出対象外です。
- **フェイルセーフな不確実性表現**：通信障害や不完全な応答時は `clear` とせず `unknown`（`skipped` フラグ付き）を返します。
- **ワークスペース内キャッシュ**：キャッシュ応答と追記型タイムラインは `.retraction-watch` 内に限定されます。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer 依存**：`dsh-research-core ^0.1.0`、`@deepseek-ai/cordis`、`@deepseek-ai/schemastery`
- **ランタイム依存**：なし（ゼロ依存）

## 拡張と高度な使い方

- **`dsh-cite-verify` および `dsh-research-skills` と併用**：`citation-audit` や `manuscript-preflight` でメタデータ検証と撤回スクリーニングを統合できます。
- **SARIF 2.1.0 による CI 連携**：`retraction_report` の SARIF 出力をコードスキャンに渡し、撤回済み文献を含むマージを自動ブロックできます。

## よくある質問

**`clear` は論文が一度も撤回されていない保証になりますか？**
いいえ。Crossref に現在更新通知が登録されていないことを示すのみであり、Crossref 未登録の撤回は対象外です。

**`api.crossref.org` に一時的に接続できない場合はどうなりますか？**
誤って `clear` にせず、`skipped` 項目付きの `unknown` を返します。

**設定に `mailto` を入れるべき理由は何ですか？**
連絡先メールを含めることで Crossref の polite pool へルーティングされ、一括チェック時の安定性が向上します。

## エコシステムと相互運用性

`dsh-retraction-watch` は `dsh-research-core`、`dsh-cite-verify`、`dsh-research-skills`、`dsh-research-report` と互換性のある REP 証拠を出力します。全カタログは [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm test
pnpm run build
```

[Apache-2.0](LICENSE) ライセンスの下で公開されています。
