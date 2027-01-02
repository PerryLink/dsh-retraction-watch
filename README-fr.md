# dsh-retraction-watch

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Vérifiez les DOI pour les rétractations, expressions de préoccupation et corrections via Crossref, suivez l'évolution des statuts et exportez en Markdown ou SARIF.**

![dsh-retraction-watch tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zéro dépendance d'exécution
<!-- /automd:compat -->

### Essayez d'abord ceci

> Exécutez `retraction_check` sur le DOI `10.1038/s41586-020-2649-2`, ou auditez une liste de références avec `retraction_watch` et exportez un rapport SARIF via `retraction_report`.

## Aperçu

`dsh-retraction-watch` contrôle un DOI isolé ou des lots de références à partir des métadonnées officielles Crossref afin de détecter les rétractations, expressions de préoccupation, corrections et avis éditoriaux. Chaque contrôle produit des preuves REP, enregistre un journal chronologique en ajout seul permettant de repérer automatiquement les changements de statut (comme `clear -> retracted`) et exporte les résultats en tableau Markdown ou en SARIF 2.1.0 pour vos pipelines CI.

## Démarrage rapide

Installez le plugin avec `dsh-research-core` :

```bash
dsh plugin --profile <name> add dsh-research-core dsh-retraction-watch
```

Configurez le plugin (renseigner `mailto` est recommandé pour le polite pool Crossref) :

```yaml
plugins:
  "dsh-retraction-watch":
    enabled: true
    root: ".retraction-watch"
    mailto: "research@example.org"
```

Essayez une première invite dans le chat : `Use retraction_check on DOI 10.1038/s41586-020-2649-2` (ou lancez `retraction_watch` sur une bibliographie puis `retraction_report`).

## Capacités principales

- **Audit d'un DOI (`retraction_check`)** : classe un DOI en `retracted`, `concern`, `corrected`, `notice`, `clear` ou `unknown`, avec les DOI d'avis associés et les preuves REP.
- **Surveillance par lots et suivi chronologique (`retraction_watch`)** : vérifie jusqu'à `maxBatch` DOI en parallèle (limités par `minIntervalMs` et `batchConcurrency`), enregistre les instantanés et met en évidence les transitions telles que `clear -> retracted`.
- **Rapports prêts pour la CI (`retraction_report`)** : exporte les résultats en tableau Markdown lisible ou au format SARIF 2.1.0.
- **Sémantique prudente en cas d'échec** : `clear` signifie strictement qu'aucun avis Crossref n'est enregistré ; si la requête échoue, le statut passe à `unknown` avec `skipped` au lieu d'un faux `clear`.

## Fonctionnement

![dsh-retraction-watch Crossref verification and timeline workflow](docs/assets/dsh-retraction-watch-flow-v5-light.svg)

Pour chaque DOI, le plugin interroge deux points de terminaison HTTPS sur `api.crossref.org` : `GET /works/{doi}` pour les métadonnées et `GET /works?filter=updates:{doi}` pour les avis de rétractation, préoccupation ou correction. Les réponses sont mises en cache localement pendant `cacheTtlMs` (7 jours par défaut) dans `.retraction-watch`, régulées par `minIntervalMs` et ajoutées à la chronologie locale.

## Commandes, outils et interface

| Outil | Objectif | Sortie clé |
|---|---|---|
| `retraction_check` | Vérifier un DOI sur Crossref (métadonnées et avis) | Statut (`retracted`/`concern`/`corrected`/`notice`/`clear`/`unknown`), DOI d'avis, preuves REP |
| `retraction_watch` | Contrôler un lot de DOI et comparer à la chronologie | Statut par DOI, transitions détectées (ex. `clear -> retracted`) |
| `retraction_report` | Mettre en forme les résultats pour revue ou CI | Tableau Markdown + rapport SARIF 2.1.0 |

## Configuration

Les paramètres configurables incluent `enabled`, `root` (`.retraction-watch`), `userAgent`, `mailto`, `timeoutMs` (`15000`), `minIntervalMs` (`150`), `retries` (`1`), `maxRedirects` (`3`), `cacheTtlMs` (`604800000`), `maxBatch` (`50`) et `batchConcurrency` (`3`). Voir [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et limitations connues

- **Liste blanche sortante stricte** : le trafic réseau sortant se limite exclusivement aux requêtes HTTPS vers `api.crossref.org` (`GET /works/{doi}` et `GET /works?filter=updates:{doi}`), bornées par `timeoutMs`, `retries` et `maxRedirects`.
- **Aucune preuve de validité** : `clear` indique uniquement l'absence d'avis déposé sur Crossref.
- **Incertitude sûre** : toute erreur réseau ou requête incomplète renvoie `unknown` avec `skipped` au lieu de `clear`.
- **Cache limité à l'espace de travail** : les réponses en cache et journaux chronologiques restent dans `.retraction-watch`.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Dépendances peer** : `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/schemastery`
- **Dépendances d'exécution** : aucune (zéro dépendance)

## Extensions et utilisation avancée

- **Associer à `dsh-cite-verify` et `dsh-research-skills`** : utilisez `citation-audit` ou `manuscript-preflight` pour combiner résolution de métadonnées et contrôle des rétractations.
- **Intégration CI avec SARIF 2.1.0** : transmettez la sortie SARIF de `retraction_report` à vos workflows d'analyse pour bloquer les fusions contenant des références rétractées.

## FAQ

**Le statut `clear` garantit-il qu'un article n'a jamais été rétracté ?**
Non. Il indique seulement que Crossref ne détient actuellement aucun avis de mise à jour pour ce DOI.

**Que se passe-t-il si `api.crossref.org` est temporairement inaccessible ?**
L'outil renvoie `unknown` avec un contrôle `skipped` plutôt que de marquer faussement la référence comme `clear`.

**Pourquoi renseigner `mailto` dans la configuration ?**
Crossref dirige les requêtes comportant une adresse de contact vers son polite pool, offrant un débit plus fiable pour les lots.

## Écosystème et interopérabilité

`dsh-retraction-watch` émet des preuves REP compatibles avec `dsh-research-core`, `dsh-cite-verify`, `dsh-research-skills` et `dsh-research-report`. Voir le catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm test
pnpm run build
```

Distribué sous licence [Apache-2.0](LICENSE).
