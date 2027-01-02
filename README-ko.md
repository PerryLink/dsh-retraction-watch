# dsh-retraction-watch

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Crossref를 통해 DOI의 철회·우려 표명·정정 공지를 확인하고, 시간 경과에 따른 상태 변화를 추적하며, Markdown 또는 SARIF 보고서를 내보냅니다.**

![dsh-retraction-watch tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 호환) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 런타임 의존성 없음
<!-- /automd:compat -->

### 먼저 해보기

> DOI `10.1038/s41586-020-2649-2`에 `retraction_check`를 실행하거나, `retraction_watch`로 참고문헌 목록을 감사한 뒤 `retraction_report`로 SARIF 보고서를 내보내세요.

## 개요

`dsh-retraction-watch`는 단일 DOI 또는 일괄 참고문헌을 공식 Crossref 업데이트 메타데이터와 대조해 철회(retraction), 우려 표명(expression of concern), 정정(correction) 및 관련 편집 공지를 찾아냅니다. 모든 검사는 REP 증거 항목을 생성하고 추가 전용 타임라인 스냅샷을 남겨 이후 상태 전환(`clear -> retracted` 등)을 자동 감지하며, Markdown 표 또는 CI 파이프라인용 SARIF 2.1.0으로 내보냅니다.

## 빠른 시작

`dsh-research-core`와 함께 플러그인을 설치합니다.

```bash
dsh plugin --profile <name> add dsh-research-core dsh-retraction-watch
```

플러그인을 설정합니다(Crossref polite pool 사용을 위해 `mailto` 입력 권장).

```yaml
plugins:
  "dsh-retraction-watch":
    enabled: true
    root: ".retraction-watch"
    mailto: "research@example.org"
```

채팅에서 첫 프롬프트(`DOI 10.1038/s41586-020-2649-2에 retraction_check를 실행해 주세요`)를 실행하거나 원고 참고문헌 목록에 `retraction_watch`와 `retraction_report`를 실행해 보세요.

## 핵심 기능

- **단일 DOI 상태 감사 (`retraction_check`)**: DOI를 `retracted`, `concern`, `corrected`, `notice`, `clear`, `unknown`으로 분류하고 연결된 공지 DOI와 REP 증거를 반환합니다.
- **타임라인 비교 일괄 모니터링 (`retraction_watch`)**: 최대 `maxBatch`개 DOI를 병렬 검사(`minIntervalMs`, `batchConcurrency`로 속도 제한)하고 추가 전용 타임라인에 기록해 `clear -> retracted` 같은 상태 변화를 표시합니다.
- **CI 대응 보고서 (`retraction_report`)**: 검사 결과를 읽기 쉬운 Markdown 표 또는 자동화 원고 점검용 SARIF 2.1.0 로그로 내보냅니다.
- **보수적 실패 처리**: `clear`는 Crossref에 등록된 공지가 없다는 뜻일 뿐 타당성 증명이 아닙니다. 업데이트 조회에 실패하면 거짓 `clear` 대신 `skipped`가 포함된 `unknown`으로 반환합니다.

## 동작 방식

![dsh-retraction-watch Crossref verification and timeline workflow](docs/assets/dsh-retraction-watch-flow-v5-light.svg)

각 DOI마다 `api.crossref.org`의 두 HTTPS 엔드포인트(`GET /works/{doi}` 및 `GET /works?filter=updates:{doi}`)를 조회합니다. 응답은 `.retraction-watch` 아래에 `cacheTtlMs`(기본 7일) 동안 로컬 캐시되며, `minIntervalMs`로 요청 간격을 조절하고 로컬 타임라인 로그에 추가해 이후 `retraction_watch` 실행 시 신규 공지를 감지합니다.

## 명령어, 도구 및 UI

| 도구 | 용도 | 주요 출력 |
|---|---|---|
| `retraction_check` | 단일 DOI를 Crossref 메타데이터 및 업데이트 공지와 대조 | 상태(`retracted`/`concern`/`corrected`/`notice`/`clear`/`unknown`), 공지 DOI, REP 증거 |
| `retraction_watch` | 여러 DOI를 일괄 검사하고 이전 타임라인 스냅샷과 비교 | DOI별 상태, 감지된 상태 변화(예: `clear -> retracted`) |
| `retraction_report` | 철회 검사 결과를 검토 또는 CI용으로 포맷 | Markdown 요약 표 + SARIF 2.1.0 보고서 |

## 설정

설정 가능한 매개변수는 `enabled`, `root`(`.retraction-watch`), `userAgent`, `mailto`, `timeoutMs`(`15000`), `minIntervalMs`(`150`), `retries`(`1`), `maxRedirects`(`3`), `cacheTtlMs`(`604800000`), `maxBatch`(`50`), `batchConcurrency`(`3`)입니다. 전체 매개변수는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **엄격한 아웃바운드 허용 목록**: 외부 네트워크 통신은 `api.crossref.org`에 대한 HTTPS 요청(`GET /works/{doi}`, `GET /works?filter=updates:{doi}`)으로만 제한되며 `timeoutMs`, `retries`, `maxRedirects`로 상한을 둡니다.
- **타당성 보증 불가**: `clear`는 Crossref에 등록된 철회·우려·정정 공지가 없다는 의미이며, Crossref에 미등록된 공지는 표시되지 않습니다.
- **안전한 불확실성 처리**: 네트워크 오류나 불완전한 응답 시 `clear` 대신 `skipped` 플래그가 붙은 `unknown`을 반환합니다.
- **워크스페이스 범위 캐시**: 캐시 응답과 추가 전용 타임라인 로그는 `.retraction-watch` 내부에만 저장됩니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 호환)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Peer 의존성**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/schemastery`
- **런타임 의존성**: 없음(제로 의존성)

## 확장 및 고급 사용법

- **`dsh-cite-verify` 및 `dsh-research-skills`와 연계**: `citation-audit` 또는 `manuscript-preflight`로 메타데이터 검증과 Crossref 철회 검사를 결합할 수 있습니다.
- **SARIF 2.1.0 기반 CI 연동**: `retraction_report`의 SARIF 출력을 코드 스캐닝 워크플로에 연결해 철회된 참고문헌이 포함된 병합을 차단할 수 있습니다.

## 자주 묻는 질문

**`clear` 판정이 논문이 철회되지 않았음을 보장하나요?**
아니요. 현재 Crossref에 등록된 업데이트 공지가 없다는 의미일 뿐이며, Crossref에 공지를 제출하지 않은 저널의 철회는 범위에 포함되지 않습니다.

**`api.crossref.org`에 일시적으로 연결할 수 없으면 어떻게 되나요?**
참고문헌을 잘못 `clear`로 표시하지 않고 `skipped` 항목이 포함된 `unknown`을 반환합니다.

**설정에 `mailto`를 지정하는 것이 좋은 이유는 무엇인가요?**
연락처 이메일이 포함된 요청은 Crossref의 polite pool로 라우팅되어 일괄 검사 시 더 안정적인 처리량을 제공합니다.

## 생태계 및 상호운용성

`dsh-retraction-watch`는 `dsh-research-core`, `dsh-cite-verify`, `dsh-research-skills`, `dsh-research-report`와 호환되는 REP 증거를 생성합니다. 전체 카탈로그는 [docs/family.md](docs/family.md)에서 확인하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm test
pnpm run build
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.
