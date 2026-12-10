/*!
 * memorymark.js — 세계기록유산 등재 신청·후보 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 유네스코 「세계의 기억(Memory of the World) 프로그램 일반지침」(2021) 8.3 은 등재 심사의
 *    기준을 진정성과 완전성(8.3.3), 세계적 중요성의 주요 기준 — 역사적 중요성, 형태와 양식의
 *    중요성, 사회·공동체·정신적 중요성(8.3.5) — 과 비교 기준 — 희소성·독창성, 상태, 위험,
 *    관리계획(8.3.6) — 으로 둔다. 8.3.7 은 이를 묶은 중요성 진술을, 10.0 은 보존·접근
 *    관리계획을 요구한다.
 *  · 같은 지침 8.4 는 신청서가 간결하고(약 15쪽 A4가 보통 충분) 객관적이며 사실에 근거할 것을
 *    요구하고, 8.4.11 은 가능한 범위에서의 공개 접근을 권장한다. 등재 부적격 대상(당대 정치
 *    지도자·정당 문서, 헌법, 기관 소장 기록물 전체, 복원 불가 수준의 손상, 유엔·유네스코
 *    목적에 반하는 기록)도 함께 정해져 있다.
 *  · 국가유산청·유네스코한국위원회·유네스코 국제기록유산센터가 안내하는 국내 등재 절차는
 *    소장기관의 신청, 국가위원회의 심의·추천을 거친다. 이 도구는 그 요구 가운데 신청서의
 *    문장으로 증명할 수 있는 여덟 자리를 대장의 열로 옮겼다.
 *  · 이 도구는 대장에 적힌 글자와 수치만 센다. 기록유산의 가치를 판정하거나 등재 가능성을
 *    예측하지 않으며, 심사·평가를 대신하지 않는다. 기관이 정한 기준과 심사 관행이 있으면
 *    그 값이 우선이고, 낮은 점수는 “이 후보는 아직 신청서로 서지 못한다”는 뜻이지 기록유산의
 *    가치에 대한 판단이 아니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";

export const AXES = [
  { key: "identify", ko: "후보·식별", en: "Candidate & identity", max: 10 },
  { key: "authentic", ko: "진정성·출처", en: "Authenticity & provenance", max: 14 },
  { key: "integrity", ko: "완전성·상태", en: "Integrity & condition", max: 12 },
  { key: "meaning", ko: "세계적 중요성", en: "World significance", max: 16 },
  { key: "rarity", ko: "희소성·비교", en: "Rarity & comparison", max: 12 },
  { key: "care", ko: "보존·위험·관리", en: "Preservation & plan", max: 14 },
  { key: "access", ko: "접근·활용", en: "Access & use", max: 12 },
  { key: "process", ko: "신청·동의·심의", en: "Nomination & consent", max: 10 },
];

const COLS = {
  no: ["후보번호", "신청번호", "번호", "관리번호", "nomination no", "nomination number", "no", "id"],
  title: ["후보명", "기록유산명", "명칭", "유산명", "candidate", "heritage", "title", "name"],
  holder: ["소장기관", "소장처", "보관기관", "기관", "holder", "institution", "custodian"],
  id: ["식별번호", "등록번호", "청구기호", "기록물번호", "reference", "reference no", "identifier", "reg no"],
  extent: ["수량·범위", "수량범위", "수량", "범위", "분량", "extent", "quantity", "scope"],
  date: ["연대", "시대", "생산연도", "연도", "date", "period", "dates"],
  producer: ["생산자", "작성자", "생산기관", "creator", "author", "producer"],
  media: ["매체", "형태", "재질", "media", "format", "medium"],
  provenance: ["출처·보관이력", "출처", "보관이력", "전래", "provenance", "custodial history", "history"],
  authent: ["진정성근거", "진정성", "진본근거", "감정", "authenticity", "authentication", "authentic"],
  integrity: ["완전성", "완전성·결락", "결락", "integrity", "completeness"],
  significance: ["세계적중요성", "중요성", "가치", "significance", "world significance"],
  criteria: ["충족기준", "등재기준", "기준", "criteria", "criterion"],
  rarity: ["희소성", "독창성", "희귀성", "rarity", "uniqueness"],
  compare: ["비교·대조", "비교", "대조", "comparison", "benchmark"],
  condition: ["보존상태", "상태", "손상", "condition", "state"],
  risk: ["위험요인", "위험", "risk", "threat"],
  mgmt: ["관리계획", "보존계획", "관리", "management plan", "management", "plan"],
  access: ["접근·활용", "접근", "활용", "공개", "access", "use"],
  digital: ["디지털화", "전자화", "digitisation", "digitization", "digital"],
  right: ["권리확인", "권리", "저작권", "rights", "copyright", "clearance"],
  consent: ["소장기관동의", "동의", "소유자동의", "consent", "holder consent", "owner consent", "agreement"],
  committee: ["국가위원회심의", "위원회", "심의", "national committee", "committee", "review"],
  form: ["신청서판본", "판본", "신청서", "form version", "form", "draft"],
  pages: ["신청서쪽수", "쪽수", "페이지", "pages", "page count", "length"],
  reviewer: ["검토자", "작성자확인", "reviewer", "reviewed by"],
  exclude: ["부적격사유", "부적격", "제외사유", "exclusion", "ineligible", "exclusion ground"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;
const ABSENT = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable|0)$/i;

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
      holderRaw: pick("holder"),
      idRaw: pick("id"),
      extentRaw: pick("extent"),
      dateRaw: pick("date"),
      producerRaw: pick("producer"),
      mediaRaw: pick("media"),
      provenanceRaw: pick("provenance"),
      authentRaw: pick("authent"),
      integrityRaw: pick("integrity"),
      significanceRaw: pick("significance"),
      criteriaRaw: pick("criteria"),
      rarityRaw: pick("rarity"),
      compareRaw: pick("compare"),
      conditionRaw: pick("condition"),
      riskRaw: pick("risk"),
      mgmtRaw: pick("mgmt"),
      accessRaw: pick("access"),
      digitalRaw: pick("digital"),
      rightRaw: pick("right"),
      consentRaw: pick("consent"),
      committeeRaw: pick("committee"),
      formRaw: pick("form"),
      pagesRaw: pick("pages"),
      reviewerRaw: pick("reviewer"),
      excludeRaw: pick("exclude"),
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

/* 완전성 — 전체 / 일부·결락 / 미기재. */
export function parseIntegrity(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  if (/(결락|일부|부분|분산|산질|낙장|缺|missing|partial|incomplete|fragment|dispersed)/i.test(s)) return "partial";
  if (/(전체|완전|온전|완질|전질|complete|whole|intact|full)/i.test(s)) return "whole";
  return "unknown";
}

/* 등재 주요 기준 — 역사 / 형태·양식 / 사회·공동체·정신. 하나 이상이면 충족으로 본다. */
export function parseCriteria(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { count: 0, keys: [] };
  const keys = [];
  if (/(역사|historical|history)/i.test(s)) keys.push("history");
  if (/(형태|양식|form|style|서체|장정)/i.test(s)) keys.push("form");
  if (/(사회|공동체|정신|social|community|spiritual)/i.test(s)) keys.push("social");
  return { count: keys.length, keys };
}

/* 보존 상태 — 양호 / 손상 / 복원 불가. */
export function parseCondition2(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  if (/(복원\s*불가|회복\s*불가|판독\s*불가|irreparable|unrestorable|beyond restoration)/i.test(s)) return "lost";
  if (/(손상|훼손|파손|충해|곰팡|산화|열화|찢|damaged|deteriorat|brittle|mould|mold|torn)/i.test(s)) return "bad";
  if (/(양호|정상|온전|안정|good|stable|fine|intact)/i.test(s)) return "good";
  return "unknown";
}

/* 접근 — 공개 / 제한 / 비공개. */
export function parseAccess(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  if (/(비공개|열람\s*금지|폐쇄|closed|restricted|not public)/i.test(s)) return "closed";
  if (/(제한|일부\s*공개|조건부|limited|partial|conditional)/i.test(s)) return "limited";
  if (/(공개|열람\s*가능|온라인|open|public|available)/i.test(s)) return "open";
  return "unknown";
}

/* 예/아니오·상태 — 관리계획, 디지털화, 권리, 동의, 심의, 판본. */
export function parseFlag(raw) {
  const s = norm(raw);
  if (!s || /^[—\-–]$/.test(s)) return "none";
  if (/(없|미수립|미확보|미완료|미완|미확인|미작성|미상|예정|진행\s*중|진행중|아니|안\s*됨|^no$|none|^not|false|pending|planned|in\s*progress|draft|초안|incomplete|unknown)/i.test(s)) return "no";
  if (/(일부|부분|partial)/i.test(s)) return "partial";
  if (/(있|수립|확보|완료|확인|최종|추진|^예$|됨|^yes|true|done|complete|final|secured|confirmed|adopted|cleared)/i.test(s)) return "yes";
  return "unknown";
}

/* 부적격 사유 — 지침이 정한 등재 불가 대상. */
export function parseExclusion(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "clear";
  if (/(없|해당\s*없|비해당|clear|none|no)/i.test(s) && !/(정치|정당|헌법|전체|복원|유엔|political|party|constitution|entire|irreparable|un charter)/i.test(s)) return "clear";
  if (/(정치\s*지도자|정당|헌법|소장\s*기록물\s*전체|기관\s*소장\s*전체|기관\s*전체|복원\s*불가|판독\s*불가|유엔\s*헌장|유네스코\s*헌장|political\s*leader|party|constitution|entire\s*holdings|whole\s*holdings|irreparable|un\s*charter|unesco\s*charter)/i.test(s)) return "hit";
  return "unknown";
}

export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

/* 사본·복제본인데 진정성 근거가 주장뿐인지 — 대조·감정·검증 낱말이 없으면 근거 없음. */
export function copyWithoutBasis(row) {
  const s = [row.mediaRaw, row.authentRaw, row.integrityRaw, row.provenanceRaw].join(" ");
  if (!/(사본|복제|영인|모사|재현|facsimile|copy|replica|reproduction)/i.test(s)) return false;
  return !/(대조|감정|검증|비교|인증|조사|authentication|collat|examin|verif|certif)/i.test(row.authentRaw + " " + row.provenanceRaw);
}

const RULE_Y = 2026;
const RULE_M = 12;
const RULE_D = 10;

/* 판본·검토일이 기준일보다 뒤인지 — 연도만 비교한다. */
export function beforeRule(raw) {
  const m = norm(raw).match(/(\d{4})/);
  if (!m) return false;
  const y = Number(m[1]);
  return y < RULE_Y;
}

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row, ledger = null) {
  const integrity = parseIntegrity(row.integrityRaw);
  const criteria = parseCriteria(row.criteriaRaw);
  const condition = parseCondition2(row.conditionRaw);
  const access = parseAccess(row.accessRaw);
  const exclusion = parseExclusion(row.excludeRaw);
  const mgmt = parseFlag(row.mgmtRaw);
  const digital = parseFlag(row.digitalRaw);
  const right = parseFlag(row.rightRaw);
  const consent = parseFlag(row.consentRaw);
  const committee = parseFlag(row.committeeRaw);
  const form = parseFlag(row.formRaw);
  const pages = parseNumber(row.pagesRaw);
  const no = norm(row.noRaw).toUpperCase();
  return {
    integrity, criteria, condition, access, exclusion, mgmt, digital, right, consent, committee, form, pages,
    hasNo: hasText(row.noRaw),
    hasTitle: hasText(row.titleRaw),
    hasHolder: hasText(row.holderRaw),
    hasId: hasText(row.idRaw),
    hasExtent: hasText(row.extentRaw),
    hasDate: hasText(row.dateRaw),
    hasProducer: hasText(row.producerRaw),
    hasMedia: hasText(row.mediaRaw),
    hasProvenance: hasText(row.provenanceRaw),
    hasAuthent: hasText(row.authentRaw),
    hasSignificance: hasText(row.significanceRaw),
    hasRarity: hasText(row.rarityRaw),
    hasCompare: hasText(row.compareRaw),
    hasRisk: hasText(row.riskRaw),
    hasReviewer: hasText(row.reviewerRaw),
    hasNote: hasText(row.noteRaw),
    copyNoBasis: copyWithoutBasis(row),
    pagesOver: pages !== null && pages > 15,
    dupNo: !!no && !!ledger && ledger.get(no) > 1,
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score, blocked = false) {
  if (blocked) return "blocked";
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const noCount = new Map();
  for (const r of rows) {
    const k = norm(r.noRaw).toUpperCase();
    if (k) noCount.set(k, (noCount.get(k) || 0) + 1);
  }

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
    const c = classifyRow(r, noCount);

    /* 1 — 후보·식별 */
    if (!c.hasNo) { flag("identify", r.i); add("no_missing", "high", r.i, { sample: r.titleRaw || `#${r.i}` }); }
    if (!c.hasTitle) { flag("identify", r.i); add("title_missing", "high", r.i, { sample: r.noRaw || `#${r.i}` }); }
    if (!c.hasHolder) { flag("identify", r.i); add("holder_missing", "high", r.i, { sample: r.titleRaw }); }
    if (!c.hasId) { flag("identify", r.i); add("id_missing", "med", r.i, { sample: r.titleRaw }); }
    if (!c.hasExtent) { flag("identify", r.i); add("extent_missing", "med", r.i, { sample: r.titleRaw }); }
    if (!c.hasDate) { flag("identify", r.i); add("date_missing", "med", r.i, { sample: r.titleRaw }); }
    if (!c.hasProducer) { flag("identify", r.i); add("producer_missing", "low", r.i, { sample: r.titleRaw }); }
    if (c.dupNo) { flag("identify", r.i); add("dup_no", "high", r.i, { sample: r.noRaw }); }

    /* 2 — 진정성·출처 */
    if (!c.hasProvenance) { flag("authentic", r.i); add("provenance_missing", "high", r.i, { sample: r.titleRaw }); }
    if (!c.hasAuthent) { flag("authentic", r.i); add("authent_missing", "high", r.i, { sample: r.titleRaw }); }
    if (c.copyNoBasis) { flag("authentic", r.i); add("copy_no_basis", "high", r.i, { sample: r.titleRaw }); }

    /* 3 — 완전성·상태 */
    if (c.integrity === "none" || c.integrity === "unknown") { flag("integrity", r.i); add("integrity_missing", "high", r.i, { sample: r.titleRaw }); }
    else if (c.integrity === "partial" && !c.hasNote) {
      flag("integrity", r.i);
      add("partial_no_scope", "med", r.i, { sample: r.titleRaw });
    }
    if (c.condition === "none" || c.condition === "unknown") { flag("integrity", r.i); add("condition_missing", "med", r.i, { sample: r.titleRaw }); }
    else if (c.condition === "lost") { flag("integrity", r.i); add("condition_lost", "high", r.i, { sample: r.titleRaw }); }
    else if (c.condition === "bad") add("condition_bad", "low", r.i, { sample: r.titleRaw });

    /* 4 — 세계적 중요성 */
    if (!c.hasSignificance) { flag("meaning", r.i); add("significance_missing", "high", r.i, { sample: r.titleRaw }); }
    if (c.criteria.count === 0) { flag("meaning", r.i); add("criteria_missing", "high", r.i, { sample: r.titleRaw }); }

    /* 5 — 희소성·비교 */
    if (!c.hasRarity) { flag("rarity", r.i); add("rarity_missing", "high", r.i, { sample: r.titleRaw }); }
    if (!c.hasCompare) { flag("rarity", r.i); add("compare_missing", "med", r.i, { sample: r.titleRaw }); }

    /* 6 — 보존·위험·관리 */
    if (!c.hasRisk) { flag("care", r.i); add("risk_missing", "med", r.i, { sample: r.titleRaw }); }
    if (c.mgmt !== "yes") { flag("care", r.i); add("mgmt_missing", "high", r.i, { sample: r.titleRaw }); }

    /* 7 — 접근·활용 */
    if (c.access === "none" || c.access === "unknown") { flag("access", r.i); add("access_missing", "med", r.i, { sample: r.titleRaw }); }
    else if (c.access === "closed") { flag("access", r.i); add("access_closed", "med", r.i, { sample: r.titleRaw }); }
    if (c.digital !== "yes" && c.digital !== "partial") { flag("access", r.i); add("digital_missing", "low", r.i, { sample: r.titleRaw }); }
    if (c.right !== "yes") { flag("access", r.i); add("right_missing", "med", r.i, { sample: r.titleRaw }); }

    /* 8 — 신청·동의·심의 */
    if (c.consent !== "yes") { flag("process", r.i); add("consent_missing", "high", r.i, { sample: r.titleRaw }); }
    if (c.committee !== "yes") { flag("process", r.i); add("committee_missing", "med", r.i, { sample: r.titleRaw }); }
    if (c.form !== "yes") { flag("process", r.i); add("form_missing", "med", r.i, { sample: r.titleRaw }); }
    if (c.pagesOver) { flag("process", r.i); add("pages_over", "low", r.i, { sample: r.titleRaw, pages: c.pages }); }
    if (!c.hasReviewer) { flag("process", r.i); add("reviewer_missing", "low", r.i, { sample: r.titleRaw }); }

    /* 부적격 — 점수와 별개로 게이트를 닫는다. */
    if (c.exclusion === "hit") add("exclusion_hit", "high", r.i, { sample: r.titleRaw });
    else if (c.exclusion === "unknown") add("exclusion_unclear", "low", r.i, { sample: r.titleRaw });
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
    const c = classifyRow(r, noCount);
    let lost = 0;
    if (!c.hasNo) lost += 8;
    if (!c.hasTitle) lost += 9;
    if (!c.hasHolder) lost += 8;
    if (!c.hasId) lost += 4;
    if (!c.hasExtent) lost += 3;
    if (!c.hasDate) lost += 3;
    if (!c.hasProducer) lost += 2;
    if (c.dupNo) lost += 6;
    if (!c.hasProvenance) lost += 8;
    if (!c.hasAuthent) lost += 8;
    if (c.copyNoBasis) lost += 6;
    if (c.integrity === "none" || c.integrity === "unknown") lost += 7;
    else if (c.integrity === "partial" && !c.hasNote) lost += 3;
    if (c.condition === "none" || c.condition === "unknown") lost += 4;
    else if (c.condition === "lost") lost += 8;
    else if (c.condition === "bad") lost += 2;
    if (!c.hasSignificance) lost += 9;
    if (c.criteria.count === 0) lost += 7;
    if (!c.hasRarity) lost += 6;
    if (!c.hasCompare) lost += 4;
    if (!c.hasRisk) lost += 3;
    if (c.mgmt !== "yes") lost += 8;
    if (c.access === "none" || c.access === "unknown") lost += 4;
    else if (c.access === "closed") lost += 4;
    if (c.digital !== "yes" && c.digital !== "partial") lost += 2;
    if (c.right !== "yes") lost += 4;
    if (c.consent !== "yes") lost += 5;
    if (c.committee !== "yes") lost += 3;
    if (c.form !== "yes") lost += 3;
    if (c.pagesOver) lost += 1;
    if (!c.hasReviewer) lost += 2;
    if (c.exclusion === "hit") lost += 10;
    rowScore.push({
      i: r.i,
      title: r.titleRaw || r.noRaw || `#${r.i}`,
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      criteria: c.criteria.count,
      integrity: c.integrity,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const stats = {
    rows: rows.length,
    candidates: noCount.size || rows.length,
    excluded: rows.filter((r) => parseExclusion(r.excludeRaw) === "hit").length,
    partial: rows.filter((r) => parseIntegrity(r.integrityRaw) === "partial").length,
    noMgmt: rows.filter((r) => parseFlag(r.mgmtRaw) !== "yes").length,
    noConsent: rows.filter((r) => parseFlag(r.consentRaw) !== "yes").length,
    noCompare: rows.filter((r) => !hasText(r.compareRaw)).length,
    closed: rows.filter((r) => parseAccess(r.accessRaw) === "closed").length,
    pagesOver: rows.filter((r) => { const p = parseNumber(r.pagesRaw); return p !== null && p > 15; }).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score, stats.excluded > 0), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row, ledger = null) {
  const c = classifyRow(row, ledger);
  if (c.exclusion === "hit") return "exclusion";
  if (!c.hasNo || !c.hasTitle || !c.hasHolder) return "identity";
  if (!c.hasProvenance || !c.hasAuthent || c.copyNoBasis) return "authentic";
  if (c.integrity === "none" || c.integrity === "unknown") return "integrity";
  if (c.condition === "lost") return "condition";
  if (!c.hasSignificance || c.criteria.count === 0) return "meaning";
  if (!c.hasRarity) return "rarity";
  if (!c.hasCompare) return "compare";
  if (c.mgmt !== "yes") return "plan";
  if (!c.hasRisk) return "risk";
  if (c.access === "none" || c.access === "unknown") return "access";
  if (c.right !== "yes") return "rights";
  if (c.consent !== "yes") return "consent";
  if (c.committee !== "yes") return "committee";
  if (c.form !== "yes") return "form";
  if (c.condition === "none" || c.condition === "unknown" || c.condition === "bad") return "condition";
  if (c.pagesOver) return "length";
  if (!c.hasReviewer) return "review";
  return "clear";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Nomination no", "Candidate", "Holder", "Reference", "Extent", "Date", "Creator", "Media", "Provenance", "Authenticity", "Integrity", "Significance", "Criteria", "Rarity", "Comparison", "Condition", "Risk", "Management plan", "Access", "Digitisation", "Rights", "Holder consent", "National committee", "Form version", "Pages", "Reviewer", "Exclusion", "Note", "Verdict", "Row score"]
    : ["행", "후보번호", "후보명", "소장기관", "식별번호", "수량·범위", "연대", "생산자", "매체", "출처·보관이력", "진정성근거", "완전성", "세계적중요성", "충족기준", "희소성", "비교·대조", "보존상태", "위험요인", "관리계획", "접근·활용", "디지털화", "권리확인", "소장기관동의", "국가위원회심의", "신청서판본", "신청서쪽수", "검토자", "부적격사유", "비고", "판정", "행 점수"];
  const vmap = en
    ? { exclusion: "excluded ground", identity: "identity missing", authentic: "authenticity or provenance", integrity: "integrity missing", condition: "condition", meaning: "significance or criteria", rarity: "rarity missing", compare: "no comparison", plan: "no management plan", risk: "risk missing", access: "access missing", rights: "rights unchecked", consent: "no consent", committee: "not reviewed", form: "form not final", length: "over 15 pages", review: "unreviewed", clear: "clear" }
    : { exclusion: "부적격 사유", identity: "후보·식별 없음", authentic: "진정성·출처 없음", integrity: "완전성 없음", condition: "보존상태", meaning: "중요성·기준 없음", rarity: "희소성 없음", compare: "비교 없음", plan: "관리계획 없음", risk: "위험요인 없음", access: "접근 없음", rights: "권리 미확인", consent: "동의 미확보", committee: "심의 미완", form: "판본 미확정", length: "15쪽 초과", review: "검토 없음", clear: "정상" };
  const counts = new Map();
  for (const row of r.rows) {
    const k = norm(row.noRaw).toUpperCase();
    if (k) counts.set(k, (counts.get(k) || 0) + 1);
  }
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.noRaw, row.titleRaw, row.holderRaw, row.idRaw, row.extentRaw, row.dateRaw,
      row.producerRaw, row.mediaRaw, row.provenanceRaw, row.authentRaw, row.integrityRaw,
      row.significanceRaw, row.criteriaRaw, row.rarityRaw, row.compareRaw, row.conditionRaw,
      row.riskRaw, row.mgmtRaw, row.accessRaw, row.digitalRaw, row.rightRaw, row.consentRaw,
      row.committeeRaw, row.formRaw, row.pagesRaw, row.reviewerRaw, row.excludeRaw, row.noteRaw,
      vmap[rowVerdict(row, counts)] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
