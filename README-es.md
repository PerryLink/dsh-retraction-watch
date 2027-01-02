# dsh-retraction-watch

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Verifica DOIs para detectar retractaciones, expresiones de preocupación y correcciones a través de Crossref, rastrea cambios de estado a lo largo del tiempo y exporta informes en Markdown o SARIF.**

![dsh-retraction-watch tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^22.19.0 || >=24.9.0` · Apache-2.0 · Cero dependencias de ejecución
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **3,845** (2026-11-08 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-retraction-watch); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-retraction-watch` verifica DOIs individuales o lotes de referencias con los metadatos oficiales de actualización de Crossref para detectar retractaciones, expresiones de preocupación, correcciones y avisos editoriales relacionados. Cada verificación emite elementos de evidencia REP, registra instantáneas de línea de tiempo de solo adición para detectar automáticamente cambios de estado posteriores (como `clear -> retracted`) y exporta los resultados de auditoría como tablas Markdown o SARIF 2.1.0 para pipelines de CI.

## Inicio rápido

Instala el complemento junto con `dsh-research-core`:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-retraction-watch
```

Configura el complemento (se recomienda añadir un contacto `mailto` para el polite pool de Crossref):

```yaml
plugins:
  "dsh-retraction-watch":
    enabled: true
    root: ".retraction-watch"
    mailto: "research@example.org"
```

Ejecuta `retraction_check` en un solo DOI, `retraction_watch` en la lista de referencias de un manuscrito o `retraction_report` para generar un informe en Markdown o SARIF 2.1.0.

## Capacidades principales

- **Auditoría de estado de un solo DOI (`retraction_check`)**: Clasifica un DOI como `retracted`, `concern`, `corrected`, `notice`, `clear` o `unknown`, devolviendo los DOIs de los avisos vinculados y objetos de evidencia REP.
- **Supervisión por lotes con comparación de línea de tiempo (`retraction_watch`)**: Verifica hasta `maxBatch` DOIs de forma concurrente (limitados por `minIntervalMs` y `batchConcurrency`), añade los resultados a una línea de tiempo de solo adición y resalta las transiciones de estado como `clear -> retracted`.
- **Informes listos para CI (`retraction_report`)**: Exporta los resultados de verificación como una tabla Markdown legible o un registro SARIF 2.1.0 para comprobaciones automatizadas de manuscritos.
- **Semántica de fallos conservadora**: Un veredicto `clear` significa estrictamente que actualmente no hay ningún aviso registrado en Crossref (nunca prueba de validez); si la consulta de actualizaciones de Crossref falla, el estado se degrada a `unknown` con una comprobación `skipped` en lugar de un falso `clear`.

## Cómo funciona

![dsh-retraction-watch Crossref verification and timeline workflow](docs/assets/dsh-retraction-watch-flow-v5-light.svg)

Para cada DOI, el complemento consulta dos endpoints HTTPS en `api.crossref.org`: `GET /works/{doi}` para los metadatos del registro y `GET /works?filter=updates:{doi}` para los avisos de retractación, preocupación o corrección con referencias cruzadas. Las respuestas se almacenan en caché localmente durante `cacheTtlMs` (7 días por defecto) en `.retraction-watch`, se limitan por frecuencia mediante `minIntervalMs` y se añaden a un registro local de línea de tiempo para que las ejecuciones posteriores de `retraction_watch` detecten avisos recién emitidos.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Salida clave |
|---|---|---|
| `retraction_check` | Verifica un DOI contra los metadatos y avisos de actualización de Crossref | Estado (`retracted`/`concern`/`corrected`/`notice`/`clear`/`unknown`), DOIs de avisos, evidencia REP |
| `retraction_watch` | Verifica DOIs por lotes y compara con instantáneas anteriores de la línea de tiempo | Estado por DOI, transiciones de estado detectadas (p. ej., `clear -> retracted`) |
| `retraction_report` | Da formato a los elementos de verificación de retractación para revisión o CI | Tabla resumen en Markdown + informe SARIF 2.1.0 |

## Configuración

Los parámetros configurables incluyen `enabled`, `root` (`.retraction-watch`), `userAgent`, `mailto`, `timeoutMs` (`15000`), `minIntervalMs` (`150`), `retries` (`1`), `maxRedirects` (`3`), `cacheTtlMs` (`604800000`), `maxBatch` (`50`) y `batchConcurrency` (`3`). Consulta [docs/configuration.md](docs/configuration.md) para ver la referencia completa de parámetros.

## Límites de seguridad, permisos y limitaciones conocidas

- **Lista blanca saliente restringida**: El tráfico de red saliente está estrictamente limitado a solicitudes HTTPS contra `api.crossref.org` (`GET /works/{doi}` y `GET /works?filter=updates:{doi}`), acotado por `timeoutMs`, `retries` y `maxRedirects`.
- **Sin prueba de validez**: `clear` indica únicamente que Crossref no tiene ningún aviso de retractación, preocupación o corrección registrado para el DOI; los avisos que aún no se hayan depositado en Crossref no aparecerán.
- **Incertidumbre a prueba de fallos**: Los fallos de red o las consultas de actualización incompletas devuelven `unknown` con una marca de comprobación `skipped` en lugar de informar `clear`.
- **Caché limitada al espacio de trabajo**: Las respuestas en caché y los registros de línea de tiempo de solo adición permanecen dentro de `.retraction-watch`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^22.19.0 || >=24.9.0`
- **Dependencias peer**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/schemastery`
- **Dependencias de ejecución**: Ninguna (cero dependencias)

## Extensiones y uso avanzado

- **Combinar con `dsh-cite-verify` y `dsh-research-skills`**: Ejecuta `citation-audit` o `manuscript-preflight` para combinar la resolución de metadatos con la detección de retractaciones en Crossref.
- **Integración con CI mediante SARIF 2.1.0**: Envía la salida SARIF de `retraction_report` a flujos de análisis de código para bloquear fusiones que contengan referencias retractadas.

## Preguntas frecuentes

**¿`clear` garantiza que un artículo nunca ha sido retractado?**
No. `clear` solo significa que Crossref actualmente no tiene registrado ningún aviso de actualización para ese DOI. Las revistas que no hayan depositado avisos de retractación en Crossref quedan fuera de la cobertura de Crossref.

**¿Qué ocurre si `api.crossref.org` no está disponible temporalmente?**
La herramienta devuelve `unknown` con una entrada de comprobación `skipped` en lugar de marcar falsamente la referencia como `clear`.

**¿Por qué debería configurar `mailto` en la configuración?**
Crossref dirige las solicitudes que incluyen un correo de contacto en `mailto` a su polite pool, lo que proporciona un rendimiento más fiable durante las verificaciones por lotes.

## Ecosistema e interoperabilidad

`dsh-retraction-watch` emite evidencia REP compatible con `dsh-research-core`, `dsh-cite-verify`, `dsh-research-skills` y `dsh-research-report`. Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm test
pnpm run build
```

Licenciado bajo la licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
