# dsh-retraction-watch

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Проверяйте DOI на отзывы статей, выражения обеспокоенности и исправления через Crossref, отслеживайте изменения статуса во времени и экспортируйте отчёты в Markdown или SARIF.**

![dsh-retraction-watch tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (адаптировано для режима PTC по умолчанию `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Без зависимостей времени выполнения
<!-- /automd:compat -->

### Попробуйте сначала

> Выполните `retraction_check` для DOI `10.1038/s41586-020-2649-2`, либо проверьте список литературы через `retraction_watch` и экспортируйте отчёт SARIF с помощью `retraction_report`.

## Обзор

`dsh-retraction-watch` проверяет отдельные DOI или пакеты ссылок по официальным метаданным обновлений Crossref, выявляя отзывы статей (retractions), выражения обеспокоенности (expressions of concern), исправления и редакционные уведомления. Каждая проверка формирует доказательства REP, записывает неизменяемую ленту снимков для автоматического обнаружения смены статуса (например, `clear -> retracted`) и экспортирует результаты в таблицы Markdown или SARIF 2.1.0 для CI.

## Быстрый старт

Установите плагин вместе с `dsh-research-core`:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-retraction-watch
```

Настройте плагин (указание `mailto` рекомендуется для polite pool Crossref):

```yaml
plugins:
  "dsh-retraction-watch":
    enabled: true
    root: ".retraction-watch"
    mailto: "research@example.org"
```

Выполните первый запрос в чате: `Use retraction_check on DOI 10.1038/s41586-020-2649-2` (или запустите `retraction_watch` для списка литературы и `retraction_report` для экспорта).

## Основные возможности

- **Аудит одного DOI (`retraction_check`)**: классифицирует DOI как `retracted`, `concern`, `corrected`, `notice`, `clear` или `unknown`, возвращая связанные DOI уведомлений и объекты REP.
- **Пакетный мониторинг со сравнением истории (`retraction_watch`)**: проверяет до `maxBatch` DOI параллельно (с ограничением `minIntervalMs` и `batchConcurrency`), дописывает результаты в журнал и выделяет переходы вроде `clear -> retracted`.
- **Отчёты для CI (`retraction_report`)**: экспортирует результаты в читаемую таблицу Markdown или журнал SARIF 2.1.0.
- **Консервативная обработка сбоев**: статус `clear` означает лишь отсутствие зарегистрированного уведомления в Crossref; при сбое запроса статус понижается до `unknown` с пометкой `skipped`, а не ложного `clear`.

## Как это работает

![dsh-retraction-watch Crossref verification and timeline workflow](docs/assets/dsh-retraction-watch-flow-v5-light.svg)

Для каждого DOI плагин обращается к двум HTTPS-эндпоинтам `api.crossref.org`: `GET /works/{doi}` для метаданных и `GET /works?filter=updates:{doi}` для связанных уведомлений об отзыве, обеспокоенности или исправлении. Ответы кэшируются локально на `cacheTtlMs` (по умолчанию 7 дней) в `.retraction-watch`, ограничиваются по частоте через `minIntervalMs` и дописываются в локальный журнал истории.

## Команды, инструменты и интерфейс

| Инструмент | Назначение | Основной вывод |
|---|---|---|
| `retraction_check` | Проверить один DOI по метаданным и уведомлениям Crossref | Статус (`retracted`/`concern`/`corrected`/`notice`/`clear`/`unknown`), DOI уведомлений, REP |
| `retraction_watch` | Пакетно проверить DOI и сравнить с предыдущими снимками | Статус по каждому DOI, переходы статуса (напр. `clear -> retracted`) |
| `retraction_report` | Сформировать отчёт для обзора или CI | Сводная таблица Markdown + отчёт SARIF 2.1.0 |

## Конфигурация

Доступные параметры: `enabled`, `root` (`.retraction-watch`), `userAgent`, `mailto`, `timeoutMs` (`15000`), `minIntervalMs` (`150`), `retries` (`1`), `maxRedirects` (`3`), `cacheTtlMs` (`604800000`), `maxBatch` (`50`) и `batchConcurrency` (`3`). Подробнее см. в [docs/configuration.md](docs/configuration.md).

## Границы безопасности, разрешения и ограничения

- **Строгий белый список исходящих запросов**: сетевой трафик ограничен исключительно HTTPS-запросами к `api.crossref.org` (`GET /works/{doi}` и `GET /works?filter=updates:{doi}`) в пределах `timeoutMs`, `retries` и `maxRedirects`.
- **Не является доказательством валидности**: `clear` лишь означает отсутствие уведомления в Crossref; уведомления, не переданные в Crossref, не отображаются.
- **Безопасная неопределённость**: сетевые ошибки и неполные ответы возвращают `unknown` с флагом `skipped` вместо `clear`.
- **Кэш в пределах рабочей области**: кэш и журнал истории хранятся только внутри `.retraction-watch`.

## Совместимость

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (адаптировано для режима PTC по умолчанию `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Peer-зависимости**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/schemastery`
- **Зависимости времени выполнения**: отсутствуют

## Расширения и продвинутое использование

- **Совместно с `dsh-cite-verify` и `dsh-research-skills`**: используйте `citation-audit` или `manuscript-preflight` для совмещения проверки метаданных и скрининга отзывов.
- **Интеграция CI с SARIF 2.1.0**: передавайте SARIF из `retraction_report` в конвейеры анализа кода для блокировки слияний с отозванными ссылками.

## Частые вопросы

**Гарантирует ли `clear`, что статья никогда не была отозвана?**
Нет. `clear` означает лишь то, что в Crossref сейчас нет зарегистрированного уведомления об обновлении для этого DOI.

**Что произойдёт, если `api.crossref.org` временно недоступен?**
Инструмент вернёт `unknown` с отметкой `skipped`, не помечая ссылку ложно как `clear`.

**Зачем указывать `mailto` в конфигурации?**
Crossref направляет запросы с контактным адресом в polite pool, обеспечивая более стабильную пропускную способность при пакетной проверке.

## Экосистема и совместимость

`dsh-retraction-watch` формирует доказательства REP, совместимые с `dsh-research-core`, `dsh-cite-verify`, `dsh-research-skills` и `dsh-research-report`. Полный каталог см. в [docs/family.md](docs/family.md).

## Разработка и лицензия

```bash
pnpm install
pnpm test
pnpm run build
```

Распространяется по лицензии [Apache-2.0](LICENSE).
