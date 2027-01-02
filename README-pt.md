# dsh-retraction-watch

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Verifique DOIs quanto a retratações, expressões de preocupação e correções via Crossref, acompanhe mudanças de status ao longo do tempo e exporte relatórios em Markdown ou SARIF.**

![dsh-retraction-watch tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^22.19.0 || >=24.9.0` · Apache-2.0 · Zero dependências de execução
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **3,845** (2026-11-08 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-retraction-watch); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-retraction-watch` verifica DOIs individuais ou lotes de referências nos metadados oficiais de atualização do Crossref para identificar retratações, expressões de preocupação, correções e avisos editoriais relacionados. Cada verificação emite itens de evidência REP, grava instantâneos em uma linha do tempo somente de acréscimo para que mudanças posteriores de status (como `clear -> retracted`) sejam detectadas automaticamente e exporta os resultados da auditoria como tabelas Markdown ou SARIF 2.1.0 para pipelines de CI.

## Início rápido

Instale o plugin junto com `dsh-research-core`:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-retraction-watch
```

Configure o plugin (adicionar um contato `mailto` é recomendado para o polite pool do Crossref):

```yaml
plugins:
  "dsh-retraction-watch":
    enabled: true
    root: ".retraction-watch"
    mailto: "research@example.org"
```

Execute `retraction_check` em um único DOI, `retraction_watch` na lista de referências de um manuscrito ou `retraction_report` para gerar um relatório em Markdown ou SARIF 2.1.0.

## Capacidades principais

- **Auditoria de status de DOI único (`retraction_check`)**: Classifica um DOI como `retracted`, `concern`, `corrected`, `notice`, `clear` ou `unknown`, retornando os DOIs dos avisos vinculados e objetos de evidência REP.
- **Monitoramento em lote com comparação de linha do tempo (`retraction_watch`)**: Verifica até `maxBatch` DOIs simultaneamente (controlados por `minIntervalMs` e `batchConcurrency`), acrescenta os resultados a uma linha do tempo somente de acréscimo e destaca transições de status como `clear -> retracted`.
- **Relatórios prontos para CI (`retraction_report`)**: Exporta os resultados da verificação como uma tabela Markdown legível ou um log SARIF 2.1.0 para verificações automatizadas de manuscritos.
- **Semântica conservadora de falhas**: Um veredito `clear` significa estritamente que nenhum aviso está registrado atualmente no Crossref (nunca prova de validade); se a consulta de atualizações do Crossref falhar, o status degrada para `unknown` com uma verificação `skipped` em vez de um falso `clear`.

## Como funciona

![dsh-retraction-watch Crossref verification and timeline workflow](docs/assets/dsh-retraction-watch-flow-v5-light.svg)

Para cada DOI, o plugin consulta dois endpoints HTTPS em `api.crossref.org`: `GET /works/{doi}` para metadados do registro e `GET /works?filter=updates:{doi}` para avisos de retratação, preocupação ou correção com referência cruzada. As respostas são armazenadas em cache localmente por `cacheTtlMs` (padrão de 7 dias) em `.retraction-watch`, têm a taxa limitada por `minIntervalMs` e são anexadas a um log local de linha do tempo para que execuções subsequentes de `retraction_watch` detectem avisos recém-emitidos.

## Comandos, ferramentas e interface

| Ferramenta | Finalidade | Saída principal |
|---|---|---|
| `retraction_check` | Verifica um DOI nos metadados e avisos de atualização do Crossref | Status (`retracted`/`concern`/`corrected`/`notice`/`clear`/`unknown`), DOIs de avisos, evidência REP |
| `retraction_watch` | Verifica DOIs em lote e compara com instantâneos anteriores da linha do tempo | Status por DOI, transições de status detectadas (ex.: `clear -> retracted`) |
| `retraction_report` | Formata itens de verificação de retratação para revisão ou CI | Tabela resumo em Markdown + relatório SARIF 2.1.0 |

## Configuração

Os parâmetros configuráveis incluem `enabled`, `root` (`.retraction-watch`), `userAgent`, `mailto`, `timeoutMs` (`15000`), `minIntervalMs` (`150`), `retries` (`1`), `maxRedirects` (`3`), `cacheTtlMs` (`604800000`), `maxBatch` (`50`) e `batchConcurrency` (`3`). Consulte [docs/configuration.md](docs/configuration.md) para a referência completa de parâmetros.

## Limites de segurança, permissões e limitações conhecidas

- **Lista de permissão de saída restrita**: O tráfego de rede de saída é estritamente limitado a requisições HTTPS para `api.crossref.org` (`GET /works/{doi}` e `GET /works?filter=updates:{doi}`), limitado por `timeoutMs`, `retries` e `maxRedirects`.
- **Sem prova de validade**: `clear` indica apenas que o Crossref não possui aviso registrado de retratação, preocupação ou correção para o DOI; avisos ainda não depositados no Crossref não aparecerão.
- **Incerteza à prova de falhas**: Falhas de rede ou consultas de atualização incompletas retornam `unknown` com um sinalizador de verificação `skipped` em vez de relatar `clear`.
- **Cache no escopo do workspace**: As respostas em cache e os logs de linha do tempo somente de acréscimo permanecem dentro de `.retraction-watch`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^22.19.0 || >=24.9.0`
- **Dependências peer**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/schemastery`
- **Dependências de execução**: Nenhuma (zero dependências)

## Extensões e uso avançado

- **Combine com `dsh-cite-verify` e `dsh-research-skills`**: Execute `citation-audit` ou `manuscript-preflight` para combinar resolução de metadados com triagem de retratações no Crossref.
- **Integração de CI com SARIF 2.1.0**: Encaminhe a saída SARIF de `retraction_report` para fluxos de análise de código para bloquear merges que contenham referências retratadas.

## Perguntas frequentes

**`clear` garante que um artigo nunca foi retratado?**
Não. `clear` significa apenas que o Crossref atualmente não possui nenhum aviso de atualização registrado para esse DOI. Periódicos que não depositaram avisos de retratação no Crossref estão fora da cobertura do Crossref.

**O que acontece se `api.crossref.org` estiver temporariamente inacessível?**
A ferramenta retorna `unknown` com uma entrada de verificação `skipped` em vez de marcar falsamente a referência como `clear`.

**Por que devo definir `mailto` na configuração?**
O Crossref direciona requisições com um e-mail de contato em `mailto` para seu polite pool, oferecendo desempenho mais confiável durante verificações em lote.

## Ecossistema e interoperabilidade

`dsh-retraction-watch` emite evidências REP compatíveis com `dsh-research-core`, `dsh-cite-verify`, `dsh-research-skills` e `dsh-research-report`. Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm test
pnpm run build
```

Licenciado sob a licença [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
