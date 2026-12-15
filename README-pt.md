<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-retraction-watch/main/docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png" width="100%" alt="Cartão real do resultado de dsh-retraction-watch: a chamada retraction_report expandida na interface web do DeepSeek Harness, com os argumentos de entrada e o verificação de estado de retratação e relatório (retracted — o aviso do Crossref 10.5555/n.1 aponta para esse DOI; retraction_report gera a tabela Markdown e SARIF 2.1.0 e reforça que `clear` significa apenas que não há aviso registado)">

<sub>Captura real (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): renderização da interface web do resultado de <code>retraction_report</code> — a entrada é os fixtures offline do Crossref inline de `test/tools.spec.ts` do repositório (DOI 10.5555/cited.2020.001, aviso de retratação 10.5555/n.1) e a saída é verificação de estado de retratação e relatório (retracted — o aviso do Crossref 10.5555/n.1 aponta para esse DOI; retraction_report gera a tabela Markdown e SARIF 2.1.0 e reforça que `clear` significa apenas que não há aviso registado). A sessão é um fixture construído a partir da saída real da ferramenta e carregado pelo host, não um mockup.</sub>

# dsh-retraction-watch

Versão atual `0.1.12`.

**Já foi publicado algo contra os artigos que você cita?**

*Registros de trabalho do Crossref + a consulta `filter=updates:<doi>` verificada, um estado por DOI, uma linha do tempo append-only que mostra mudanças e evidência REP que você pode reler. `clear` significa que não há aviso registrado — nunca "este artigo é válido".*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()

</div>

---

## O que ele faz

- `retraction_check(doi)` → `retracted` / `concern` / `corrected` / `notice` / `clear` / `unknown`, com os DOIs dos avisos e um registro de evidência REP contendo as duas respostas do Crossref.
- `retraction_watch(dois)` → o mesmo para uma bibliografia, com **detecção de mudanças**: a linha do tempo registra cada estado observado, então "clear → retracted" é reportado como mudança.
- `retraction_report(items)` → tabela Markdown + SARIF 2.1.0 (retratações/concerns = erros, correções = avisos).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-retraction-watch/main/docs/assets/dsh-retraction-watch-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-retraction-watch/main/docs/assets/dsh-retraction-watch-flow-v5-light.svg" width="100%" alt="dsh-retraction-watch estrutura: um DOI é consultado pelo registro de trabalho do Crossref e pela consulta verificada filter=updates, os tipos update-to são reduzidos a um único estado com precedência de retratação, e cada observação é anexada a uma linha do tempo, guardada como instantâneo REP imutável e renderizada como Markdown ou SARIF; os rótulos do diagrama são os nomes reais de ferramentas, consultas e campos, então os cinco idiomas usam a mesma imagem">
</picture>

*Estrutura: consultar → derivar → registrar; `status` e `changed` são as duas saídas, e uma consulta de avisos que falhou é uma verificação `skipped` que deixa o estado em `unknown` — nunca em `clear`. Os rótulos dentro do diagrama são os nomes reais de ferramentas, consultas e campos, então a mesma imagem serve aos cinco idiomas.*

O hero do README é agora uma **captura real do cartão de resultado da ferramenta**, `docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png`: `retraction_report` foi executada de verdade sobre os fixtures offline do Crossref inline de `test/tools.spec.ts` do repositório (DOI 10.5555/cited.2020.001, aviso de retratação 10.5555/n.1) (execução local de `tool.execute()` + `tool.output.render()`; as entradas e respostas dos fornecedores vêm de fixtures do repositório ou recursos incluídos, e a construção da entrada está registada no `capture.json` ao lado); a sua saída foi transformada por `make-session.mjs` numa sessão fixture v4 validada pelo host, renderizada pela interface web do DSH dsh-v0.3.0-rc.1 num `DSH_HOME` isolado e capturada com Playwright (2026-12-13; pipeline de captura: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)). Os banners hero antigos gerados, o diagrama de fluxo e as imagens de demonstração permanecem em `docs/assets/` para ligações externas e continuam a ser mockups ilustrativos.

## Capacidade do provedor verificada (não suposta)

| Consulta | Resultado |
|---|---|
| `GET /works/{doi}` | o trabalho citado; se ele carrega `update-to`, o DOI *é* um aviso |
| `GET /works?filter=updates:{doi}` | trabalhos que atualizam este DOI — **verificado ao vivo, HTTP 200** (2026-11-08) |
| `GET /works?filter=update-to:{doi}` | **não existe**, HTTP 400 |
| `filter=relation.type:is-retracted-by` | **não é um relation type válido**, HTTP 400 |

O plugin usa apenas as duas consultas que funcionam. Quando a consulta de atualizações falha, ele reporta `unknown` e uma verificação `skipped` — nunca `clear`.

## Significado dos estados

| Estado | Significado |
|---|---|
| `retracted` | um aviso de retratação aponta para este DOI |
| `concern` | uma expressão de preocupação aponta para ele |
| `corrected` | um aviso de correção aponta para ele |
| `notice` | um aviso de atualização de outro tipo aponta para ele |
| `clear` | o Crossref **não tem registrado** nenhum aviso de atualização |
| `unknown` | o DOI não está no Crossref, ou a consulta falhou |

`clear` é ausência de evidência, não evidência de validade: os avisos do Crossref podem atrasar em relação à publicação, e a cobertura do Retraction Watch **não** é consultada na v0.1. `unknown` nunca é colapsado em `clear`.

## O que ele não faz

- **Sem ingestão do Retraction Watch** (licença/cobertura a revisar antes desse passo).
- **Sem julgamento de qualidade**: uma correção não torna um artigo errado, e os motivos de uma retratação não são avaliados.
- **Sem scraping** além das duas consultas ao Crossref; sem CNKI, sem Sci-Hub.
- **Sem executor agendado**: a linha do tempo é atualizada sempre que a ferramenta é chamada; o agendamento pertence ao host (`dsh-jobs`) ou ao usuário.

## Compatibilidade e instalação

| | |
|---|---|
| DeepSeek Harness | `dsh-v0.3.0-rc.1` (verificado em 2026-12-12); `engines.dsh`: `>=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0`; as faixas de peers DSH estão em `package.json`. |
| Node | `^22.19.0 \|\| >=24.9.0` (testado em `24.22.1`), somente ESM |
| Pares | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 || ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 || ~3.20.0-alpha.3` |
| Dependências de execução | **zero** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-retraction-watch
dsh --profile <name> --dump-config | grep dsh-retraction-watch
```

## Configuração

| Chave | Padrão | Significado |
|---|---|---|
| `enabled` | `true` | `false` não monta nada |
| `root` | `.retraction-watch` | raiz do armazenamento, cache, linha do tempo e registros |
| `userAgent` | `dsh-retraction-watch/0.1.0 (…)` | enviado ao Crossref |
| `mailto` | — | contato do polite pool do Crossref (opcional) |
| `timeoutMs` | `15000` | prazo por requisição |
| `minIntervalMs` | `150` | intervalo por host |
| `retries` / `maxRedirects` | `1` / `3` | orçamento limitado de retentativas e redirecionamentos |
| `cacheTtlMs` | `604800000` | cache de respostas (7 dias; `fresh` a ignora) |
| `maxBatch` / `batchConcurrency` | `50` / `3` | limites do `retraction_watch` |

## Limites de segurança

- Somente HTTPS, lista de permitidos por host exato (`api.crossref.org`), sem credenciais nas URLs, sem portas personalizadas.
- Os redirecionamentos são seguidos manualmente e **cada salto é revalidado** contra a lista de permitidos.
- As respostas são guardadas como instantâneos imutáveis; a evidência registra URLs, nunca segredos.
- Respostas em cache são best-effort: uma falha de cache é um miss, nunca um resultado de verificação.

## Avaliação

![dsh-retraction-watch avaliação: a suíte de testes real deste checkout — 24 testes em 4 arquivos passam em mapeamento de avisos, derivação de estado, runtime/linha do tempo, ferramentas e contrato de montagem](https://raw.githubusercontent.com/PerryLink/dsh-retraction-watch/main/docs/assets/dsh-retraction-watch-demo.gif)

*Mockup ilustrativo: quadros renderizados a partir da saída real do comando; não é uma captura de tela.*

*Animado: a saída real de `pnpm exec vitest run --reporter=verbose` e o portão do pacote (reexecutado em 2026-11-21; hoje a suíte tem 24 testes). Cada resposta do Crossref na suíte é roteirizada, então a execução não faz nenhuma chamada de rede.*

**24 testes** em quatro arquivos: mapeamento de tipos de atualização, filtragem de avisos, precedência do estado agregado, construção de verificações (clear / retracted / unknown / falha de rede), runtime (retratação, clear com ressalva, 404 → unknown, consulta de atualizações falha → unknown, correção, DOI inválido, reverificação sem conflito de evidência, sem cache de um 5xx transitório, contato do polite pool fora da evidência guardada), detecção de mudanças na linha do tempo ao longo de três execuções (a primeira observação não é mudança), isolamento por item no lote, limite do lote, esquemas/renderizadores de ferramentas, contrato do pacote.

Conjunto de amostras manual (nenhum benchmark é declarado para este plugin; sua correção é o contrato do Crossref, não uma decisão aprendida):

| Cenário | Esperado | Coberto por |
|---|---|---|
| um aviso de retratação aponta para o DOI | `retracted`, check `fail` | test |
| aviso de correção | `corrected`, check `warn` | test |
| expressão de preocupação | `concern`, check `fail` | test |
| sem avisos | `clear` + ressalva de ausência | test |
| DOI que não está no Crossref | `unknown`, `not_found` skipped | test |
| consulta de atualizações com 5xx | `unknown`, `network_error` skipped | test |
| o estado muda entre execuções | `changed: true`, `previousStatus` | test |
| primeira observação de um DOI | `changed: false`, sem `previousStatus` | test |

## Limitações conhecidas (v0.1)

- Os dados do Retraction Watch não são consultados; cobertura apenas do Crossref.
- Um aviso publicado sem link `update-to` do Crossref é invisível aqui.
- A linha do tempo é JSONL append-only sem compactação; pode manualmente para bibliografias muito grandes.
- Sem alertas por e-mail ou webhook; o polling precisa ser conduzido por quem chama.

## Licença

Apache-2.0. Nenhum código de terceiros em tempo de execução.

## Família e agradecimentos

<details>
<summary>Expandir todos os plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver o README do repositório |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver o README do repo |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
