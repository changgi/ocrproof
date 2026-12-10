/*!
 * shelfmark.js — 서고·서가 배치·이동(가배치·반출입) 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「공공기록물 관리에 관한 법률 시행령」 제38조(기록관 및 특수기록관의 서고 관리)는
 *    기록관·특수기록관의 장이 보존 중인 비전자기록물을 보존기간·기록물 형태·처리과 등으로
 *    구분하여 서고에 배치하도록 하고, 필요하면 서고를 2개 이상 두거나 공동으로 운영할 수
 *    있게 한다. 배치가 원칙대로 되어 있는지는 결국 "어느 기록물이 어느 서고 어느 서가에
 *    있는가"를 대장으로 말할 수 있는가로 드러난다.
 *  · 국가기록원 「기록관 주요업무 처리절차」의 서고 관리 항목은 서가배치, 반출·입 통제,
 *    정수점검을 함께 둔다. 반출입은 기록물관리전문요원의 감독 아래 반출입대장을 작성하는
 *    등 기록물 이동을 통제해야 하고, 보존 중인 기록물의 수량과 상태는 정기적으로 점검해야
 *    한다. 「공공기관 기록물관리 지침」도 서고 배치와 이동의 기록을 남기도록 한다.
 *  · 시행령 별표 6(시설·장비 및 보존환경 기준)은 서고의 하중과 온·습도 기준을 두므로,
 *    서고를 바꾸거나 서가를 늘릴 때는 그 기준을 함께 보아야 한다.
 *  · 이 도구는 대장에 적힌 글자와 수치만 센다. 기록물을 실제로 세거나 옮기지 않으며,
 *    기관이 정한 배치 원칙과 서가기호 규칙이 있으면 그 값이 우선이다. 낮은 점수는
 *    "이 기록물이 지금 어디 있는지 다시 보라"는 뜻이지, 담당자의 평가가 아니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";

export const AXES = [
  { key: "register", ko: "기록물·식별", en: "Record & identity", max: 12 },
  { key: "place", ko: "서가·위치", en: "Stack & location", max: 12 },
  { key: "basis", ko: "사유·승인", en: "Reason & approval", max: 12 },
  { key: "timing", ko: "일시·작업자", en: "Date & worker", max: 10 },
  { key: "count", ko: "수량·대조", en: "Quantity & reconciliation", max: 14 },
  { key: "condition", ko: "상태·손상", en: "Condition & damage", max: 12 },
  { key: "ledger", ko: "대장·위치 갱신", en: "Ledger & location update", max: 14 },
  { key: "confirm", ko: "확인·보고", en: "Verification & report", max: 14 },
];

const COLS = {
  no: ["이동번호", "번호", "관리번호", "대장번호", "move no", "movement no", "no", "id"],
  date: ["이동일", "이동일자", "실시일", "일자", "move date", "date", "moved"],
  kind: ["이동유형", "유형", "구분", "이동구분", "kind", "type", "movement type"],
  title: ["기록물명", "철명", "건명", "기록물", "제목", "title", "record", "series"],
  id: ["식별번호", "등록번호", "기록물번호", "철번호", "record id", "identifier", "reg no"],
  qty: ["수량", "권수", "건수", "개수", "quantity", "qty", "count"],
  retention: ["보존기간", "보존기간구분", "retention", "retention period"],
  media: ["매체", "형태", "기록물형태", "media", "format"],
  unit: ["처리과", "부서", "소관과", "생산부서", "unit", "department", "office"],
  from: ["출발위치", "이전위치", "출발", "from", "from location", "old location"],
  to: ["도착위치", "이동위치", "위치", "장소", "도착", "to", "to location", "new location"],
  callno: ["서가기호", "청구기호", "가호", "서가번호", "call no", "shelf mark", "shelfmark", "location code"],
  reason: ["사유", "이동사유", "목적", "reason", "purpose"],
  approver: ["승인자", "승인", "결재자", "approver", "approved by"],
  supervisor: ["감독", "감독자", "전문요원", "supervisor", "supervised by"],
  worker: ["작업자", "이동자", "수행자", "worker", "carried out by", "moved by"],
  before: ["이동전상태", "전상태", "이전상태", "condition before", "before"],
  after: ["이동후상태", "후상태", "상태", "condition after", "after"],
  log: ["반출입대장", "반출입", "이동대장", "대장기재", "movement log", "log", "logged"],
  update: ["위치갱신", "갱신", "검색도구갱신", "update", "location updated", "updated"],
  check: ["수량대조", "대조", "검수", "확인수량", "reconciliation", "count check", "checked"],
  verifier: ["확인자", "인수자", "인계자", "서명", "verifier", "witness", "signed by"],
  report: ["보고", "결과보고", "보고여부", "report", "reported"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}%]/g, "");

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
      dateRaw: pick("date"),
      kindRaw: pick("kind"),
      titleRaw: pick("title"),
      idRaw: pick("id"),
      qtyRaw: pick("qty"),
      retentionRaw: pick("retention"),
      mediaRaw: pick("media"),
      unitRaw: pick("unit"),
      fromRaw: pick("from"),
      toRaw: pick("to"),
      callnoRaw: pick("callno"),
      reasonRaw: pick("reason"),
      approverRaw: pick("approver"),
      supervisorRaw: pick("supervisor"),
      workerRaw: pick("worker"),
      beforeRaw: pick("before"),
      afterRaw: pick("after"),
      logRaw: pick("log"),
      updateRaw: pick("update"),
      checkRaw: pick("check"),
      verifierRaw: pick("verifier"),
      reportRaw: pick("report"),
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

/* 이동유형 — 배치(신규)·가배치(서고 안 이동)·반출·반입·이관. */
export function parseKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "" };
  if (/(가배치|재배치|서고\s*내|열재배열|reshuffl|re-?shelv|internal move)/i.test(s)) return { kind: "internal", text: s };
  if (/(이관|transfer|handover)/i.test(s)) return { kind: "transfer", text: s };
  if (/(반출|대출|열람|전시|loan|out|check.?out)/i.test(s)) return { kind: "out", text: s };
  if (/(반입|복귀|반환|return|check.?in|back)/i.test(s)) return { kind: "in", text: s };
  if (/(배치|정리|shelv|place|put away)/i.test(s)) return { kind: "place", text: s };
  return { kind: "unknown", text: s };
}

/* 위치 — 서고·서가(단) 표기. 토막 수와 서고·서가 낱말을 본다. */
export function parsePlace(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "", parts: 0 };
  const parts = s.split(/\s*[-–—>·/]\s*|\s+/).filter(Boolean);
  const hasStack = /(서고|수장고|열람실|전시실|작업실|stack|vault|reading room|exhibition|lab)/i.test(s);
  const hasShelf = /(서가|단|선반|열람대|전시대|shelf|bay|range|rack|desk)/i.test(s) || (hasStack && parts.length >= 2);
  if (hasStack && hasShelf) return { kind: "full", text: s, parts: parts.length };
  return { kind: "partial", text: s, parts: parts.length };
}

/* 서가기호 — 서고-서가-단 또는 영숫자 조합. */
export function parseCallno(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "" };
  if (/^[A-Za-z0-9가-힣]{1,4}([-._][A-Za-z0-9가-힣]{1,6}){1,4}$/.test(s)) return { kind: "ok", text: s };
  return { kind: "odd", text: s };
}

/* 상태 — 양호 / 손상(파손·오염·찢김·탈락). */
export function parseCondition(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  if (/(손상|파손|찢|오염|곰팡|탈락|변색|깨|파열|damaged|torn|stain|mould|mold|broken|bad)/i.test(s)) return "bad";
  if (/(양호|정상|이상\s*없|온전|good|ok|intact|fine|normal)/i.test(s)) return "good";
  return "unknown";
}

/* 수량 대조 — 일치 / 불일치 / 미확인. */
export function parseCheck(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  if (/(불일치|차이|부족|과다|모자|남|mismatch|short|over|diff)/i.test(s)) return "mismatch";
  if (/(일치|같음|확인|맞|match|agree|ok|verified)/i.test(s)) return "ok";
  return "unknown";
}

/* 예/아니오 — 반출입대장, 위치 갱신, 보고. */
export function parseFlag(raw) {
  const s = norm(raw);
  if (!s || /^[—\-–]$/.test(s)) return "none";
  if (/(미기재|미갱신|미보고|미완료|아니|안\s*함|없|no|not|false|pending|todo)/i.test(s)) return "no";
  if (/(기재|갱신|반영|보고|제출|완료|예|했|됨|yes|true|done|updated|logged|reported)/i.test(s)) return "yes";
  return "unknown";
}

export function parseCount(raw) {
  const s = norm(raw);
  if (!s) return null;
  if (ABSENT.test(low(s))) return 0;
  const m = s.match(/\d+/);
  if (!m) return null;
  return Number(m[0]);
}

export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "" };
  let m = s.match(/(\d{4})[-./년]\s*(\d{1,2})[-./월]\s*(\d{1,2})/);
  if (m) {
    const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) return { kind: "date", text: s, y, m: mo, d };
  }
  m = s.match(/(\d{4})[-./년]\s*(\d{1,2})/);
  if (m) {
    const y = Number(m[1]), mo = Number(m[2]);
    if (mo >= 1 && mo <= 12) return { kind: "month", text: s, y, m: mo, d: null };
  }
  return { kind: "unknown", text: s };
}

export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

const RULE_Y = 2026;
const RULE_M = 12;
const RULE_D = 10;

export function daysSince(d) {
  if (!d || !d.y || !d.m) return null;
  const a = Date.UTC(RULE_Y, RULE_M - 1, RULE_D);
  const b = Date.UTC(d.y, d.m - 1, d.d || 1);
  return Math.round((a - b) / 86400000);
}

export function beforeRule(d) {
  if (!d || !d.y) return false;
  if (d.y < RULE_Y) return true;
  if (d.y > RULE_Y) return false;
  if (!d.m) return false;
  if (d.m < RULE_M) return true;
  if (d.m > RULE_M) return false;
  if (!d.d) return false;
  return d.d < RULE_D;
}

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row, ledger = null) {
  const kind = parseKind(row.kindRaw);
  const date = parseDate(row.dateRaw);
  const from = parsePlace(row.fromRaw);
  const to = parsePlace(row.toRaw);
  const callno = parseCallno(row.callnoRaw);
  const before = parseCondition(row.beforeRaw);
  const after = parseCondition(row.afterRaw);
  const check = parseCheck(row.checkRaw);
  const log = parseFlag(row.logRaw);
  const update = parseFlag(row.updateRaw);
  const report = parseFlag(row.reportRaw);
  const qty = parseCount(row.qtyRaw);
  const no = norm(row.noRaw).toUpperCase();
  const days = daysSince(date);
  const outbound = kind.kind === "out" || kind.kind === "transfer";
  return {
    kind, date, from, to, callno, before, after, check, log, update, report, qty,
    hasNo: hasText(row.noRaw),
    hasTitle: hasText(row.titleRaw),
    hasId: hasText(row.idRaw),
    hasUnit: hasText(row.unitRaw),
    hasReason: hasText(row.reasonRaw),
    hasApprover: hasText(row.approverRaw),
    hasSupervisor: hasText(row.supervisorRaw),
    hasWorker: hasText(row.workerRaw),
    hasVerifier: hasText(row.verifierRaw),
    hasNote: hasText(row.noteRaw),
    dupNo: !!no && !!ledger && ledger.get(no) > 1,
    future: days !== null && days < 0,
    days,
    outbound,
    openLoan: false,
  };
}

/* 반출 뒤 반입이 없는 기록물 — 식별번호 기준으로 짝을 맞춘다. */
function loanState(rows) {
  const returns = new Set();
  for (const r of rows) {
    const k = parseKind(r.kindRaw);
    if (k.kind === "in" && hasText(r.idRaw)) returns.add(norm(r.idRaw).toUpperCase());
  }
  const open = new Set();
  for (const r of rows) {
    const k = parseKind(r.kindRaw);
    if (k.kind !== "out") continue;
    const key = hasText(r.idRaw) ? norm(r.idRaw).toUpperCase() : norm(r.titleRaw).toUpperCase();
    if (key && !returns.has(key)) open.add(r.i);
  }
  return open;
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

export function bandOf(score) {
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
  const openLoans = loanState(rows);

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
    c.openLoan = openLoans.has(r.i);

    /* 1 — 기록물·식별 */
    if (!c.hasNo) { flag("register", r.i); add("no_missing", "high", r.i, { sample: r.titleRaw || `#${r.i}` }); }
    if (!c.hasTitle) { flag("register", r.i); add("title_missing", "med", r.i, { sample: r.noRaw || `#${r.i}` }); }
    if (!c.hasId) { flag("register", r.i); add("id_missing", "high", r.i, { sample: r.titleRaw }); }
    if (c.qty === null) { flag("register", r.i); add("qty_missing", "med", r.i, { sample: r.titleRaw }); }
    else if (c.qty === 0) { flag("register", r.i); add("qty_zero", "high", r.i, { sample: r.titleRaw }); }
    if (c.dupNo) { flag("register", r.i); add("dup_no", "high", r.i, { sample: r.noRaw }); }

    /* 2 — 서가·위치 */
    if (c.to.kind === "none") { flag("place", r.i); add("to_missing", "high", r.i, { sample: r.titleRaw }); }
    else if (c.to.kind === "partial") add("to_odd", "low", r.i, { sample: c.to.text });
    if (c.from.kind === "none") {
      if (c.kind.kind !== "place") { flag("place", r.i); add("from_missing", "med", r.i, { sample: r.titleRaw }); }
    } else if (c.from.kind === "partial") add("from_odd", "low", r.i, { sample: c.from.text });
    if (c.callno.kind === "none") { flag("place", r.i); add("callno_missing", "med", r.i, { sample: r.titleRaw }); }
    else if (c.callno.kind === "odd") add("callno_odd", "low", r.i, { sample: c.callno.text });

    /* 3 — 사유·승인 */
    if (!c.hasReason) { flag("basis", r.i); add("reason_missing", "high", r.i, { sample: r.titleRaw }); }
    if (!c.hasApprover) { flag("basis", r.i); add("approver_missing", "med", r.i, { sample: r.titleRaw }); }
    if (c.outbound && !c.hasSupervisor) { flag("basis", r.i); add("supervisor_missing", "high", r.i, { sample: r.kindRaw }); }

    /* 4 — 일시·작업자 */
    if (c.date.kind === "none") { flag("timing", r.i); add("date_missing", "high", r.i, { sample: r.titleRaw }); }
    else if (c.future) add("date_odd", "low", r.i, { sample: r.dateRaw });
    else if (c.date.kind === "unknown") add("date_odd", "low", r.i, { sample: r.dateRaw });
    if (!c.hasWorker) { flag("timing", r.i); add("worker_missing", "med", r.i, { sample: r.titleRaw }); }

    /* 5 — 수량·대조 */
    if (c.check === "none" || c.check === "unknown") { flag("count", r.i); add("check_missing", "med", r.i, { sample: r.titleRaw }); }
    else if (c.check === "mismatch") { flag("count", r.i); add("check_mismatch", "high", r.i, { sample: r.titleRaw }); }

    /* 6 — 상태·손상 */
    if (c.before === "none" || c.before === "unknown") { flag("condition", r.i); add("before_missing", "med", r.i, { sample: r.titleRaw }); }
    if (c.after === "none" || c.after === "unknown") { flag("condition", r.i); add("after_missing", "med", r.i, { sample: r.titleRaw }); }
    if (c.after === "bad") {
      flag("condition", r.i);
      if (!c.hasNote) add("damage_no_action", "high", r.i, { sample: r.titleRaw });
      else add("damage_noted", "low", r.i, { sample: r.noteRaw });
    }

    /* 7 — 대장·위치 갱신 */
    if (c.log !== "yes") { flag("ledger", r.i); add("log_missing", "high", r.i, { sample: r.titleRaw }); }
    if (c.update !== "yes") { flag("ledger", r.i); add("update_missing", "high", r.i, { sample: r.titleRaw }); }

    /* 8 — 확인·보고 */
    if (!c.hasVerifier) { flag("confirm", r.i); add("verifier_missing", "med", r.i, { sample: r.titleRaw }); }
    if (c.report !== "yes") { flag("confirm", r.i); add("report_missing", "med", r.i, { sample: r.titleRaw }); }

    /* 반출 뒤 반입 없음 — 위치를 말할 수 없는 기록물 */
    if (c.openLoan) {
      const long = c.days !== null && c.days > 30;
      add("loan_open", long ? "high" : "med", r.i, { sample: r.titleRaw, days: c.days || 0 });
      flag("ledger", r.i);
    }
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
    c.openLoan = openLoans.has(r.i);
    let lost = 0;
    if (!c.hasNo) lost += 8;
    if (!c.hasTitle) lost += 4;
    if (!c.hasId) lost += 7;
    if (c.qty === null) lost += 4;
    else if (c.qty === 0) lost += 5;
    if (c.dupNo) lost += 6;
    if (c.to.kind === "none") lost += 8;
    else if (c.to.kind === "partial") lost += 2;
    if (c.from.kind === "none" && c.kind.kind !== "place") lost += 4;
    else if (c.from.kind === "partial") lost += 2;
    if (c.callno.kind === "none") lost += 5;
    else if (c.callno.kind === "odd") lost += 2;
    if (!c.hasReason) lost += 6;
    if (!c.hasApprover) lost += 4;
    if (c.outbound && !c.hasSupervisor) lost += 5;
    if (c.date.kind === "none") lost += 7;
    else if (c.future || c.date.kind === "unknown") lost += 2;
    if (!c.hasWorker) lost += 3;
    if (c.check === "none" || c.check === "unknown") lost += 5;
    else if (c.check === "mismatch") lost += 8;
    if (c.before === "none" || c.before === "unknown") lost += 4;
    if (c.after === "none" || c.after === "unknown") lost += 4;
    else if (c.after === "bad") lost += c.hasNote ? 2 : 6;
    if (c.log !== "yes") lost += 7;
    if (c.update !== "yes") lost += 7;
    if (!c.hasVerifier) lost += 4;
    if (c.report !== "yes") lost += 4;
    if (c.openLoan) lost += c.days !== null && c.days > 30 ? 6 : 3;
    rowScore.push({
      i: r.i,
      title: r.titleRaw || r.noRaw || `#${r.i}`,
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      kind: c.kind.kind,
      place: c.to.kind,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const stats = {
    rows: rows.length,
    moved: rows.filter((r) => ["internal", "place"].includes(parseKind(r.kindRaw).kind)).length,
    outbound: rows.filter((r) => ["out", "transfer"].includes(parseKind(r.kindRaw).kind)).length,
    openLoans: openLoans.size,
    mismatch: rows.filter((r) => parseCheck(r.checkRaw) === "mismatch").length,
    damaged: rows.filter((r) => parseCondition(r.afterRaw) === "bad").length,
    notUpdated: rows.filter((r) => parseFlag(r.updateRaw) !== "yes").length,
    notLogged: rows.filter((r) => parseFlag(r.logRaw) !== "yes").length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    records: noCount.size,
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row, ledger = null) {
  const c = classifyRow(row, ledger);
  if (!c.hasNo || !c.hasId) return "identity";
  if (c.to.kind === "none") return "place";
  if (c.check === "mismatch") return "count";
  if (c.check === "none" || c.check === "unknown") return "unchecked";
  if (c.log !== "yes") return "ledger";
  if (c.update !== "yes") return "update";
  if (c.after === "bad") return "damage";
  if (c.before === "none" || c.after === "none" || c.before === "unknown" || c.after === "unknown") return "condition";
  if (!c.hasReason || !c.hasApprover) return "basis";
  if (c.outbound && !c.hasSupervisor) return "basis";
  if (c.date.kind === "none" || c.future) return "timing";
  if (!c.hasWorker) return "timing";
  if (!c.hasVerifier) return "confirm";
  if (c.report !== "yes") return "report";
  return "clear";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Move no", "Date", "Kind", "Record", "Record id", "Qty", "Retention", "Media", "Unit", "From", "To", "Shelf mark", "Reason", "Approver", "Supervisor", "Worker", "Condition before", "Condition after", "Movement log", "Location updated", "Count check", "Verifier", "Report", "Note", "Verdict", "Row score"]
    : ["행", "이동번호", "이동일", "이동유형", "기록물명", "식별번호", "수량", "보존기간", "매체", "처리과", "출발위치", "도착위치", "서가기호", "사유", "승인자", "감독", "작업자", "이동전상태", "이동후상태", "반출입대장", "위치갱신", "수량대조", "확인자", "보고", "비고", "판정", "행 점수"];
  const vmap = en
    ? { identity: "no identity", place: "no location", count: "count mismatch", unchecked: "not reconciled", ledger: "not logged", update: "location not updated", damage: "damage", condition: "condition missing", basis: "no reason or approval", timing: "date or worker", confirm: "unverified", report: "no report", clear: "clear" }
    : { identity: "식별번호 없음", place: "위치 없음", count: "수량 불일치", unchecked: "대조 없음", ledger: "반출입대장 미기재", update: "위치 갱신 없음", damage: "손상", condition: "상태 미기재", basis: "사유·승인 없음", timing: "일시·작업자", confirm: "확인 없음", report: "보고 없음", clear: "정상" };
  const counts = new Map();
  for (const row of r.rows) {
    const k = norm(row.noRaw).toUpperCase();
    if (k) counts.set(k, (counts.get(k) || 0) + 1);
  }
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.noRaw, row.dateRaw, row.kindRaw, row.titleRaw, row.idRaw, row.qtyRaw,
      row.retentionRaw, row.mediaRaw, row.unitRaw, row.fromRaw, row.toRaw, row.callnoRaw,
      row.reasonRaw, row.approverRaw, row.supervisorRaw, row.workerRaw, row.beforeRaw,
      row.afterRaw, row.logRaw, row.updateRaw, row.checkRaw, row.verifierRaw, row.reportRaw,
      row.noteRaw, vmap[rowVerdict(row, counts)] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
