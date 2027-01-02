# dsh-retraction-watch

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Crossref के माध्यम से DOI में रिट्रैक्शन, चिंता की अभिव्यक्ति और सुधारों की जाँच करें, समय के साथ स्थिति परिवर्तनों को ट्रैक करें, और Markdown या SARIF रिपोर्ट एक्सपोर्ट करें।**

![dsh-retraction-watch tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-retraction-watch-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^22.19.0 || >=24.9.0` · Apache-2.0 · शून्य रनटाइम निर्भरताएँ
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **3,845** (2026-11-08 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-retraction-watch); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-retraction-watch` आधिकारिक Crossref अपडेट मेटाडेटा के विरुद्ध एकल DOI या संदर्भों के बैच की जाँच करता है ताकि रिट्रैक्शन, चिंता की अभिव्यक्ति, सुधार और संबंधित संपादकीय नोटिस सामने लाए जा सकें। प्रत्येक जाँच REP साक्ष्य आइटम उत्सर्जित करती है, अपेंड-ओनली टाइमलाइन स्नैपशॉट रिकॉर्ड करती है ताकि बाद के स्थिति बदलाव (जैसे `clear -> retracted`) स्वतः पहचाने जा सकें, और ऑडिट परिणामों को CI पाइपलाइनों के लिए Markdown तालिकाओं या SARIF 2.1.0 के रूप में एक्सपोर्ट करती है।

## त्वरित शुरुआत

`dsh-research-core` के साथ प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-retraction-watch
```

प्लगइन कॉन्फ़िगर करें (Crossref के polite pool के लिए `mailto` संपर्क जोड़ने की अनुशंसा की जाती है):

```yaml
plugins:
  "dsh-retraction-watch":
    enabled: true
    root: ".retraction-watch"
    mailto: "research@example.org"
```

एकल DOI पर `retraction_check`, पांडुलिपि की संदर्भ सूची पर `retraction_watch`, या Markdown अथवा SARIF 2.1.0 रिपोर्ट बनाने के लिए `retraction_report` चलाएँ।

## मुख्य क्षमताएँ

- **एकल-DOI स्थिति ऑडिट (`retraction_check`)**: किसी DOI को `retracted`, `concern`, `corrected`, `notice`, `clear`, या `unknown` के रूप में वर्गीकृत करता है, और लिंक किए गए नोटिस DOI तथा REP साक्ष्य ऑब्जेक्ट लौटाता है।
- **टाइमलाइन डिफ़िंग के साथ बैच मॉनिटरिंग (`retraction_watch`)**: एक साथ अधिकतम `maxBatch` DOI की जाँच करता है (`minIntervalMs` और `batchConcurrency` द्वारा नियंत्रित), परिणामों को अपेंड-ओनली टाइमलाइन में जोड़ता है, और `clear -> retracted` जैसे स्थिति परिवर्तनों को हाइलाइट करता है।
- **CI-तैयार रिपोर्टिंग (`retraction_report`)**: स्वचालित पांडुलिपि जाँच के लिए परिणामों को पठनीय Markdown तालिका या SARIF 2.1.0 लॉग के रूप में एक्सपोर्ट करता है।
- **रूढ़िवादी विफलता नियम**: `clear` निर्णय का सख्ती से अर्थ है कि वर्तमान में Crossref में कोई नोटिस पंजीकृत नहीं है (यह कभी वैधता का प्रमाण नहीं है); यदि Crossref अपडेट क्वेरी विफल होती है, तो स्थिति गलत `clear` के बजाय `skipped` जाँच के साथ `unknown` हो जाती है।

## यह कैसे काम करता है

![dsh-retraction-watch Crossref verification and timeline workflow](docs/assets/dsh-retraction-watch-flow-v5-light.svg)

प्रत्येक DOI के लिए, प्लगइन `api.crossref.org` पर दो HTTPS एंडपॉइंट्स से पूछताछ करता है: रिकॉर्ड मेटाडेटा के लिए `GET /works/{doi}` और क्रॉस-रेफरेंस किए गए रिट्रैक्शन, चिंता या सुधार नोटिस के लिए `GET /works?filter=updates:{doi}`। प्रतिक्रियाएँ `.retraction-watch` के अंतर्गत `cacheTtlMs` (डिफ़ॉल्ट 7 दिन) के लिए स्थानीय रूप से कैश की जाती हैं, `minIntervalMs` द्वारा दर-सीमित होती हैं, और एक स्थानीय टाइमलाइन लॉग में जोड़ी जाती हैं ताकि बाद के `retraction_watch` रन नए जारी किए गए नोटिस का पता लगा सकें।

## कमांड, टूल और UI

| टूल | उद्देश्य | मुख्य आउटपुट |
|---|---|---|
| `retraction_check` | Crossref मेटाडेटा और अपडेट नोटिस के विरुद्ध एक DOI की जाँच करें | स्थिति (`retracted`/`concern`/`corrected`/`notice`/`clear`/`unknown`), नोटिस DOI, REP साक्ष्य |
| `retraction_watch` | बैच में DOI की जाँच करें और पिछली टाइमलाइन स्नैपशॉट से तुलना करें | प्रति-DOI स्थिति, पहचाने गए स्थिति परिवर्तन (जैसे `clear -> retracted`) |
| `retraction_report` | समीक्षा या CI के लिए रिट्रैक्शन जाँच आइटम फ़ॉर्मेट करें | Markdown सारांश तालिका + SARIF 2.1.0 रिपोर्ट |

## कॉन्फ़िगरेशन

कॉन्फ़िगर करने योग्य पैरामीटर में `enabled`, `root` (`.retraction-watch`), `userAgent`, `mailto`, `timeoutMs` (`15000`), `minIntervalMs` (`150`), `retries` (`1`), `maxRedirects` (`3`), `cacheTtlMs` (`604800000`), `maxBatch` (`50`), और `batchConcurrency` (`3`) शामिल हैं। पूर्ण पैरामीटर संदर्भ के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **सीमित आउटबाउंड अनुमति-सूची**: आउटबाउंड नेटवर्क ट्रैफ़िक सख्ती से `api.crossref.org` (`GET /works/{doi}` और `GET /works?filter=updates:{doi}`) के HTTPS अनुरोधों तक सीमित है, जो `timeoutMs`, `retries`, और `maxRedirects` द्वारा नियंत्रित है।
- **वैधता का कोई प्रमाण नहीं**: `clear` केवल यह दर्शाता है कि Crossref के पास DOI के लिए कोई पंजीकृत रिट्रैक्शन, चिंता या सुधार नोटिस नहीं है; जो नोटिस अभी Crossref में जमा नहीं किए गए हैं, वे दिखाई नहीं देंगे।
- **फ़ेल-सेफ़ अनिश्चितता**: नेटवर्क विफलता या अपूर्ण अपडेट क्वेरी `clear` रिपोर्ट करने के बजाय `skipped` जाँच फ़्लैग के साथ `unknown` लौटाती हैं।
- **वर्कस्पेस-सीमित कैश**: कैश की गई प्रतिक्रियाएँ और अपेंड-ओनली टाइमलाइन लॉग `.retraction-watch` के भीतर ही रहते हैं।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^22.19.0 || >=24.9.0`
- **Peer निर्भरताएँ**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/schemastery`
- **रनटाइम निर्भरताएँ**: कोई नहीं (शून्य निर्भरताएँ)

## एक्सटेंशन और उन्नत उपयोग

- **`dsh-cite-verify` और `dsh-research-skills` के साथ संयोजन**: मेटाडेटा रिज़ॉल्यूशन को Crossref रिट्रैक्शन स्क्रीनिंग के साथ जोड़ने के लिए `citation-audit` या `manuscript-preflight` चलाएँ।
- **SARIF 2.1.0 के साथ CI एकीकरण**: रिट्रैक्ट किए गए संदर्भों वाले मर्ज को ब्लॉक करने के लिए `retraction_report` SARIF आउटपुट को कोड-स्कैनिंग वर्कफ़्लो में पाइप करें।

## अक्सर पूछे जाने वाले प्रश्न

**क्या `clear` गारंटी देता है कि कोई पेपर कभी रिट्रैक्ट नहीं हुआ है?**
नहीं। `clear` का अर्थ केवल यह है कि Crossref के पास वर्तमान में उस DOI के लिए कोई पंजीकृत अपडेट नोटिस नहीं है। जिन जर्नलों ने Crossref में रिट्रैक्शन नोटिस जमा नहीं किए हैं, वे Crossref के दायरे से बाहर हैं।

**यदि `api.crossref.org` अस्थायी रूप से अनुपलब्ध हो तो क्या होता है?**
टूल संदर्भ को गलत तरीके से `clear` चिह्नित करने के बजाय `skipped` जाँच प्रविष्टि के साथ `unknown` लौटाता है।

**मुझे कॉन्फ़िगरेशन में `mailto` क्यों सेट करना चाहिए?**
Crossref `mailto` में संपर्क ईमेल वाले अनुरोधों को अपने polite pool में रूट करता है, जिससे बैच जाँच के दौरान अधिक विश्वसनीय थ्रूपुट मिलता है।

## इकोसिस्टम और इंटरऑपरेबिलिटी

`dsh-retraction-watch` ऐसे REP साक्ष्य उत्सर्जित करता है जो `dsh-research-core`, `dsh-cite-verify`, `dsh-research-skills`, और `dsh-research-report` के साथ संगत हैं। पूर्ण कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm test
pnpm run build
```

[Apache-2.0](LICENSE) लाइसेंस के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
<!-- /automd:footer -->
