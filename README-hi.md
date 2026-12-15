<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-retraction-watch/main/docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png" width="100%" alt="dsh-retraction-watch का वास्तविक टूल-परिणाम कार्ड: DeepSeek Harness Web UI में retraction_report कॉल खुला हुआ, उसके इनपुट आर्ग्युमेंट और retraction स्थिति जाँच और रिपोर्ट (retracted — Crossref सूचना 10.5555/n.1 उस DOI की ओर इशारा करती है; retraction_report Markdown तालिका और SARIF 2.1.0 बनाता है और दोहराता है कि `clear` का अर्थ केवल यह है कि कोई पंजीकृत सूचना नहीं)">

<sub>वास्तविक स्क्रीनशॉट (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): <code>retraction_report</code> टूल-परिणाम का Web UI रेंडर — इनपुट रिपॉज़िटरी के `test/tools.spec.ts` के इनलाइन ऑफ़लाइन Crossref fixtures (DOI 10.5555/cited.2020.001, retraction सूचना 10.5555/n.1) है और आउटपुट retraction स्थिति जाँच और रिपोर्ट (retracted — Crossref सूचना 10.5555/n.1 उस DOI की ओर इशारा करती है; retraction_report Markdown तालिका और SARIF 2.1.0 बनाता है और दोहराता है कि `clear` का अर्थ केवल यह है कि कोई पंजीकृत सूचना नहीं)। सत्र वास्तविक टूल-आउटपुट से बनाए fixture से लोड हुआ, कोई mockup नहीं।</sub>

# dsh-retraction-watch

वर्तमान संस्करण `0.1.12`।

**आप जिन पेपरों को उद्धृत करते हैं, उनके खिलाफ़ कुछ प्रकाशित हुआ है क्या?**

*Crossref वर्क रिकॉर्ड + सत्यापित `filter=updates:<doi>` क्वेरी, प्रति-DOI स्टेटस, बदलाव दिखाने वाली append-only टाइमलाइन, और ऐसा REP एविडेंस जिसे आप दोबारा पढ़ सकते हैं। `clear` का मतलब है कोई पंजीकृत नोटिस नहीं — कभी भी "यह पेपर मान्य है" नहीं।*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()

</div>

---

## यह क्या करता है

- `retraction_check(doi)` → `retracted` / `concern` / `corrected` / `notice` / `clear` / `unknown`, साथ में नोटिसों के DOI और दोनों Crossref रिस्पॉन्स रखने वाला एक REP एविडेंस रिकॉर्ड।
- `retraction_watch(dois)` → किसी बिब्लियोग्राफ़ी के लिए वही, **बदलाव का पता लगाने** के साथ: टाइमलाइन हर देखे गए स्टेटस को दर्ज करती है, इसलिए "clear → retracted" बदलाव के रूप में रिपोर्ट होता है।
- `retraction_report(items)` → Markdown टेबल + SARIF 2.1.0 (retractions/concerns = errors, corrections = warnings)।

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-retraction-watch/main/docs/assets/dsh-retraction-watch-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-retraction-watch/main/docs/assets/dsh-retraction-watch-flow-v5-light.svg" width="100%" alt="dsh-retraction-watch संरचना: एक DOI को Crossref वर्क रिकॉर्ड और सत्यापित filter=updates क्वेरी से देखा जाता है, update-to प्रकार रिट्रैक्शन प्राथमिकता के साथ एक ही स्टेटस में बदलते हैं, और हर अवलोकन टाइमलाइन में जुड़ता है, अपरिवर्तनीय REP स्नैपशॉट के रूप में सहेजा जाता है और Markdown या SARIF में बनता है; आरेख के लेबल असली टूल, क्वेरी और फ़ील्ड नाम हैं, इसलिए पाँचों भाषाएँ एक ही चित्र इस्तेमाल करती हैं">
</picture>

*संरचना: देखना → निकालना → दर्ज करना; `status` और `changed` दो आउटपुट हैं, और विफल नोटिस क्वेरी एक `skipped` जाँच है जो स्टेटस को `unknown` ही रखती है — कभी `clear` नहीं। आरेख के अंदर के लेबल असली टूल, क्वेरी और फ़ील्ड नाम हैं, इसलिए वही चित्र पाँचों भाषाओं के काम आता है।*

README का hero अब **वास्तविक टूल-परिणाम स्क्रीनशॉट** है, `docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png`: `retraction_report` रिपॉज़िटरी के `test/tools.spec.ts` के इनलाइन ऑफ़लाइन Crossref fixtures (DOI 10.5555/cited.2020.001, retraction सूचना 10.5555/n.1) पर वास्तव में चलाया गया (स्थानीय रूप से `tool.execute()` + `tool.output.render()`; इनपुट और provider उत्तर रिपॉज़िटरी के टेस्ट fixtures या बंडल संसाधनों से हैं, और इनपुट निर्माण पास के `capture.json` में दर्ज है); इसका आउटपुट `make-session.mjs` से होस्ट द्वारा सत्यापित v4 सत्र fixture बनाया गया, अलग `DSH_HOME` में DSH dsh-v0.3.0-rc.1 Web UI ने उसे रेंडर किया और Playwright से स्क्रीनशॉट लिया गया (2026-12-13; कैप्चर पाइपलाइन: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md))। पुराने प्रोग्रामेटिक hero, फ़्लो डायग्राम और डेमो चित्र बाहरी लिंक के लिए `docs/assets/` में बने रहते हैं और इलस्ट्रेटिव mockups ही हैं।

## प्रोवाइडर क्षमता सत्यापित (अनुमान नहीं)

| क्वेरी | नतीजा |
|---|---|
| `GET /works/{doi}` | उद्धृत काम; अगर उसमें `update-to` है तो वह DOI *स्वयं* एक नोटिस है |
| `GET /works?filter=updates:{doi}` | वे काम जो इस DOI को अपडेट करते हैं — **लाइव सत्यापित, HTTP 200** (2026-11-08) |
| `GET /works?filter=update-to:{doi}` | **मौजूद नहीं है**, HTTP 400 |
| `filter=relation.type:is-retracted-by` | **मान्य relation type नहीं है**, HTTP 400 |

प्लगइन सिर्फ़ वही दो क्वेरी इस्तेमाल करता है जो काम करती हैं। अपडेट क्वेरी विफल होने पर वह `unknown` और एक `skipped` जाँच बताता है — कभी `clear` नहीं।

## स्टेटस के अर्थ

| स्टेटस | अर्थ |
|---|---|
| `retracted` | इस DOI की ओर एक रिट्रैक्शन नोटिस इशारा करता है |
| `concern` | इसकी ओर एक एक्सप्रेशन ऑफ़ कंसर्न इशारा करता है |
| `corrected` | इसकी ओर एक करेक्शन नोटिस इशारा करता है |
| `notice` | किसी दूसरे प्रकार का अपडेट नोटिस इसकी ओर इशारा करता है |
| `clear` | Crossref के पास **कोई पंजीकृत** अपडेट नोटिस नहीं है |
| `unknown` | DOI Crossref में नहीं है, या लुकअप विफल हो गया |

`clear` साक्ष्य का अभाव है, वैधता का साक्ष्य नहीं: Crossref के नोटिस प्रकाशन से देर से आ सकते हैं, और v0.1 में Retraction Watch कवरेज **नहीं** देखा जाता। `unknown` को कभी `clear` में नहीं मिलाया जाता।

## यह क्या नहीं करता

- **Retraction Watch इनजेशन नहीं** (उस कदम से पहले लाइसेंस/कवरेज की जाँच बाकी है)।
- **गुणवत्ता का फ़ैसला नहीं**: एक करेक्शन किसी पेपर को गलत नहीं बनाता, और रिट्रैक्शन के कारणों का मूल्यांकन नहीं होता।
- **scraping नहीं** दो Crossref क्वेरी के अलावा; न CNKI, न Sci-Hub।
- **शेड्यूल्ड रनर नहीं**: टाइमलाइन तब अपडेट होती है जब टूल कॉल होता है; शेड्यूलिंग होस्ट (`dsh-jobs`) या उपयोगकर्ता की ज़िम्मेदारी है।

## संगतता और इंस्टॉल

| | |
|---|---|
| DeepSeek Harness | `dsh-v0.3.0-rc.1` (2026-12-12 को सत्यापित); `engines.dsh`: `>=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0`; DSH peer श्रेणियाँ `package.json` में हैं। |
| Node | `^22.19.0 \|\| >=24.9.0` (`24.22.1` पर टेस्टेड), केवल ESM |
| पीयर्स | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 || ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 || ~3.20.0-alpha.3` |
| रनटाइम डिपेंडेंसी | **शून्य** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-retraction-watch
dsh --profile <name> --dump-config | grep dsh-retraction-watch
```

## कॉन्फ़िगरेशन

| कुंजी | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `enabled` | `true` | `false` होने पर कुछ भी माउंट नहीं होता |
| `root` | `.retraction-watch` | स्टोर, कैश, टाइमलाइन और रिकॉर्ड की जड़ |
| `userAgent` | `dsh-retraction-watch/0.1.0 (…)` | Crossref को भेजा जाता है |
| `mailto` | — | Crossref polite-pool संपर्क (वैकल्पिक) |
| `timeoutMs` | `15000` | प्रति-अनुरोध समय-सीमा |
| `minIntervalMs` | `150` | प्रति-होस्ट अंतराल |
| `retries` / `maxRedirects` | `1` / `3` | सीमित रीट्राई और रीडायरेक्ट बजट |
| `cacheTtlMs` | `604800000` | रिस्पॉन्स कैश (7 दिन; `fresh` इसे बायपास करता है) |
| `maxBatch` / `batchConcurrency` | `50` / `3` | `retraction_watch` की सीमाएँ |

## सुरक्षा सीमाएँ

- केवल HTTPS, सटीक-होस्ट allowlist (`api.crossref.org`), URL में कोई क्रेडेंशियल नहीं, कोई कस्टम पोर्ट नहीं।
- रीडायरेक्ट मैन्युअली फ़ॉलो होते हैं और **हर हॉप allowlist के सामने दोबारा जाँचा जाता है**।
- रिस्पॉन्स अपरिवर्तनीय स्नैपशॉट के रूप में सहेजे जाते हैं; एविडेंस URL दर्ज करता है, कभी सीक्रेट नहीं।
- कैश किए रिस्पॉन्स best-effort हैं: कैश विफलता एक miss है, कभी जाँच का नतीजा नहीं।

## मूल्यांकन

![dsh-retraction-watch मूल्यांकन: इस checkout की असली टेस्ट सूट — 4 फ़ाइलों में 24 टेस्ट पास, जो नोटिस मैपिंग, स्टेटस डिरिवेशन, रनटाइम/टाइमलाइन, टूल्स और माउंट कॉन्ट्रैक्ट को कवर करते हैं](https://raw.githubusercontent.com/PerryLink/dsh-retraction-watch/main/docs/assets/dsh-retraction-watch-demo.gif)

*इलस्ट्रेटिव मॉकअप — वास्तविक कमांड आउटपुट से रेंडर किए गए फ़्रेम; यह स्क्रीनशॉट नहीं है।*

*एनिमेटेड: असली `pnpm exec vitest run --reporter=verbose` आउटपुट और पैकेज गेट (2026-11-21 को दोबारा चलाया गया; आज सूट में 24 टेस्ट हैं)। सूट में हर Crossref जवाब स्क्रिप्ट किया हुआ है, इसलिए यह रन कोई नेटवर्क कॉल नहीं करता।*

**24 टेस्ट** चार फ़ाइलों में: अपडेट-टाइप मैपिंग, नोटिस फ़िल्टरिंग, समग्र स्टेटस की प्राथमिकता, जाँचों का निर्माण (clear / retracted / unknown / नेटवर्क विफलता), रनटाइम (रिट्रैक्शन, चेतावनी के साथ clear, 404 → unknown, अपडेट क्वेरी विफल → unknown, करेक्शन, अमान्य DOI, एविडेंस कॉन्फ़्लिक्ट के बिना दोबारा जाँच, क्षणिक 5xx का कैश न होना, polite-pool संपर्क सहेजे एविडेंस से बाहर), तीन रनों में टाइमलाइन बदलाव का पता लगाना (पहला अवलोकन बदलाव नहीं है), प्रति-आइटम बैच अलगाव, बैच सीमा, टूल स्कीमा/रेंडरर, पैकेज कॉन्ट्रैक्ट।

मैन्युअल सैंपल सेट (इस प्लगइन के लिए कोई बेंचमार्क नहीं बताया गया; इसकी शुद्धता Crossref का कॉन्ट्रैक्ट है, कोई सीखा हुआ फ़ैसला नहीं):

| परिदृश्य | अपेक्षित | किसके द्वारा कवर |
|---|---|---|
| रिट्रैक्शन नोटिस DOI की ओर इशारा करता है | `retracted`, check `fail` | test |
| करेक्शन नोटिस | `corrected`, check `warn` | test |
| एक्सप्रेशन ऑफ़ कंसर्न | `concern`, check `fail` | test |
| कोई नोटिस नहीं | `clear` + अभाव की चेतावनी | test |
| DOI Crossref में नहीं है | `unknown`, `not_found` skipped | test |
| अपडेट क्वेरी 5xx | `unknown`, `network_error` skipped | test |
| रनों के बीच स्टेटस बदलता है | `changed: true`, `previousStatus` | test |
| किसी DOI का पहला अवलोकन | `changed: false`, कोई `previousStatus` नहीं | test |

## ज्ञात सीमाएँ (v0.1)

- Retraction Watch डेटा नहीं देखा जाता; केवल Crossref कवरेज।
- Crossref `update-to` लिंक के बिना प्रकाशित नोटिस यहाँ अदृश्य है।
- टाइमलाइन append-only JSONL है, कोई कम्पैक्शन नहीं; बहुत बड़ी बिब्लियोग्राफ़ी के लिए मैन्युअली छाँटें।
- कोई ई-मेल/वेबहुक अलर्ट नहीं; पोलिंग कॉलर को चलानी होती है।

## लाइसेंस

Apache-2.0. रनटाइम में कोई तृतीय-पक्ष कोड नहीं।

## परिवार और आभार

<details>
<summary>सभी प्लगइन खोलें</summary>

| प्लगइन | स्थिति |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 फ़्रोज़न — रेपो README देखें |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
