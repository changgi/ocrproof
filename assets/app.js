/*!
 * app.js — Ocrproof 화면. 셈은 ocrproof.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, classifyRow, rowVerdict } from "./ocrproof.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const pl = (n, one, many) => `${NF.format(n)} ${n === 1 ? one : many}`;
const rw = (n) => pl(n, "row", "rows");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};

const T = {
  ko: {
    ready: (s) => `작업 ${NF.format(s.stats.rows)}건 · 기준 초과 ${NF.format(s.stats.over)} · 후보정 미완 ${NF.format(s.stats.proofOpen)} · 재작업 미완 ${NF.format(s.stats.reworkOpen)} · 기준 ${s.ruleDate}`,
    empty: "OCR 검수 대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 작업번호(또는 문서명) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 납품 뒤에도 원본과 대조해 다시 검수하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      no_missing: { title: (d) => `작업번호가 없는 행 ${NF.format(d.n)}건`, text: () => `작업번호가 없으면 재인식·재검수 이력에서 이 결과물을 가리킬 수 없습니다.` },
      title_missing: { title: (d) => `문서명이 없는 행 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” 등 ` : `“${d.sample}” `) : ""}무엇을 읽어낸 결과인지 적혀 있지 않습니다.` },
      id_missing: { title: (d) => `식별번호가 없는 행 ${NF.format(d.n)}건`, text: () => `식별번호가 없으면 같은 이름의 다른 판본과 구별할 수 없습니다.` },
      range_missing: { title: (d) => `페이지 범위가 없는 행 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” 등 ` : `“${d.sample}” `) : ""}어디부터 어디까지인지 없으면 표본률도 납품 범위도 확인할 수 없습니다.` },
      lang_missing: { title: (d) => `언어가 없는 행 ${NF.format(d.n)}건`, text: () => `어떤 언어로 인식했는지 없으면 결과를 재현하거나 검수할 수 없습니다.` },
      script_missing: { title: (d) => `문자체계가 없는 행 ${NF.format(d.n)}건`, text: () => `한글·한자·영문·세로쓰기 가운데 무엇인지 적어야 기준과 엔진을 맞출 수 있습니다.` },
      engine_missing: { title: (d) => `인식엔진이 없는 행 ${NF.format(d.n)}건`, text: () => `어떤 엔진으로 읽었는지 없으면 같은 결과를 다시 만들 수 없습니다.` },
      version_missing: { title: (d) => `모델버전이 없는 행 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” 등 ` : `“${d.sample}” `) : ""}엔진 이름만 있고 버전이 없습니다. 재현과 비교에는 버전이 필요합니다.` },
      sample_missing: { title: (d) => `표본 검수가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 원본과 대조한 표본이 없습니다. 표본 없는 결과는 오류율도 신뢰도도 말할 수 없습니다.` },
      chars_missing: { title: (d) => `표본 문자수가 없는 행 ${NF.format(d.n)}건`, text: () => `표본 문자수가 없으면 오류율을 낼 수 없습니다. 오류수와 함께 적으세요.` },
      cer_missing: { title: (d) => `문자오류율을 낼 수 없는 행 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” 등 ` : `“${d.sample}” `) : ""}문자오류율 열도, 표본문자수·오류수도 없습니다.` },
      cer_over: { title: (d) => `문자오류율이 기준을 넘은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.pct != null ? d.pct.toFixed(1) : "?"}%로 기준 ${d.limit}%를 넘습니다. 표본을 늘려 어느 쪽·어느 줄에서 틀렸는지 확인하고, 재인식이나 후보정을 결정하세요.` },
      sample_rate_low: { title: (d) => `표본률이 5%에 못 미치는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 전체 쪽수의 ${d.pct != null ? d.pct.toFixed(1) : "?"}%만 보았습니다. 표본을 늘리면 오류율을 더 믿을 수 있습니다.` },
      order_missing: { title: (d) => `줄 순서가 없는 행 ${NF.format(d.n)}건`, text: () => `읽는 순서를 확인했는지 없습니다. 줄이 뒤섞이면 검색도 인용도 되지 않습니다.` },
      order_bad: { title: (d) => `줄 순서가 뒤섞인 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 문단 순서가 어긋났습니다. 레이아웃 분석을 다시 돌리고 쪽별로 확인하세요.` },
      table_missing: { title: (d) => `표 구조를 확인하지 않은 행 ${NF.format(d.n)}건`, text: () => `표가 있는지, 있다면 살아 있는지 적지 않았습니다. 표가 없으면 해당없음으로 적으세요.` },
      table_broken: { title: (d) => `표가 깨진 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 표의 행·열이 무너졌습니다. 숫자를 표로 다시 세우지 않으면 인용할 수 없습니다.` },
      notes_missing: { title: (d) => `각주를 확인하지 않은 행 ${NF.format(d.n)}건`, text: () => `각주·주석이 있는지, 살아 있는지 적지 않았습니다.` },
      notes_dropped: { title: (d) => `각주가 누락된 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 각주가 본문에서 떨어졌습니다. 주석 번호와 본문을 다시 연결하세요.` },
      conf_missing: { title: (d) => `평균신뢰도가 없는 행 ${NF.format(d.n)}건`, text: () => `신뢰도를 적지 않으면 어느 쪽을 먼저 교정할지 정할 수 없습니다.` },
      conf_low: { title: (d) => `신뢰도가 낮은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 평균신뢰도 ${d.conf != null ? d.conf : "?"}%입니다. 낮은 쪽을 골라 원본과 대조하세요.` },
      proof_missing: { title: (d) => `후보정이 끝나지 않은 행 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” 등 ` : `“${d.sample}” `) : ""}교정을 마치지 않았습니다. 그대로 공개하면 오류가 그대로 남습니다.` },
      reviewer_missing: { title: (d) => `검수자가 없는 행 ${NF.format(d.n)}건`, text: () => `누가 원본과 대조했는지 없습니다. 검수 이력을 남기세요.` },
      rework_open: { title: (d) => `재작업이 끝나지 않은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 재인식·재검수가 미완입니다. 끝났는지, 불필요한지 정하세요.` },
      output_missing: { title: (d) => `출력형식이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 어떤 형식으로 넘겼는지 없습니다. PDF/A·ALTO처럼 원본 연결이 남는 형식이 필요합니다.` },
      output_weak: { title: (d) => `보존 형식이 아닌 출력 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — TXT 같은 텍스트만으로는 어느 쪽 어느 줄인지 남지 않습니다. PDF/A·ALTO로 다시 내보내세요.` },
      link_missing: { title: (d) => `원본 이미지 연결이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 텍스트에서 원본 이미지로 갈 수 없습니다. 쪽·좌표 연결을 남기세요.` },
      pii_missing: { title: (d) => `개인정보를 확인하지 않은 행 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” 등 ` : `“${d.sample}” `) : ""}공개 전에 개인정보 포함 여부를 확인해야 합니다.` },
      delivery_missing: { title: (d) => `납품이 확인되지 않은 행 ${NF.format(d.n)}건`, text: () => `납품 여부가 남아 있지 않습니다. 인계 확인을 남기세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 납품 뒤 원본 대조와 재검수입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      job: "작업번호·문서명·식별번호·페이지 범위를 행마다 채웁니다. 표본률을 계산할 수 있게 범위를 정확히 적으세요.",
      spec: "언어·문자체계와 엔진·모델 버전을 적습니다. 버전이 없으면 같은 결과를 다시 만들 수 없습니다.",
      accuracy: "표본을 정해 원본과 대조하고 표본문자수·오류수로 오류율을 냅니다. 기준을 넘으면 재인식·후보정을 결정하세요.",
      structure: "줄·문단 순서가 살아 있는지 쪽별로 확인합니다. 뒤섞였으면 레이아웃 분석을 다시 돌립니다.",
      layout: "표의 행·열과 각주 연결을 확인합니다. 표가 없으면 해당없음으로 적습니다.",
      confidence: "신뢰도가 낮은 쪽을 골라 교정하고, 후보정을 마칩니다. 완료 여부를 남기세요.",
      review: "검수자와 재작업 결과를 남깁니다. 미완이면 끝났는지, 불필요한지 정하세요.",
      publish: "PDF/A·ALTO로 내보내고 원본 이미지 연결을 남깁니다. 개인정보 확인과 납품 인계를 적으세요.",
    },
    report: (r) => [
      `OCR 작업 ${NF.format(r.stats.rows)}건을 대상·식별, 언어·엔진, 정확도, 줄·문단, 표·각주, 신뢰도·후보정, 검수·재작업, 보존·공개의 여덟 신호에 견주었습니다(규칙 ${r.ruleDate}).`,
      `문자오류율이 기준을 넘은 작업은 ${NF.format(r.stats.over)}건, 표본이나 오류율을 낼 수 없는 작업은 ${NF.format(r.stats.unmeasured)}건입니다. 평균신뢰도 0.90 미만 ${NF.format(r.stats.lowConf)}건, 후보정 미완 ${NF.format(r.stats.proofOpen)}건, 재작업 미완 ${NF.format(r.stats.reworkOpen)}건, 개인정보 미확인 ${NF.format(r.stats.piiOpen)}건입니다.`,
      `보존 형식이 아니거나 형식이 없는 작업은 ${NF.format(r.stats.weakOutput)}건입니다. 지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이며, 행 점수 평균은 ${d1(r.stats.avgRow)}점, 가장 낮은 행은 ${r.stats.worst ? `${r.stats.worst.i}번 “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점` : "—"}입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}. 산출한 문자오류율의 평균은 ${r.stats.meanCer === null ? "—" : `${r.stats.meanCer.toFixed(2)}%`}입니다.`,
      `이 도구는 대장에 적힌 글자와 수치만 셉니다. 이미지를 읽거나 OCR을 다시 돌리지 않으며, 인식 품질을 보증하지 않습니다. 기준은 국가기록원 디지털화·검수 관행과 CER의 정의를 옮긴 기본값(인쇄 2%·필사 5%)이고, 기관의 계약·과업지시서가 다른 값을 두면 그 값이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedTxt: "텍스트를 저장했습니다.",
    savedJson: "JSON을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "2MB가 넘는 파일입니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “대상·식별”은 작업번호·페이지 범위·식별번호가 빠진 행, “언어·엔진”은 언어·문자체계·엔진·버전이 빠진 행, “정확도”는 표본·오류율이 없거나 기준을 넘은 행, “구조·표”는 줄 순서나 표·각주가 없거나 깨진 행, “검수·공개”는 후보정·검수·재작업·형식·원본 연결·개인정보·납품이 빠진 행입니다.` : "—"),
    band: {
      ready: "공개할 수 있는 텍스트 — 남은 것은 납품 뒤 재검수",
      partial: "빈 자리가 있는 결과 — 오류율과 후보정부터 보세요",
      poor: "아직 공개할 수 없는 결과 — 표본과 형식부터 다시 세우세요",
    },
    verdict: { identity: "대상·식별 없음", spec: "언어·엔진 없음", unmeasured: "측정 없음", over: "기준 초과", structure: "줄순서", table: "표 깨짐", notes: "각주 누락", confidence: "신뢰도 낮음", proof: "후보정 미완", rework: "재작업 미완", output: "형식 미흡", link: "원본 연결 없음", pii: "개인정보 미확인", delivery: "미납품", layout: "구조 미기재", review: "검수 없음", version: "모델버전 없음", clear: "정상" },
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    noDate: "—",
    measured: "측정 없음",
    cerCell: (c) => (c.cer.value === null ? "—" : `${c.cer.value.toFixed(2)}% / ${c.threshold}%`),
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} jobs · ${NF.format(s.stats.over)} over limit · ${NF.format(s.stats.proofOpen)} not proofread · ${NF.format(s.stats.reworkOpen)} rework open · rules ${s.ruleDate}`,
    empty: "Waiting for an OCR inspection ledger.",
    noDoc: "No ledger to judge.",
    badHeader: "No job-number (or document) column in the header. Put column names on the first line.",
    emptyTable: "The ledger has no rows to read.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No finding was raised. What remains is re-inspecting against the original after delivery.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      no_missing: { title: (d) => `${rw(d.n)} without a job number`, text: () => `Without a job number the output cannot be cited in reprocessing or re-inspection history.` },
      title_missing: { title: (d) => `${rw(d.n)} without a document name`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” and others ` : `“${d.sample}” `) : ""}Nothing says what was read.` },
      id_missing: { title: (d) => `${rw(d.n)} without a reference number`, text: () => `Without a reference number it cannot be told apart from another version of the same name.` },
      range_missing: { title: (d) => `${rw(d.n)} without a page range`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” and others ` : `“${d.sample}” `) : ""}Without a range neither the sample rate nor the delivery scope can be checked.` },
      lang_missing: { title: (d) => `${rw(d.n)} without a language`, text: () => `Without the language the result cannot be reproduced or reviewed.` },
      script_missing: { title: (d) => `${rw(d.n)} without a script`, text: () => `Hangeul, Hanja, Latin or vertical writing — record it so the threshold and engine match.` },
      engine_missing: { title: (d) => `${rw(d.n)} without an engine`, text: () => `Without the engine the same result cannot be produced again.` },
      version_missing: { title: (d) => `${rw(d.n)} without a model version`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” and others ` : `“${d.sample}” `) : ""}The engine is named without a version. Reproduction and comparison need the version.` },
      sample_missing: { title: (d) => `${rw(d.n)} with no sample inspected`, text: (d) => `“${d.sample || "—"}” — no sample was checked against the original. Without one, neither the error rate nor confidence can be stated.` },
      chars_missing: { title: (d) => `${rw(d.n)} without sample characters`, text: () => `Without the sample character count no error rate can be computed. Record it with the error count.` },
      cer_missing: { title: (d) => `${rw(d.n)} with no error rate`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” and others ` : `“${d.sample}” `) : ""}Neither the CER column nor the character and error counts is present.` },
      cer_over: { title: (d) => `${rw(d.n)} over the error limit`, text: (d) => `“${d.sample || "—"}” — ${d.pct != null ? d.pct.toFixed(1) : "?"}% against a ${d.limit}% limit. Widen the sample, find which pages and lines are wrong, and decide reprocessing or correction.` },
      sample_rate_low: { title: (d) => `${rw(d.n)} with a sample under 5%`, text: (d) => `“${d.sample || "—"}” — only ${d.pct != null ? d.pct.toFixed(1) : "?"}% of pages were inspected. A wider sample makes the error rate more credible.` },
      order_missing: { title: (d) => `${rw(d.n)} without a line-order check`, text: () => `Whether reading order was checked is missing. Scrambled lines cannot be searched or quoted.` },
      order_bad: { title: (d) => `${rw(d.n)} with lines out of order`, text: (d) => `“${d.sample || "—"}” — paragraph order is broken. Rerun layout analysis and check page by page.` },
      table_missing: { title: (d) => `${rw(d.n)} without a table check`, text: () => `Whether tables exist and survive is not recorded. If there are none, write not applicable.` },
      table_broken: { title: (d) => `${rw(d.n)} with a broken table`, text: (d) => `“${d.sample || "—"}” — rows and columns collapsed. Numbers cannot be quoted until the table is rebuilt.` },
      notes_missing: { title: (d) => `${rw(d.n)} without a footnote check`, text: () => `Whether footnotes exist and survive is not recorded.` },
      notes_dropped: { title: (d) => `${rw(d.n)} with footnotes dropped`, text: (d) => `“${d.sample || "—"}” — footnotes are detached from the text. Reconnect the note numbers.` },
      conf_missing: { title: (d) => `${rw(d.n)} without mean confidence`, text: () => `Without confidence there is no way to choose which pages to correct first.` },
      conf_low: { title: (d) => `${rw(d.n)} with low confidence`, text: (d) => `“${d.sample || "—"}” — mean confidence ${d.conf != null ? d.conf : "?"}%. Pick the low pages and compare them with the original.` },
      proof_missing: { title: (d) => `${rw(d.n)} not proofread`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” and others ` : `“${d.sample}” `) : ""}Correction is unfinished. Publishing now leaves the errors in.` },
      reviewer_missing: { title: (d) => `${rw(d.n)} without a reviewer`, text: () => `Nobody is recorded as having checked it against the original.` },
      rework_open: { title: (d) => `${rw(d.n)} with rework open`, text: (d) => `“${d.sample || "—"}” — reprocessing or re-inspection is unfinished. Settle whether it is done or unnecessary.` },
      output_missing: { title: (d) => `${rw(d.n)} without an output format`, text: (d) => `“${d.sample || "—"}” — the delivered format is missing. A format that keeps the image link, such as PDF/A or ALTO, is needed.` },
      output_weak: { title: (d) => `${NF.format(d.n)} ${d.n === 1 ? "output" : "outputs"} not in a preservation format`, text: (d) => `“${d.sample || "—"}” — text alone leaves no page or line reference. Re-export as PDF/A or ALTO.` },
      link_missing: { title: (d) => `${rw(d.n)} without a link to the image`, text: (d) => `“${d.sample || "—"}” — the text cannot reach the original image. Keep the page and coordinate link.` },
      pii_missing: { title: (d) => `${rw(d.n)} with personal data unchecked`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” and others ` : `“${d.sample}” `) : ""}Personal data must be checked before release.` },
      delivery_missing: { title: (d) => `${rw(d.n)} with delivery unconfirmed`, text: () => `Whether it was delivered is not recorded. Leave a handover confirmation.` },
    },
    fixLost: (v) => `−${d1(v)}`,
    fixEmpty: "No points were lost. What remains is re-inspection against the original after delivery.",
    fixNote: (n) => `${NF.format(n)} findings`,
    next: {
      job: "Fill the job number, document name, reference and page range on every row. Give an exact range so the sample rate can be computed.",
      spec: "Record the language and script, and the engine and model version. Without a version the result cannot be reproduced.",
      accuracy: "Set a sample, compare it with the original, and compute the error rate from the character and error counts. Over the limit, decide reprocessing or correction.",
      structure: "Check that line and paragraph order survives, page by page. If it is scrambled, rerun layout analysis.",
      layout: "Check the table rows and columns and the footnote links. If there is no table, write not applicable.",
      confidence: "Pick the low-confidence pages, correct them, and finish proofreading. Record that it is done.",
      review: "Record the reviewer and the rework result. If open, settle whether it is done or unnecessary.",
      publish: "Export as PDF/A or ALTO, keep the link to the original image, and record the personal-data check and delivery.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} OCR jobs were judged on job and identity, language and engine, accuracy, line and paragraph, tables and notes, confidence and correction, review and rework, and preservation and release (rules ${r.ruleDate}).`,
      `${NF.format(r.stats.over)} are over the error limit and ${NF.format(r.stats.unmeasured)} cannot state a sample or an error rate. ${NF.format(r.stats.lowConf)} are below 0.90 mean confidence, ${NF.format(r.stats.proofOpen)} are not proofread, ${NF.format(r.stats.reworkOpen)} have rework open, and ${NF.format(r.stats.piiOpen)} have personal data unchecked.`,
      `${NF.format(r.stats.weakOutput)} have no preservation format or none recorded. ${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)} and the weakest row is ${r.stats.worst ? `#${r.stats.worst.i} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}` : "—"}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}. The mean computed error rate is ${r.stats.meanCer === null ? "—" : `${r.stats.meanCer.toFixed(2)}%`}.`,
      `This tool counts what the ledger says. It does not read the images or run OCR again, and does not guarantee recognition quality. The thresholds are defaults drawn from National Archives digitisation and inspection practice and the definition of CER (2% print, 5% manuscript); where a contract or work order sets another value, that value prevails. This page is not an audit or a staff appraisal.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedTxt: "Text saved.",
    savedJson: "JSON saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Job” is a row missing number, page range or reference; “Language” a missing language, script, engine or version; “Accuracy” a missing sample or error rate, or one over the limit; “Layout” a missing or broken line order, table or footnote; “Release” a missing proofread, reviewer, rework, format, image link, personal-data check or delivery.` : "—"),
    band: {
      ready: "Text that can be released — what remains is re-inspection after delivery",
      partial: "An output with blanks — start with the error rate and proofreading",
      poor: "Not yet releasable — rebuild the sample and the format first",
    },
    verdict: { identity: "identity missing", spec: "language or engine missing", unmeasured: "not measured", over: "over threshold", structure: "line order", table: "table broken", notes: "footnotes missing", confidence: "low confidence", proof: "not proofread", rework: "rework open", output: "weak output", link: "no image link", pii: "personal data unchecked", delivery: "not delivered", layout: "layout unchecked", review: "unreviewed", version: "no model version", clear: "clear" },
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    noDate: "—",
    measured: "not measured",
    cerCell: (c) => (c.cer.value === null ? "—" : `${c.cer.value.toFixed(2)}% / ${c.threshold}%`),
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-overdue", "#k-work", "#k-path"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-overdue").textContent = t.countCell(r.stats.over);
  $("#k-work").textContent = t.countCell(r.stats.proofOpen);
  $("#k-path").textContent = t.countCell(r.stats.reworkOpen);
}

function flagsOf(row) {
  const c = classifyRow(row);
  return {
    job: !c.hasNo || !c.hasTitle || !c.hasId || !c.hasRange,
    spec: !c.hasLang || !c.hasScript || !c.hasEngine || !c.hasVersion,
    accuracy: !c.measured || c.cer.value === null || c.over,
    layout: c.order !== "ok" || c.table === "bad" || c.table === "none" || c.notes === "bad" || c.notes === "none",
    publish: (c.proof !== "yes" && c.proof !== "na") || !c.hasReviewer || (c.rework !== "yes" && c.rework !== "na") || c.output === "weak" || c.output === "none" || !c.hasLink || (c.pii !== "yes" && c.pii !== "na") || (c.delivery !== "yes" && c.delivery !== "na"),
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = rowVerdict(row);
    const c = classifyRow(row);
    const who = clip(row.titleRaw || row.noRaw || "—", 26);
    const cer = c.cer.value === null ? t.measured : t.cerCell(c);
    const proof = row.proofRaw ? clip(row.proofRaw, 10) : t.noDate;
    const output = row.outputRaw ? clip(row.outputRaw, 14) : t.noDate;
    const cells = [
      [who, ""],
      [cer, c.cer.value === null || c.over ? "bad" : ""],
      [proof, c.proof !== "yes" && c.proof !== "na" ? "bad" : ""],
      [output, c.output === "weak" || c.output === "none" ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    const n = t.next[s.key];
    next.textContent = typeof n === "function" ? n(r) : n;
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("ocrproof-report.txt", t.report(state).join("\n") + "\n", "text/plain;charset=utf-8");
    $("#report-status").textContent = t.savedTxt;
  });
  $("#export-json").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const payload = {
      tool: "ocrproof", version: state.version, ruleDate: state.ruleDate,
      score: state.score, grade: state.grade, band: state.band, axes: state.axes,
      stats: state.stats, findings: state.findings.map((f) => ({ code: f.code, severity: f.severity, rows: f.rows })),
      rows: state.rowScore,
    };
    download("ocrproof-ledger.json", JSON.stringify(payload, null, 2) + "\n", "application/json;charset=utf-8");
    $("#report-status").textContent = t.savedJson;
  });
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "OCR inspection ledger — Ocrproof" : "OCR 검수 대장 — Ocrproof"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("ocrproof-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("ocrproof-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
