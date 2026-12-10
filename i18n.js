/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
"Ocrproof — 글자는 읽혔는데, 그대로 쓸 수 있나": "Ocrproof — the text was read, but is it ready?",
"검수 대장 넣기로 바로 가기": "Skip to the inspection ledger",
"Ocrproof 홈": "Ocrproof home",
"디지털화 OCR 검수": "Digitisation OCR inspection",
"주요 섹션": "Main sections",
"대장": "Ledger",
"판정": "Verdict",
"작업별": "By job",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"글자는 읽혔는데,": "The text was read —",
"그대로 쓸 수 있나": "but is it ready?",
"디지털화 OCR 결과 검수 대장을 여덟 신호와 견줍니다. 작업번호와 페이지 범위, 언어·문자체계·인식엔진, 표본과 문자오류율, 줄·문단 순서, 표와 각주, 신뢰도와 후보정, 검수와 재작업, 출력형식·원본연결·개인정보·납품 가운데 비어 있거나 기준을 넘은 자리를 행 번호로 먼저 짚습니다. OCR이 글자를 읽어냈다는 것과 그 텍스트를 공개해도 된다는 것은 다릅니다. 표본을 원본과 대조해 오류율을 내고, 줄과 표가 살아 있는지 확인하고, 어느 쪽 어느 줄인지 남는 형식으로 넘겨야 합니다. 납품을 앞두고, 또는 검수 결과를 보고하기 전에 한 번 돌려 보세요. 대장은 저장되지도 전송되지도 않습니다.": "Ocrproof compares a digitisation OCR inspection ledger against eight signals. It points, row by row, to what is blank or over the limit — job number and page range, language, script and engine, sample and character error rate, line and paragraph order, tables and footnotes, confidence and correction, review and rework, output format, image link, personal data and delivery. That OCR read the letters is not the same as the text being fit to publish. A sample must be compared with the original to produce an error rate, the lines and tables must survive, and the delivery must keep which page and line each word came from. Run it before delivery, or before reporting an inspection. The ledger is neither stored nor sent.",
"바로 판정하기": "Try the sample",
"내 대장 넣기": "Check my own ledger",
"판정 기준": "How it judges",
"표본 작업": "sample jobs",
"판정 신호": "signals",
"대장 항목": "ledger fields",
"전송": "sent",
"표본 OCR 검수 대장 판정 요약": "Sample OCR inspection ledger, verdict summary",
"표본 · 가상 디지털화 OCR 검수 대장": "Sample · a fictional digitisation OCR inspection ledger",
"12행 · 24열": "12 rows · 24 columns",
"지적 20건": "20 findings",
"오류율 판정 — 기준 이내 8 · 기준 초과 3 · 측정 없음 1": "Error-rate verdict — 8 within limit, 3 over, 1 not measured",
"기준 이내": "Within limit",
"기준 초과": "Over limit",
"측정 없음": "Not measured",
"문서": "Document",
"오류율": "Error rate",
"민원 처리 대장": "Complaint register",
"토지조사부": "Land survey",
"줄 뒤섞임": "lines out of order",
"고문서 편지": "Classical letters",
"표본 없음": "no sample",
"후보정 미완": "Proofreading open",
"개인정보 미확인": "Personal data unchecked",
"01 — 대장": "01 — Ledger",
"읽어낸 작업 한 건에 한 줄이면 됩니다": "One line per OCR job is enough",
"머리글 한 줄과 작업 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 표본페이지·표본문자수·오류수를 적으면 문자오류율을 계산하고, 문자오류율 열이 있으면 그 값을 씁니다. 줄순서는 정상·뒤섞임, 표구조·각주는 유지·깨짐·누락·해당없음, 후보정·재작업·개인정보·납품은 완료·미완료·불필요·확인처럼 적습니다. 대장은 브라우저 안에서만 읽습니다.": "A header line, then one line per job. Commas and tabs both work, and a table copied from Excel pastes straight in. Give the sample pages, sample characters and errors and the error rate is computed; if the CER column holds a value, that value is used. Line order reads preserved or out of order; tables and footnotes read preserved, broken, missing or not applicable; proofreading, rework, personal data and delivery read complete, incomplete, not needed or checked. The ledger is read inside the browser only.",
"OCR 검수 대장": "OCR inspection ledger",
"대장 파일 고르기": "Choose a ledger file",
"표본 — 검수가 비어 있는 결과": "Sample — outputs with inspection left blank",
"표본 — 납품을 마친 결과": "Sample — outputs delivered and closed",
"판정하기": "Judge",
"비우기": "Clear",
"머리글 예 — 작업번호, 문서명, 식별번호, 페이지범위, 언어, 문자체계, 인식엔진, 모델버전, 표본페이지, 표본문자수, 오류수, 문자오류율, 평균신뢰도, 줄순서, 표구조, 각주, 후보정, 검수자, 재작업, 출력형식, 원본연결, 개인정보, 납품, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — job no, document, reference, page range, language, script, engine, model version, sample pages, sample characters, errors, CER, mean confidence, line order, table structure, footnotes, proofreading, reviewer, rework, output format, image link, personal data, delivery, note. Similar column names are recognised; missing ones are skipped.",
"02 — 판정": "02 — Verdict",
"이 텍스트를 그대로 넘겨도 되는가": "Can this text be handed over as it is?",
"여덟 신호는 각각 다른 질문을 합니다. 대상·식별은 작업번호와 페이지 범위로 그 결과물을 특정할 수 있는가, 언어·엔진은 언어·문자체계와 엔진·모델 버전이 남아 재현할 수 있는가, 정확도는 표본을 원본과 대조해 오류율을 냈고 기준 이내인가, 줄·문단은 읽는 순서가 살아 있는가, 표·각주는 표와 각주가 무너지지 않았는가, 신뢰도·후보정은 신뢰도가 낮은 쪽을 골라 교정했는가, 검수·재작업은 검수자와 재작업이 남았는가, 보존·공개는 PDF/A·ALTO 같은 형식과 원본 연결, 개인정보 확인, 납품이 갖추어졌는가입니다. 각 신호는 그 신호에 걸린 행의 비율만큼 점수를 잃습니다.": "Each of the eight signals asks a different question. Job and identity: can the output be fixed by job number and page range? Language and engine: are the language, script and engine version recorded so the result can be reproduced? Accuracy: was a sample compared with the original, and is the error rate within the limit? Line and paragraph: does reading order survive? Tables and notes: did tables and footnotes hold? Confidence and correction: were the low-confidence pages found and corrected? Review and rework: is the reviewer and the rework recorded? Preservation and release: are a PDF/A or ALTO format, an image link, a personal-data check and delivery in place? Each signal loses points in proportion to the rows it catches.",
"대장 점수": "Ledger score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What was found",
"심각도 필터": "Severity filter",
"전체": "All",
"03 — 작업별": "03 — By job",
"어느 작업부터 다시 볼까": "Which job to look at first",
"막대 하나가 작업 한 건이고, 길이는 그 행에 식별·언어·정확도·구조·신뢰도·검수·형식이 얼마나 붙었는지입니다. 점수가 낮은 행은 “아직 공개할 텍스트가 아닌 결과물”입니다. 오류율이 기준을 넘은 작업과 표본을 대지 않은 작업부터 손대면, 다시 인식할 목록과 다시 검수할 목록을 나눌 수 있습니다.": "One bar is one job, and its length is how much identity, language, accuracy, structure, confidence, review and format that row carries. A low row is an output that is not yet text fit to publish. Starting with the jobs over the error limit and the jobs never sampled leaves a reprocessing list and a re-inspection list.",
"행별 완성도": "Row completeness",
"90점 이상": "90 and above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"작업": "Jobs",
"재작업 미완": "Rework open",
"문서·오류율·교정·형식": "Document, error rate, correction, format",
"문제 유형 필터": "Issue filter",
"대상·식별": "Job & identity",
"언어·엔진": "Language & engine",
"정확도": "Accuracy",
"구조·표": "Structure & tables",
"검수·공개": "Review & release",
"후보정": "Proofreading",
"형식": "Format",
"04 — 할 일": "04 — To do",
"이번에 바꿀 세 가지": "Three things to change now",
"점수를 가장 많이 잃은 신호부터 정합니다. 오류율이 기준을 넘은 작업은 표본을 늘려 어느 쪽·어느 줄에서 틀렸는지 다시 대조하고, 표본을 대지 않은 작업은 원본과 나란히 놓는 것부터 시작합니다. 줄이 뒤섞인 작업은 레이아웃 분석을 다시 돌리고, PDF/A·ALTO로 넘기지 않은 작업은 원본 연결이 남는 형식으로 다시 내보냅니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. For a job over the limit, widen the sample and find the pages and lines that are wrong. For a job never sampled, begin by setting the original beside the output. Rerun layout analysis where lines are scrambled, and re-export as PDF/A or ALTO where the image link was lost. After fixing, run the same ledger again and note how the score and the finding count moved.",
"확인 목록": "Check list",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Put the conditions beside the numbers",
"몇 건 가운데 몇 건인지, 어떤 기준으로 보았는지를 함께 적습니다. 이 보고서는 담당자의 업무를 평가하지 않고, 재인식·재검수·형식 변환을 결정하기 전에 다시 볼 자리를 정리할 뿐입니다.": "How many out of how many, and against which rules. The report does not appraise the custodian's work; it lists what to look at again before deciding a reprocessing, a re-inspection or a format conversion.",
"문장 복사": "Copy text",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"JSON 저장": "Save JSON",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"OCR 검수를 기록으로 보는 이유": "Why OCR inspection is a record",
"국가기록원의 기록물 디지털화 업무는 촬영·이미지 처리와 함께 문자 인식 결과의 품질 검수를 요구합니다. 검수는 표본을 정해 원본 이미지와 대조하고, 문자 오류율과 신뢰도, 줄·문단 순서, 표와 각주 같은 구조가 보존되었는지를 확인하는 방식으로 이루어집니다. 결과를 넘길 때는 어느 이미지의 어느 쪽 어느 줄인지가 남아야 다시 검수할 수 있습니다. 이 도구는 그 과정을 증명하는 여덟 자리를 대장의 열로 옮겼습니다.": "The National Archives' digitisation work requires quality inspection of the character-recognition output alongside capture and image processing. Inspection sets a sample, compares it with the original image, and checks the character error rate, confidence, and whether structure such as line and paragraph order, tables and footnotes survived. Delivery has to keep which image, page and line each word came from, or it cannot be inspected again. This tool carries eight of those steps, the ones a ledger can prove, into columns.",
"오류율을 어떻게 읽는가": "How the error rate is read",
"문자 오류율(CER)은 인식 결과를 원문과 맞대어 (치환+삭제+삽입) 오류 수를 원문 문자 수로 나눈 값입니다. 이 도구는 표본문자수와 오류수에서 계산하고, 문자오류율 열이 있으면 그 값을 씁니다. 기본 기준은 인쇄 활자 2%, 필사·고문서·도면 5%이며, 기관의 과업지시서·계약이 다른 값을 정하면 그 값이 우선입니다. 표본이 전체 쪽수의 5%에 못 미치면 낮음으로만 남깁니다.": "The character error rate (CER) compares the recognised text with the original and divides the number of substitutions, deletions and insertions by the number of original characters. This tool computes it from the sample characters and errors, and uses the CER column when it holds a value. The default limits are 2% for print and 5% for manuscript, classical documents and drawings; where a work order or contract sets another value, that value prevails. A sample under 5% of the pages is left as a low note only.",
"형식과 공개": "Format and release",
"PDF/A(ISO 19005)와 ALTO XML 같은 형식은 쪽·좌표·텍스트를 함께 보존해 원본 연결과 재검수를 가능하게 합니다. 텍스트만 남기면 어느 쪽의 어느 줄인지 확인할 수 없으므로 보통으로 남깁니다. 공개 전에는 개인정보 포함 여부를 확인해야 하고, 신뢰도가 0.90 미만인 쪽은 후보정 대상으로 봅니다. 이 도구는 대장의 글자와 수치만 세며, 이미지를 읽거나 OCR을 다시 돌리지 않습니다.": "Formats such as PDF/A (ISO 19005) and ALTO XML keep page, coordinates and text together, so the link to the image and re-inspection survive. Text alone leaves no page or line reference and is left as medium. Personal data must be checked before release, and pages below 0.90 confidence are treated as correction targets. This tool counts the ledger's words and numbers; it does not read the images or run OCR again.",
"낮은 점수는 “이 결과물을 그대로 공개하기 전에 다시 보라”는 뜻입니다. 인식 품질을 보증하거나 담당자를 평가하지 않습니다. 기관의 계약·과업지시서가 정한 기준이 있으면 그 값이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.": "A low score means “look again before releasing this output as it is”. It does not guarantee recognition quality or appraise the custodian. Where a contract or work order sets another standard, that standard prevails. This page is not an audit or a staff appraisal.",
"디지털화 OCR 결과 검수 대장을 여덟 신호와 견주어, 식별·언어·정확도·구조·신뢰도·검수·형식의 빈 자리를 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that compares a digitisation OCR inspection ledger against eight signals and points, row by row, to blanks in identity, language, accuracy, structure, confidence, review and format. The ledger is neither stored nor sent anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "Guide",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page"
};
  var RULES = [];
  var TITLE_EN = "Ocrproof — the text was read, but is it ready?";
  var META_EN = {"og:locale": "en_US", "og:title": "The text was read — but is it ready?", "og:description": "OCR reads the letters; publishing needs a sample, an error rate, surviving lines and tables, and a format that keeps the image link. Row by row. Never sent.", "twitter:title": "Ocrproof — the text was read, but is it ready?", "twitter:description": "Character error rate, samples, lines and tables, PDF/A and ALTO, and the link to the image. Judge an OCR inspection ledger.", "og:image:alt": "Ocrproof screen — eight signals on a digitisation OCR inspection ledger"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
