<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-retraction-watch/main/docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png" width="100%" alt="Tarjeta real del resultado de dsh-retraction-watch: la llamada retraction_report expandida en la interfaz web de DeepSeek Harness, con sus argumentos de entrada y el comprobación de estado de retractación e informe (retracted — el aviso de Crossref 10.5555/n.1 apunta a ese DOI; retraction_report genera la tabla Markdown y SARIF 2.1.0 y recuerda que `clear` solo significa que no hay ningún aviso registrado)">

<sub>Captura real (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): representación de la interfaz web del resultado de <code>retraction_report</code> — la entrada es los fixtures offline de Crossref en línea de `test/tools.spec.ts` del repositorio (DOI 10.5555/cited.2020.001, aviso de retractación 10.5555/n.1) y la salida es comprobación de estado de retractación e informe (retracted — el aviso de Crossref 10.5555/n.1 apunta a ese DOI; retraction_report genera la tabla Markdown y SARIF 2.1.0 y recuerda que `clear` solo significa que no hay ningún aviso registrado). La sesión es un fixture construido a partir de la salida real de la herramienta y cargado por el host, no un mockup.</sub>

# dsh-retraction-watch

Versión actual `0.1.13`.

**¿Se ha publicado algo contra los artículos que citas?**

*Registros de trabajo de Crossref + la consulta `filter=updates:<doi>` verificada, un estado por DOI, una línea de tiempo append-only que muestra los cambios y evidencia REP que puedes releer. `clear` significa que no hay ningún aviso registrado — nunca "este artículo es válido".*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()

</div>

---

## Qué hace

- `retraction_check(doi)` → `retracted` / `concern` / `corrected` / `notice` / `clear` / `unknown`, con los DOI de los avisos y un registro de evidencia REP que guarda ambas respuestas de Crossref.
- `retraction_watch(dois)` → lo mismo para una bibliografía, con **detección de cambios**: la línea de tiempo registra cada estado observado, así que "clear → retracted" se informa como un cambio.
- `retraction_report(items)` → tabla Markdown + SARIF 2.1.0 (retractaciones/concerns = errores, correcciones = advertencias).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-retraction-watch/main/docs/assets/dsh-retraction-watch-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-retraction-watch/main/docs/assets/dsh-retraction-watch-flow-v5-light.svg" width="100%" alt="dsh-retraction-watch estructura: un DOI se consulta mediante el registro de trabajo de Crossref y la consulta verificada filter=updates, los tipos update-to se reducen a un solo estado con precedencia de retractación, y cada observación se añade a una línea de tiempo, se guarda como instantánea REP inmutable y se renderiza como Markdown o SARIF; las etiquetas del diagrama son los nombres reales de herramientas, consultas y campos, así que los cinco idiomas usan la misma imagen">
</picture>

*Estructura: consultar → derivar → registrar; `status` y `changed` son las dos salidas, y una consulta de avisos fallida es una comprobación `skipped` que deja el estado en `unknown` — nunca en `clear`. Las etiquetas dentro del diagrama son los nombres reales de herramientas, consultas y campos, así que la misma imagen sirve para los cinco idiomas.*

El hero del README es ahora una **captura real de la tarjeta de resultado de la herramienta**, `docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png`: `retraction_report` se ejecutó de verdad sobre los fixtures offline de Crossref en línea de `test/tools.spec.ts` del repositorio (DOI 10.5555/cited.2020.001, aviso de retractación 10.5555/n.1) (ejecución local de `tool.execute()` + `tool.output.render()`; las entradas y respuestas de los proveedores vienen de fixtures del repositorio o recursos incluidos, y la construcción de la entrada está registrada en el `capture.json` contiguo); su salida se convirtió con `make-session.mjs` en una sesión fixture v4 validada por el host, la renderizó la interfaz web de DSH dsh-v0.3.0-rc.1 en un `DSH_HOME` aislado y se capturó con Playwright (2026-12-13; tubería de captura: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)). Los banners hero antiguos generados, el diagrama de flujo y las imágenes de demostración permanecen en `docs/assets/` para enlaces externos y siguen siendo mockups ilustrativos.

## Capacidad del proveedor verificada (no supuesta)

| Consulta | Resultado |
|---|---|
| `GET /works/{doi}` | el trabajo citado; si lleva `update-to`, el DOI *es* un aviso |
| `GET /works?filter=updates:{doi}` | trabajos que actualizan este DOI — **verificado en vivo, HTTP 200** (2026-11-08) |
| `GET /works?filter=update-to:{doi}` | **no existe**, HTTP 400 |
| `filter=relation.type:is-retracted-by` | **no es un relation type válido**, HTTP 400 |

El plugin solo usa las dos consultas que funcionan. Cuando falla la consulta de actualizaciones informa `unknown` y una comprobación `skipped` — nunca `clear`.

## Significado de los estados

| Estado | Significado |
|---|---|
| `retracted` | un aviso de retractación apunta a este DOI |
| `concern` | una expresión de preocupación apunta a él |
| `corrected` | un aviso de corrección apunta a él |
| `notice` | un aviso de actualización de otro tipo apunta a él |
| `clear` | Crossref **no tiene registrado** ningún aviso de actualización |
| `unknown` | el DOI no está en Crossref, o la consulta falló |

`clear` es ausencia de evidencia, no evidencia de validez: los avisos de Crossref pueden retrasarse respecto a la publicación, y la cobertura de Retraction Watch **no** se consulta en v0.1. `unknown` nunca se colapsa en `clear`.

## Qué no hace

- **Sin ingesta de Retraction Watch** (licencia/cobertura por revisar antes de ese paso).
- **Sin juicio de calidad**: una corrección no hace que un artículo esté mal, y no se evalúan los motivos de una retractación.
- **Sin scraping** más allá de las dos consultas a Crossref; sin CNKI, sin Sci-Hub.
- **Sin ejecutor programado**: la línea de tiempo se actualiza cada vez que se llama a la herramienta; la programación corresponde al host (`dsh-jobs`) o al usuario.

## Compatibilidad e instalación

| | |
|---|---|
| DeepSeek Harness | `dsh-v0.3.0-rc.4` (verificado 2026-12-18); `engines.dsh`: `>=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0`; los rangos de peers DSH están en `package.json`. |
| Node | `^22.19.0 \|\| >=24.9.0` (probado `24.22.1`), solo ESM |
| Pares | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 || ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 || ~3.20.0-alpha.3` |
| Dependencias en tiempo de ejecución | **cero** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-retraction-watch
dsh --profile <name> --dump-config | grep dsh-retraction-watch
```

## Configuración

| Clave | Predeterminado | Significado |
|---|---|---|
| `enabled` | `true` | `false` no monta nada |
| `root` | `.retraction-watch` | raíz del almacén, la caché, la línea de tiempo y los registros |
| `userAgent` | `dsh-retraction-watch/0.1.0 (…)` | se envía a Crossref |
| `mailto` | — | contacto del polite pool de Crossref (opcional) |
| `timeoutMs` | `15000` | plazo por solicitud |
| `minIntervalMs` | `150` | intervalo por host |
| `retries` / `maxRedirects` | `1` / `3` | presupuesto acotado de reintentos y redirecciones |
| `cacheTtlMs` | `604800000` | caché de respuestas (7 días; `fresh` la omite) |
| `maxBatch` / `batchConcurrency` | `50` / `3` | límites de `retraction_watch` |

## Límites de seguridad

- Solo HTTPS, lista de permitidos por host exacto (`api.crossref.org`), sin credenciales en las URL, sin puertos personalizados.
- Las redirecciones se siguen manualmente y **cada salto se revalida** contra la lista de permitidos.
- Las respuestas se guardan como instantáneas inmutables; la evidencia registra URL, nunca secretos.
- Las respuestas en caché son best-effort: un fallo de caché es un miss, nunca un resultado de comprobación.

## Evaluación

![dsh-retraction-watch evaluación: la suite de pruebas real de este checkout — 24 pruebas en 4 archivos pasan en mapeo de avisos, derivación de estado, runtime/línea de tiempo, herramientas y contrato de montaje](https://raw.githubusercontent.com/PerryLink/dsh-retraction-watch/main/docs/assets/dsh-retraction-watch-demo.gif)

*Mockup ilustrativo: fotogramas renderizados a partir de la salida real del comando; no es una captura de pantalla.*

*Animado: la salida real de `pnpm exec vitest run --reporter=verbose` y la puerta del paquete (reejecutado el 2026-11-21; hoy la suite tiene 24 pruebas). Cada respuesta de Crossref de la suite está guionizada, así que la ejecución no hace ninguna llamada de red.*

**24 pruebas** en cuatro archivos: mapeo de tipos de actualización, filtrado de avisos, precedencia del estado agregado, construcción de comprobaciones (clear / retracted / unknown / fallo de red), runtime (retractación, clear con advertencia, 404 → unknown, consulta de actualizaciones fallida → unknown, corrección, DOI inválido, re-comprobación sin conflicto de evidencia, sin caché de un 5xx transitorio, contacto del polite pool fuera de la evidencia guardada), detección de cambios en la línea de tiempo a lo largo de tres ejecuciones (la primera observación no es un cambio), aislamiento por elemento en el lote, límite del lote, esquemas/renderizadores de herramientas, contrato del paquete.

Conjunto de muestras manual (no se declara ningún benchmark para este plugin; su corrección es el contrato de Crossref, no una decisión aprendida):

| Escenario | Esperado | Cubierto por |
|---|---|---|
| un aviso de retractación apunta al DOI | `retracted`, check `fail` | test |
| aviso de corrección | `corrected`, check `warn` | test |
| expresión de preocupación | `concern`, check `fail` | test |
| sin avisos | `clear` + advertencia de ausencia | test |
| DOI que no está en Crossref | `unknown`, `not_found` skipped | test |
| consulta de actualizaciones con 5xx | `unknown`, `network_error` skipped | test |
| el estado cambia entre ejecuciones | `changed: true`, `previousStatus` | test |
| primera observación de un DOI | `changed: false`, sin `previousStatus` | test |

## Limitaciones conocidas (v0.1)

- Los datos de Retraction Watch no se consultan; cobertura solo de Crossref.
- Un aviso publicado sin un enlace `update-to` de Crossref es invisible aquí.
- La línea de tiempo es JSONL append-only sin compactación; poda manualmente para bibliografías muy grandes.
- Sin alertas por correo o webhook; el sondeo lo tiene que impulsar quien llama.

## Licencia

Apache-2.0. Ningún código de terceros en tiempo de ejecución.

## Familia y agradecimientos

<details>
<summary>Desplegar todos los plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver el README del repositorio |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver el README del repo |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
