# dsh-retraction-watch

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Prüft DOIs über Crossref auf Rückzüge, Besorgniserklärungen und Korrekturen, verfolgt Statusänderungen im Zeitverlauf und exportiert Markdown- oder SARIF-Berichte.**

![dsh-retraction-watch tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Keine Laufzeitabhängigkeiten
<!-- /automd:compat -->

### Zuerst ausprobieren

> Führe `retraction_check` für DOI `10.1038/s41586-020-2649-2` aus oder prüfe ein Literaturverzeichnis mit `retraction_watch` und exportiere per `retraction_report` einen SARIF-Bericht.

## Überblick

`dsh-retraction-watch` prüft einzelne DOIs oder ganze Referenzlisten gegen offizielle Crossref-Aktualisierungsmetadaten auf Rückzüge (Retractions), Besorgniserklärungen (Expressions of Concern), Korrekturen und weitere Redaktionshinweise. Jede Prüfung erzeugt REP-Nachweise, speichert nur-anhängende Zeitreihen-Snapshots zur automatischen Erkennung späterer Statuswechsel (z. B. `clear -> retracted`) und exportiert Ergebnisse als Markdown-Tabelle oder SARIF 2.1.0 für CI-Pipelines.

## Schnellstart

Plugin gemeinsam mit `dsh-research-core` installieren:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-retraction-watch
```

Plugin konfigurieren (die Angabe von `mailto` wird für den Crossref Polite Pool empfohlen):

```yaml
plugins:
  "dsh-retraction-watch":
    enabled: true
    root: ".retraction-watch"
    mailto: "research@example.org"
```

Ersten Prompt im Chat testen: `Use retraction_check on DOI 10.1038/s41586-020-2649-2` (oder `retraction_watch` auf eine Referenzliste anwenden und mit `retraction_report` exportieren).

## Kernfunktionen

- **Einzel-DOI-Prüfung (`retraction_check`)**: Klassifiziert eine DOI als `retracted`, `concern`, `corrected`, `notice`, `clear` oder `unknown` samt verknüpften Hinweis-DOIs und REP-Nachweisen.
- **Batch-Überwachung mit Zeitreihenvergleich (`retraction_watch`)**: Prüft bis zu `maxBatch` DOIs parallel (gedrosselt über `minIntervalMs` und `batchConcurrency`), schreibt in das Append-only-Protokoll und hebt Statuswechsel wie `clear -> retracted` hervor.
- **CI-fähige Berichte (`retraction_report`)**: Exportiert Prüfergebnisse als übersichtliche Markdown-Tabelle oder SARIF-2.1.0-Protokoll.
- **Konservative Fehlersemantik**: `clear` bedeutet ausschließlich, dass aktuell kein Crossref-Hinweis vorliegt; bei Abfragefehlern wird `unknown` mit `skipped` gemeldet statt eines falschen `clear`.

## Funktionsweise

![dsh-retraction-watch Crossref verification and timeline workflow](docs/assets/dsh-retraction-watch-flow-v5-light.svg)

Für jede DOI fragt das Plugin zwei HTTPS-Endpunkte auf `api.crossref.org` ab: `GET /works/{doi}` für Metadaten und `GET /works?filter=updates:{doi}` für Rückzugs-, Besorgnis- oder Korrekturhinweise. Antworten werden lokal für `cacheTtlMs` (Standard 7 Tage) unter `.retraction-watch` zwischengespeichert, über `minIntervalMs` begrenzt und an das lokale Zeitreihenprotokoll angehängt.

## Befehle, Tools & UI

| Tool | Zweck | Zentrale Ausgabe |
|---|---|---|
| `retraction_check` | Eine DOI gegen Crossref-Metadaten und Hinweise prüfen | Status (`retracted`/`concern`/`corrected`/`notice`/`clear`/`unknown`), Hinweis-DOIs, REP-Nachweise |
| `retraction_watch` | DOIs im Batch prüfen und mit früheren Snapshots vergleichen | Status je DOI, erkannte Übergänge (z. B. `clear -> retracted`) |
| `retraction_report` | Prüfergebnisse für Review oder CI formatieren | Markdown-Übersicht + SARIF-2.1.0-Bericht |

## Konfiguration

Konfigurierbare Parameter sind `enabled`, `root` (`.retraction-watch`), `userAgent`, `mailto`, `timeoutMs` (`15000`), `minIntervalMs` (`150`), `retries` (`1`), `maxRedirects` (`3`), `cacheTtlMs` (`604800000`), `maxBatch` (`50`) und `batchConcurrency` (`3`). Siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Strikte Ziel-Allowlist**: Ausgehender Netzwerkverkehr ist ausschließlich auf HTTPS-Anfragen an `api.crossref.org` (`GET /works/{doi}` und `GET /works?filter=updates:{doi}`) beschränkt, begrenzt durch `timeoutMs`, `retries` und `maxRedirects`.
- **Kein Gültigkeitsbeweis**: `clear` bedeutet nur, dass bei Crossref kein Hinweis registriert ist; nicht gemeldete Rückzüge erscheinen nicht.
- **Ausfallsichere Unsicherheit**: Netzwerkfehler oder unvollständige Abfragen liefern `unknown` mit `skipped` statt `clear`.
- **Workspace-gebundener Cache**: Cache-Antworten und Zeitreihenprotokolle verbleiben vollständig in `.retraction-watch`.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Peer-Abhängigkeiten**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/schemastery`
- **Laufzeitabhängigkeiten**: Keine

## Erweiterungen & fortgeschrittene Nutzung

- **Mit `dsh-cite-verify` und `dsh-research-skills` kombinieren**: Über `citation-audit` oder `manuscript-preflight` Metadatenprüfung und Rückzugsscreening bündeln.
- **CI-Integration mit SARIF 2.1.0**: SARIF-Ausgabe von `retraction_report` in Code-Scanning-Pipelines einspeisen, um Merges mit zurückgezogenen Referenzen zu blockieren.

## FAQ

**Garantiert `clear`, dass ein Artikel nie zurückgezogen wurde?**
Nein. `clear` zeigt nur an, dass bei Crossref aktuell kein entsprechender Aktualisierungshinweis hinterlegt ist.

**Was passiert, wenn `api.crossref.org` vorübergehend nicht erreichbar ist?**
Das Tool gibt `unknown` mit einem `skipped`-Vermerk zurück, statt fälschlich `clear` zu melden.

**Warum sollte ich `mailto` konfigurieren?**
Crossref leitet Anfragen mit Kontaktadresse in den Polite Pool, was bei Batch-Prüfungen für zuverlässigeren Durchsatz sorgt.

## Ökosystem & Interoperabilität

`dsh-retraction-watch` erzeugt REP-Nachweise, die mit `dsh-research-core`, `dsh-cite-verify`, `dsh-research-skills` und `dsh-research-report` kompatibel sind. Den Gesamtkatalog finden Sie in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm test
pnpm run build
```

Lizenziert unter [Apache-2.0](LICENSE).
