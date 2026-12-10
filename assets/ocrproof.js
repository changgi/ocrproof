/*!
 * ocrproof.js — 디지털화 OCR 결과 검수 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 국가기록원의 기록물 디지털화 업무는 촬영·이미지 처리와 함께 문자 인식(OCR) 결과의
 *    품질 검수를 요구한다. 검수는 표본을 정해 원본 이미지와 대조하고, 문자 오류율과 신뢰도,
 *    줄·문단 순서, 표와 각주 같은 구조가 보존되었는지를 확인하는 방식으로 이루어진다.
 *  · 문자 오류율(CER, character error rate)은 인식 결과를 원문과 맞대어 (치환+삭제+삽입)/원문
 *    문자수로 계산한다. 단어 오류율(WER)과 함께 문자 인식 품질의 표준 지표로 쓰인다.
 *    이 도구는 표본문자수와 오류수에서 CER을 계산하고, 문자오류율 열이 있으면 그 값을 읽는다.
 *  · 납품 형식은 원본 이미지와 텍스트의 연결이 남는 형식이어야 한다. PDF/A(ISO 19005)와
 *    ALTO XML 같은 구조화 형식은 쪽·좌표·텍스트를 함께 보존해 재검수와 재활용을 가능하게
 *    한다. 텍스트만 남기면 어느 쪽의 어느 줄인지 확인할 수 없다.
 *  · 이 도구는 대장에 적힌 글자와 수치만 센다. 실제 이미지를 읽거나 OCR을 다시 돌리지
 *    않으며, 인식 품질을 보증하지 않는다. 기관의 과업지시서·계약이 정한 기준(표본률,
 *    오류율, 납품 형식)이 있으면 그 값이 우선이고, 여기서 쓰는 2%·5%는 인쇄 활자와
 *    필사·고문서를 나눈 이 도구의 기본값일 뿐이다. 낮은 점수는 “이 결과물을 그대로
 *    공개하기 전에 다시 보라”는 뜻이지 담당자의 평가가 아니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";

export const AXES = [
  { key: "job", ko: "대상·식별", en: "Job & identity", max: 10 },
  { key: "spec", ko: "언어·엔진", en: "Language & engine", max: 12 },
  { key: "accuracy", ko: "정확도", en: "Accuracy", max: 18 },
  { key: "structure", ko: "줄·문단", en: "Line & paragraph", max: 14 },
  { key: "layout", ko: "표·각주", en: "Tables & notes", max: 12 },
  { key: "confidence", ko: "신뢰도·후보정", en: "Confidence & correction", max: 12 },
  { key: "review", ko: "검수·재작업", en: "Review & rework", max: 12 },
  { key: "publish", ko: "보존·공개", en: "Preservation & release", max: 10 },
];

export const CER_DEFAULT = { print: 2, manuscript: 5 };

const COLS = {
  no: ["작업번호", "번호", "관리번호", "job no", "job number", "no", "id"],
  title: ["문서명", "기록물명", "제목", "대상", "document", "title", "record"],
  id: ["식별번호", "등록번호", "기록물번호", "reference", "reference no", "identifier", "reg no"],
  range: ["페이지범위", "쪽범위", "범위", "페이지", "page range", "pages", "range"],
  lang: ["언어", "language", "lang"],
  script: ["문자체계", "문자", "서체", "script", "writing system", "character set"],
  engine: ["인식엔진", "엔진", "ocr엔진", "engine", "ocr engine", "software"],
  version: ["모델버전", "엔진버전", "버전", "model version", "engine version", "version"],
  sample: ["표본페이지", "표본", "검수페이지", "sample pages", "sample", "sampled pages"],
  chars: ["표본문자수", "문자수", "검수문자수", "sample characters", "characters", "chars"],
  errors: ["오류수", "오인식수", "오류", "errors", "error count", "mistakes"],
  cer: ["문자오류율", "오류율", "cer", "character error rate", "error rate"],
  conf: ["평균신뢰도", "신뢰도", "confidence", "mean confidence", "avg confidence"],
  order: ["줄순서", "줄서순", "문단순서", "line order", "reading order", "order"],
  table: ["표구조", "표", "table", "table structure", "tables"],
  notes: ["각주", "주석", "각주구조", "footnotes", "notes", "annotations"],
  proof: ["후보정", "교정", "proofreading", "correction", "post-editing"],
  reviewer: ["검수자", "검토자", "reviewer", "reviewed by"],
  rework: ["재작업", "재인식", "rework", "reprocessing", "redo"],
  output: ["출력형식", "납품형식", "형식", "output format", "deliverable format", "format"],
  link: ["원본연결", "이미지연결", "연결", "image link", "link to image", "source link"],
  pii: ["개인정보", "개인정보확인", "pii", "personal data", "privacy"],
  delivery: ["납품", "납품여부", "delivery", "delivered", "handover"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.no === undefined && map.title === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      noRaw: pick("no"),
      titleRaw: pick("title"),
      idRaw: pick("id"),
      rangeRaw: pick("range"),
      langRaw: pick("lang"),
      scriptRaw: pick("script"),
      engineRaw: pick("engine"),
      versionRaw: pick("version"),
      sampleRaw: pick("sample"),
      charsRaw: pick("chars"),
      errorsRaw: pick("errors"),
      cerRaw: pick("cer"),
      confRaw: pick("conf"),
      orderRaw: pick("order"),
      tableRaw: pick("table"),
      notesRaw: pick("notes"),
      proofRaw: pick("proof"),
      reviewerRaw: pick("reviewer"),
      reworkRaw: pick("rework"),
      outputRaw: pick("output"),
      linkRaw: pick("link"),
      piiRaw: pick("pii"),
      deliveryRaw: pick("delivery"),
      noteRaw: pick("note"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function parseNumber(raw) {
  const s = norm(raw).replace(/,/g, "");
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/-?\d+(?:\.\d+)?/);
  if (!m) return null;
  const v = Number(m[0]);
  return Number.isFinite(v) ? v : null;
}

/* 문자체계 — 필사·고문서·세로쓰기인지에 따라 기본 기준을 나눈다. */
export function parseScript(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  if (/(고어|필사|초서|한자|세로|이두|향찰|도면|manuscript|calligraph|hanja|classical|vertical|drawing|plan)/i.test(s)) return "manuscript";
  if (/(한글|영문|숫자|도면|hangeul|hangul|latin|digit|drawing|plan)/i.test(s)) return "print";
  return "unknown";
}

/* 기본 기준 — 인쇄 활자 2%, 필사·고문서·도면 5%. */
export function thresholdOf(row) {
  return parseScript(row.scriptRaw) === "manuscript" ? CER_DEFAULT.manuscript : CER_DEFAULT.print;
}

/* 문자오류율 — 열의 값이 있으면 읽고, 없으면 오류수/표본문자수로 계산한다. */
export function cerOf(row) {
  const stated = parseNumber(row.cerRaw);
  if (stated !== null) return { value: round2(stated), source: "stated" };
  const chars = parseNumber(row.charsRaw);
  const errors = parseNumber(row.errorsRaw);
  if (chars !== null && chars > 0 && errors !== null && errors >= 0) {
    return { value: round2((errors / chars) * 100), source: "computed" };
  }
  return { value: null, source: "none" };
}

/* 신뢰도 — 0~1 또는 0~100 표기를 모두 0~1로 맞춘다. */
export function confidenceOf(raw) {
  const v = parseNumber(raw);
  if (v === null) return null;
  const c = v > 1 ? v / 100 : v;
  return Math.max(0, Math.min(1, c));
}

/* 줄 순서 — 정상 / 뒤섞임. */
export function parseOrder(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  if (/(뒤섞|뒤죽|역순|순서\s*어긋|순서\s*바뀜|문단\s*뒤|섞임|out\s*of\s*order|mixed|shuffl|jumbled|reversed)/i.test(s)) return "bad";
  if (/(정상|유지|순서\s*맞|맞음|ok|good|correct|preserved|in order)/i.test(s)) return "ok";
  return "unknown";
}

/* 표·각주 — 유지 / 깨짐 / 누락 / 해당 없음. */
export function parseStructure(raw) {
  const s = norm(raw);
  if (!s || /^[—\-–]$/.test(s)) return "none";
  if (/(해당\s*없|비해당|없음|n\/a|na|not applicable|none)/i.test(s)) return "na";
  if (/(깨짐|붕괴|밀림|병합\s*실패|누락|빠짐|사라|broken|collapsed|misalign|missing|dropped|lost)/i.test(s)) return "bad";
  if (/(유지|보존|정상|살아|ok|good|preserved|intact|kept)/i.test(s)) return "ok";
  return "unknown";
}

/* 예/아니오 — 후보정·재작업·개인정보·납품. 해당 없음은 na. */
export function parseFlag(raw) {
  const s = norm(raw);
  if (!s || /^[—\-–]$/.test(s)) return "none";
  if (/(해당\s*없|비해당|불필요|필요\s*없|n\/a|not applicable|not needed|unnecessary)/i.test(s)) return "na";
  if (/(미완|미확인|미납|미제출|아니|안\s*됨|없|예정|진행\s*중|진행중|^no$|none|^not|false|pending|in\s*progress|draft|incomplete)/i.test(s)) return "no";
  if (/(일부|부분|partial)/i.test(s)) return "partial";
  if (/(완료|확인|납품|제출|했|됨|있|^yes|true|done|complete|confirmed|delivered|checked|cleared)/i.test(s)) return "yes";
  return "unknown";
}

/* 출력형식 — PDF/A·ALTO 같은 보존 형식인가. */
export function parseOutput(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  const hasArchival = /(pdf\/?a|alto|xml|hocr|iso\s*19005)/i.test(s);
  if (hasArchival) return "archival";
  if (/(txt|docx?|csv|srt|xlsx?|json|rtf)/i.test(s)) return "weak";
  return "unknown";
}

export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

const round1 = (v) => Math.round(v * 10) / 10;
const round2 = (v) => Math.round(v * 100) / 100;

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row) {
  const script = parseScript(row.scriptRaw);
  const cer = cerOf(row);
  const threshold = thresholdOf(row);
  const conf = confidenceOf(row.confRaw);
  const order = parseOrder(row.orderRaw);
  const table = parseStructure(row.tableRaw);
  const notes = parseStructure(row.notesRaw);
  const proof = parseFlag(row.proofRaw);
  const rework = parseFlag(row.reworkRaw);
  const pii = parseFlag(row.piiRaw);
  const delivery = parseFlag(row.deliveryRaw);
  const output = parseOutput(row.outputRaw);
  return {
    script, cer, threshold, conf, order, table, notes, proof, rework, pii, delivery, output,
    hasNo: hasText(row.noRaw),
    hasTitle: hasText(row.titleRaw),
    hasId: hasText(row.idRaw),
    hasRange: hasText(row.rangeRaw),
    hasLang: hasText(row.langRaw),
    hasScript: hasText(row.scriptRaw),
    hasEngine: hasText(row.engineRaw),
    hasVersion: hasText(row.versionRaw),
    hasReviewer: hasText(row.reviewerRaw),
    hasLink: hasText(row.linkRaw),
    measured: (parseNumber(row.sampleRaw) || 0) > 0 || (parseNumber(row.charsRaw) || 0) > 0,
    over: cer.value !== null && cer.value > threshold,
    lowConf: conf !== null && conf < 0.9,
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;

  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = Math.max(v, f.data[k] || 0);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classifyRow(r);

    /* 1 — 대상·식별 */
    if (!c.hasNo) { flag("job", r.i); add("no_missing", "high", r.i, { sample: r.titleRaw || `#${r.i}` }); }
    if (!c.hasTitle) { flag("job", r.i); add("title_missing", "high", r.i, { sample: r.noRaw || `#${r.i}` }); }
    if (!c.hasId) { flag("job", r.i); add("id_missing", "med", r.i, { sample: r.titleRaw }); }
    if (!c.hasRange) { flag("job", r.i); add("range_missing", "high", r.i, { sample: r.titleRaw }); }

    /* 2 — 언어·엔진 */
    if (!c.hasLang) { flag("spec", r.i); add("lang_missing", "high", r.i, { sample: r.titleRaw }); }
    if (!c.hasScript) { flag("spec", r.i); add("script_missing", "high", r.i, { sample: r.titleRaw }); }
    if (!c.hasEngine) { flag("spec", r.i); add("engine_missing", "high", r.i, { sample: r.titleRaw }); }
    if (!c.hasVersion) { flag("spec", r.i); add("version_missing", "med", r.i, { sample: r.titleRaw }); }

    /* 3 — 정확도 */
    const samplePages = parseNumber(r.sampleRaw);
    const sampleChars = parseNumber(r.charsRaw);
    if (!c.measured) { flag("accuracy", r.i); add("sample_missing", "high", r.i, { sample: r.titleRaw }); }
    else if (sampleChars === null || sampleChars <= 0) { flag("accuracy", r.i); add("chars_missing", "med", r.i, { sample: r.titleRaw }); }
    if (c.cer.value === null) { flag("accuracy", r.i); add("cer_missing", "high", r.i, { sample: r.titleRaw }); }
    else if (c.over) { flag("accuracy", r.i); add("cer_over", "high", r.i, { sample: r.titleRaw, pct: c.cer.value, limit: c.threshold }); }

    /* 표본률 — 전체 쪽수의 5%에 못 미치면 낮음으로만 남긴다(축 점수는 깎지 않는다). */
    const range = norm(r.rangeRaw).match(/(\d[\d,]*)\s*[-~–]\s*(\d[\d,]*)/);
    if (range && samplePages !== null && samplePages > 0) {
      const total = Number(range[2].replace(/,/g, "")) - Number(range[1].replace(/,/g, "")) + 1;
      if (total > 0 && samplePages / total < 0.05) add("sample_rate_low", "low", r.i, { sample: r.titleRaw, pct: round1((samplePages / total) * 100) });
    }

    /* 4 — 줄·문단 */
    if (c.order === "none" || c.order === "unknown") { flag("structure", r.i); add("order_missing", "high", r.i, { sample: r.titleRaw }); }
    else if (c.order === "bad") { flag("structure", r.i); add("order_bad", "high", r.i, { sample: r.titleRaw }); }

    /* 5 — 표·각주 */
    if (c.table === "none" || c.table === "unknown") { flag("layout", r.i); add("table_missing", "med", r.i, { sample: r.titleRaw }); }
    else if (c.table === "bad") { flag("layout", r.i); add("table_broken", "high", r.i, { sample: r.titleRaw }); }
    if (c.notes === "none" || c.notes === "unknown") { flag("layout", r.i); add("notes_missing", "med", r.i, { sample: r.titleRaw }); }
    else if (c.notes === "bad") { flag("layout", r.i); add("notes_dropped", "high", r.i, { sample: r.titleRaw }); }

    /* 6 — 신뢰도·후보정 */
    if (c.conf === null) { flag("confidence", r.i); add("conf_missing", "med", r.i, { sample: r.titleRaw }); }
    else if (c.lowConf) { flag("confidence", r.i); add("conf_low", "high", r.i, { sample: r.titleRaw, conf: Math.round(c.conf * 100) }); }
    if (c.proof !== "yes" && c.proof !== "na") { flag("confidence", r.i); add("proof_missing", "high", r.i, { sample: r.titleRaw }); }

    /* 7 — 검수·재작업 */
    if (!c.hasReviewer) { flag("review", r.i); add("reviewer_missing", "med", r.i, { sample: r.titleRaw }); }
    if (c.rework !== "yes" && c.rework !== "na") { flag("review", r.i); add("rework_open", "high", r.i, { sample: r.titleRaw }); }

    /* 8 — 보존·공개 */
    if (c.output === "none" || c.output === "unknown") { flag("publish", r.i); add("output_missing", "high", r.i, { sample: r.titleRaw }); }
    else if (c.output === "weak") { flag("publish", r.i); add("output_weak", "med", r.i, { sample: r.titleRaw }); }
    if (!c.hasLink) { flag("publish", r.i); add("link_missing", "med", r.i, { sample: r.titleRaw }); }
    if (c.pii !== "yes" && c.pii !== "na") { flag("publish", r.i); add("pii_missing", "high", r.i, { sample: r.titleRaw }); }
    if (c.delivery !== "yes" && c.delivery !== "na") { flag("publish", r.i); add("delivery_missing", "med", r.i, { sample: r.titleRaw }); }

    if (samplePages !== null && samplePages < 0) add("sample_missing", "high", r.i, { sample: r.titleRaw });
  }

  /* 축 점수 — 그 신호에 걸린 행의 비율만큼 잃는다. */
  const axes = {};
  for (const a of AXES) {
    const ratio = rows.length > 0 ? Math.min(1, flags[a.key].size / rows.length) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 — 그 행이 잃은 자리 */
  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r);
    let lost = 0;
    if (!c.hasNo) lost += 6;
    if (!c.hasTitle) lost += 7;
    if (!c.hasId) lost += 4;
    if (!c.hasRange) lost += 6;
    if (!c.hasLang) lost += 4;
    if (!c.hasScript) lost += 4;
    if (!c.hasEngine) lost += 4;
    if (!c.hasVersion) lost += 3;
    if (!c.measured) lost += 7;
    else if (parseNumber(r.charsRaw) === null || parseNumber(r.charsRaw) <= 0) lost += 3;
    if (c.cer.value === null) lost += 6;
    else if (c.over) lost += 9;
    if (c.order === "none" || c.order === "unknown") lost += 5;
    else if (c.order === "bad") lost += 7;
    if (c.table === "none" || c.table === "unknown") lost += 3;
    else if (c.table === "bad") lost += 5;
    if (c.notes === "none" || c.notes === "unknown") lost += 3;
    else if (c.notes === "bad") lost += 5;
    if (c.conf === null) lost += 3;
    else if (c.lowConf) lost += 5;
    if (c.proof !== "yes" && c.proof !== "na") lost += 6;
    if (!c.hasReviewer) lost += 3;
    if (c.rework !== "yes" && c.rework !== "na") lost += 5;
    if (c.output === "none" || c.output === "unknown") lost += 5;
    else if (c.output === "weak") lost += 3;
    if (!c.hasLink) lost += 3;
    if (c.pii !== "yes" && c.pii !== "na") lost += 4;
    if (c.delivery !== "yes" && c.delivery !== "na") lost += 3;
    rowScore.push({
      i: r.i,
      title: r.titleRaw || r.noRaw || `#${r.i}`,
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      cer: c.cer.value,
      threshold: c.threshold,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const stats = {
    rows: rows.length,
    over: rows.filter((r) => { const c = classifyRow(r); return c.over; }).length,
    unmeasured: rows.filter((r) => { const c = classifyRow(r); return !c.measured || c.cer.value === null; }).length,
    lowConf: rows.filter((r) => { const c = classifyRow(r); return c.lowConf; }).length,
    proofOpen: rows.filter((r) => { const c = classifyRow(r); return c.proof !== "yes" && c.proof !== "na"; }).length,
    reworkOpen: rows.filter((r) => { const c = classifyRow(r); return c.rework !== "yes" && c.rework !== "na"; }).length,
    piiOpen: rows.filter((r) => { const c = classifyRow(r); return c.pii !== "yes" && c.pii !== "na"; }).length,
    weakOutput: rows.filter((r) => { const c = classifyRow(r); return c.output === "weak" || c.output === "none"; }).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    meanCer: (() => {
      const vals = rowScore.map((x) => x.cer).filter((v) => v !== null);
      return vals.length ? round2(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
    })(),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row) {
  const c = classifyRow(row);
  if (!c.hasNo || !c.hasTitle || !c.hasRange) return "identity";
  if (!c.hasLang || !c.hasScript || !c.hasEngine) return "spec";
  if (!c.measured || c.cer.value === null) return "unmeasured";
  if (c.over) return "over";
  if (c.order !== "ok") return "structure";
  if (c.table === "bad") return "table";
  if (c.notes === "bad") return "notes";
  if (c.lowConf) return "confidence";
  if (c.proof !== "yes" && c.proof !== "na") return "proof";
  if (c.rework !== "yes" && c.rework !== "na") return "rework";
  if (c.output === "weak" || c.output === "none") return "output";
  if (!c.hasLink) return "link";
  if (c.pii !== "yes" && c.pii !== "na") return "pii";
  if (c.delivery !== "yes" && c.delivery !== "na") return "delivery";
  if (c.table === "none" || c.table === "unknown" || c.notes === "none" || c.notes === "unknown") return "layout";
  if (c.conf === null) return "confidence";
  if (!c.hasVersion) return "version";
  if (!c.hasId) return "identity";
  if (!c.hasReviewer) return "review";
  return "clear";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Job no", "Document", "Reference", "Page range", "Language", "Script", "Engine", "Model version", "Sample pages", "Sample characters", "Errors", "CER %", "Mean confidence", "Line order", "Table structure", "Footnotes", "Proofreading", "Reviewer", "Rework", "Output format", "Image link", "Personal data", "Delivery", "Note", "CER used", "Threshold %", "Verdict", "Row score"]
    : ["행", "작업번호", "문서명", "식별번호", "페이지범위", "언어", "문자체계", "인식엔진", "모델버전", "표본페이지", "표본문자수", "오류수", "문자오류율", "평균신뢰도", "줄순서", "표구조", "각주", "후보정", "검수자", "재작업", "출력형식", "원본연결", "개인정보", "납품", "비고", "산출 오류율", "기준", "판정", "행 점수"];
  const vmap = en
    ? { identity: "identity missing", spec: "language or engine missing", unmeasured: "not measured", over: "over threshold", structure: "line order", table: "table broken", notes: "footnotes missing", confidence: "low confidence", proof: "not proofread", rework: "rework open", output: "weak output", link: "no image link", pii: "personal data unchecked", delivery: "not delivered", layout: "layout unchecked", review: "unreviewed", version: "no model version", clear: "clear" }
    : { identity: "대상·식별 없음", spec: "언어·엔진 없음", unmeasured: "측정 없음", over: "기준 초과", structure: "줄순서", table: "표 깨짐", notes: "각주 누락", confidence: "신뢰도 낮음", proof: "후보정 미완", rework: "재작업 미완", output: "형식 미흡", link: "원본 연결 없음", pii: "개인정보 미확인", delivery: "미납품", layout: "구조 미기재", review: "검수 없음", version: "모델버전 없음", clear: "정상" };
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const c = classifyRow(row);
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.noRaw, row.titleRaw, row.idRaw, row.rangeRaw, row.langRaw, row.scriptRaw,
      row.engineRaw, row.versionRaw, row.sampleRaw, row.charsRaw, row.errorsRaw, row.cerRaw,
      row.confRaw, row.orderRaw, row.tableRaw, row.notesRaw, row.proofRaw, row.reviewerRaw,
      row.reworkRaw, row.outputRaw, row.linkRaw, row.piiRaw, row.deliveryRaw, row.noteRaw,
      c.cer.value === null ? "" : c.cer.value.toFixed(2), String(c.threshold),
      vmap[rowVerdict(row)] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((x) => (/[",\n]/.test(String(x)) ? `"${String(x).replace(/"/g, '""')}"` : String(x))).join(","));
  }
  return lines.join("\n") + "\n";
}
