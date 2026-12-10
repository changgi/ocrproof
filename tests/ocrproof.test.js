import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, parseNumber, parseScript, thresholdOf, cerOf, confidenceOf,
  parseOrder, parseStructure, parseFlag, parseOutput, hasText, classifyRow, rowVerdict, gradeOf,
  bandOf, toCsv, AXES, CER_DEFAULT, VERSION, RULE_DATE,
} from "../assets/ocrproof.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const HEAD = "작업번호,문서명,식별번호,페이지범위,언어,문자체계,인식엔진,모델버전,표본페이지,표본문자수,오류수,문자오류율,평균신뢰도,줄순서,표구조,각주,후보정,검수자,재작업,출력형식,원본연결,개인정보,납품,비고";
const codes = (r) => r.findings.map((f) => f.code);
const finding = (r, code) => r.findings.find((f) => f.code === code);

const base = {
  no: "JP-101", title: "2026년 기록관리 교육 교재", id: "EDU-2026-01", range: "1-240",
  lang: "한국어", script: "한글", engine: "A-OCR", version: "3.2.1", sample: "24",
  chars: "12,000", errors: "96", cer: "", conf: "0.97", order: "정상", table: "유지",
  notes: "유지", proof: "완료", reviewer: "김서연", rework: "불필요", output: "ALTO+PDF/A",
  link: "이미지 연결", pii: "확인", delivery: "완료", note: "",
};
const q = (s) => (/[",\n]/.test(String(s)) ? `"${String(s).replace(/"/g, '""')}"` : String(s));
const line = (over = {}) => {
  const v = { ...base, ...over };
  return [v.no, v.title, v.id, v.range, v.lang, v.script, v.engine, v.version, v.sample, v.chars,
    v.errors, v.cer, v.conf, v.order, v.table, v.notes, v.proof, v.reviewer, v.rework, v.output,
    v.link, v.pii, v.delivery, v.note].map(q).join(",");
};
const one = (over) => analyze(`${HEAD}\n${line(over)}`);

describe("대장 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"민원, 처리 대장",JP-1,한글', ",")).toEqual(["민원, 처리 대장", "JP-1", "한글"]);
  });
  it("탭도 읽는다", () => {
    expect(parseCsvLine("JP-1\t교육 교재\t한글", "\t")).toEqual(["JP-1", "교육 교재", "한글"]);
  });
  it("머리글 이름이 조금 달라도 알아본다", () => {
    const t = parseTable("번호,제목,등록번호,쪽범위,언어,문자,엔진,버전,표본,문자수,오류수,신뢰도,표,각주,교정\nJP-1,교재,EDU-1,1-10,한국어,한글,A,1.0,3,1200,12,0.98,유지,유지,완료");
    expect(t.ok).toBe(true);
    expect(t.rows[0].noRaw).toBe("JP-1");
    expect(t.rows[0].titleRaw).toBe("교재");
    expect(t.rows[0].rangeRaw).toBe("1-10");
    expect(t.rows[0].charsRaw).toBe("1200");
    expect(t.rows[0].proofRaw).toBe("완료");
  });
  it("영문 머리글을 읽는다", () => {
    const t = parseTable("Job no,Document,Reference,Page range,Language,Script,Engine,Model version,Sample characters,Errors,Output format\nJP-1,Course book,EDU-1,1-240,Korean,Hangeul,A-OCR,3.2.1,12000,96,ALTO+PDF/A");
    expect(t.ok).toBe(true);
    expect(t.rows[0].titleRaw).toBe("Course book");
    expect(t.rows[0].scriptRaw).toBe("Hangeul");
    expect(t.rows[0].outputRaw).toBe("ALTO+PDF/A");
  });
  it("번호도 문서명도 없으면 header", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty", () => {
    expect(parseTable("").error).toBe("empty");
  });
  it("머리글만 있으면 empty", () => {
    expect(parseTable(HEAD).error).toBe("empty");
  });
});

describe("값 해석", () => {
  it("숫자와 없음을 읽는다", () => {
    expect(parseNumber("12")).toBe(12);
    expect(parseNumber("12,000")).toBe(12000);
    expect(parseNumber("6.5")).toBe(6.5);
    expect(parseNumber("없음")).toBe(null);
    expect(parseNumber("")).toBe(null);
  });
  it("문자체계를 읽고 기준을 나눈다", () => {
    expect(parseScript("한글")).toBe("print");
    expect(parseScript("영문")).toBe("print");
    expect(parseScript("한자·필사")).toBe("manuscript");
    expect(parseScript("한자·초서")).toBe("manuscript");
    expect(parseScript("도면·숫자")).toBe("manuscript");
    expect(parseScript("Hangeul")).toBe("print");
    expect(parseScript("Hanja, manuscript")).toBe("manuscript");
    expect(parseScript("")).toBe("none");
    expect(thresholdOf({ scriptRaw: "한글" })).toBe(CER_DEFAULT.print);
    expect(thresholdOf({ scriptRaw: "한자·필사" })).toBe(CER_DEFAULT.manuscript);
  });
  it("오류율을 오류수에서 계산한다", () => {
    const c = cerOf({ charsRaw: "8,000", errorsRaw: "520", cerRaw: "" });
    expect(c.value).toBe(6.5);
    expect(c.source).toBe("computed");
  });
  it("오류율 열이 있으면 그 값을 쓴다", () => {
    const c = cerOf({ charsRaw: "8,000", errorsRaw: "520", cerRaw: "4.5" });
    expect(c.value).toBe(4.5);
    expect(c.source).toBe("stated");
  });
  it("오류율을 낼 수 없으면 null", () => {
    expect(cerOf({ charsRaw: "", errorsRaw: "", cerRaw: "" }).value).toBe(null);
    expect(cerOf({ charsRaw: "0", errorsRaw: "3", cerRaw: "" }).value).toBe(null);
  });
  it("소수 둘째 자리로 반올림한다", () => {
    expect(cerOf({ charsRaw: "3000", errorsRaw: "1", cerRaw: "" }).value).toBe(0.03);
  });
  it("신뢰도를 0~1로 맞춘다", () => {
    expect(confidenceOf("0.97")).toBe(0.97);
    expect(confidenceOf("97")).toBe(0.97);
    expect(confidenceOf("1")).toBe(1);
    expect(confidenceOf("")).toBe(null);
  });
  it("줄 순서를 읽는다", () => {
    expect(parseOrder("정상")).toBe("ok");
    expect(parseOrder("뒤섞임")).toBe("bad");
    expect(parseOrder("순서 어긋남")).toBe("bad");
    expect(parseOrder("Preserved")).toBe("ok");
    expect(parseOrder("Out of order")).toBe("bad");
    expect(parseOrder("")).toBe("none");
  });
  it("표·각주 구조를 읽는다", () => {
    expect(parseStructure("유지")).toBe("ok");
    expect(parseStructure("깨짐")).toBe("bad");
    expect(parseStructure("누락")).toBe("bad");
    expect(parseStructure("해당없음")).toBe("na");
    expect(parseStructure("Broken")).toBe("bad");
    expect(parseStructure("Not applicable")).toBe("na");
    expect(parseStructure("")).toBe("none");
  });
  it("예·아니오와 해당 없음을 읽는다", () => {
    expect(parseFlag("완료")).toBe("yes");
    expect(parseFlag("확인")).toBe("yes");
    expect(parseFlag("불필요")).toBe("na");
    expect(parseFlag("미완료")).toBe("no");
    expect(parseFlag("미확인")).toBe("no");
    expect(parseFlag("Complete")).toBe("yes");
    expect(parseFlag("Not needed")).toBe("na");
    expect(parseFlag("Incomplete")).toBe("no");
    expect(parseFlag("Not applicable")).toBe("na");
    expect(parseFlag("—")).toBe("none");
  });
  it("출력형식을 읽는다", () => {
    expect(parseOutput("ALTO+PDF/A")).toBe("archival");
    expect(parseOutput("ALTO")).toBe("archival");
    expect(parseOutput("PDF/A")).toBe("archival");
    expect(parseOutput("TXT")).toBe("weak");
    expect(parseOutput("SRT")).toBe("weak");
    expect(parseOutput("")).toBe("none");
  });
  it("글자 유무를 읽는다", () => {
    expect(hasText("이미지 연결")).toBe(true);
    expect(hasText("없음")).toBe(false);
    expect(hasText("  ")).toBe(false);
  });
});

describe("행 판정", () => {
  it("갖춘 행은 정상이다", () => {
    const r = one({});
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
    expect(rowVerdict(r.rows[0])).toBe("clear");
  });
  it("오류율이 기준을 넘으면 over", () => {
    const r = one({ chars: "8,000", errors: "520", script: "한자·필사" });
    expect(finding(r, "cer_over").data.pct).toBe(6.5);
    expect(finding(r, "cer_over").data.limit).toBe(5);
    expect(rowVerdict(r.rows[0])).toBe("over");
  });
  it("기준과 같으면 넘지 않는다", () => {
    const r = one({ chars: "1,000", errors: "20", script: "한글" });
    expect(codes(r)).not.toContain("cer_over");
  });
  it("표본이 없으면 unmeasured", () => {
    const r = one({ sample: "", chars: "", errors: "" });
    expect(codes(r)).toContain("sample_missing");
    expect(codes(r)).toContain("cer_missing");
    expect(rowVerdict(r.rows[0])).toBe("unmeasured");
  });
  it("줄 순서가 뒤섞이면 structure", () => {
    const r = one({ order: "뒤섞임" });
    expect(finding(r, "order_bad").severity).toBe("high");
    expect(rowVerdict(r.rows[0])).toBe("structure");
  });
  it("표가 깨지면 table", () => {
    const r = one({ table: "깨짐" });
    expect(finding(r, "table_broken").severity).toBe("high");
    expect(rowVerdict(r.rows[0])).toBe("table");
  });
  it("각주가 누락되면 notes", () => {
    const r = one({ notes: "누락" });
    expect(codes(r)).toContain("notes_dropped");
    expect(rowVerdict(r.rows[0])).toBe("notes");
  });
  it("표가 없으면 해당없음으로 통과한다", () => {
    const r = one({ table: "해당없음", notes: "해당없음" });
    expect(codes(r)).not.toContain("table_broken");
    expect(codes(r)).not.toContain("notes_missing");
    expect(r.score).toBe(100);
  });
  it("신뢰도가 낮으면 confidence", () => {
    const r = one({ conf: "0.84" });
    expect(finding(r, "conf_low").data.conf).toBe(84);
    expect(rowVerdict(r.rows[0])).toBe("confidence");
  });
  it("신뢰도 0.90은 낮음이 아니다", () => {
    const r = one({ conf: "0.90" });
    expect(codes(r)).not.toContain("conf_low");
  });
  it("후보정이 미완이면 proof", () => {
    const r = one({ proof: "미완료" });
    expect(finding(r, "proof_missing").severity).toBe("high");
    expect(rowVerdict(r.rows[0])).toBe("proof");
  });
  it("재작업이 미완이면 rework", () => {
    const r = one({ rework: "미완료" });
    expect(finding(r, "rework_open").severity).toBe("high");
    expect(rowVerdict(r.rows[0])).toBe("rework");
  });
  it("텍스트만 납품하면 output_weak", () => {
    const r = one({ output: "TXT" });
    expect(finding(r, "output_weak").severity).toBe("med");
    expect(rowVerdict(r.rows[0])).toBe("output");
  });
  it("원본 연결이 없으면 link", () => {
    const r = one({ link: "" });
    expect(codes(r)).toContain("link_missing");
    expect(rowVerdict(r.rows[0])).toBe("link");
  });
  it("개인정보를 확인하지 않으면 pii", () => {
    const r = one({ pii: "미확인" });
    expect(finding(r, "pii_missing").severity).toBe("high");
    expect(rowVerdict(r.rows[0])).toBe("pii");
  });
  it("개인정보 해당 없음은 통과한다", () => {
    const r = one({ pii: "해당없음" });
    expect(r.findings.length).toBe(0);
  });
  it("페이지 범위가 없으면 identity", () => {
    const r = one({ range: "" });
    expect(finding(r, "range_missing").severity).toBe("high");
    expect(rowVerdict(r.rows[0])).toBe("identity");
  });
  it("엔진이 없으면 spec", () => {
    const r = one({ engine: "" });
    expect(codes(r)).toContain("engine_missing");
    expect(rowVerdict(r.rows[0])).toBe("spec");
  });
  it("모델버전이 없으면 version", () => {
    const r = one({ version: "" });
    expect(finding(r, "version_missing").severity).toBe("med");
    expect(rowVerdict(r.rows[0])).toBe("version");
  });
  it("표본률이 5% 미만이면 낮음으로만 남긴다", () => {
    const r = one({ sample: "5", chars: "1,000", errors: "10" });
    expect(finding(r, "sample_rate_low").severity).toBe("low");
    expect(r.axes.accuracy).toBe(18);
  });
});

describe("점수와 등급", () => {
  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(94.9)).toBe("A");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(84.9)).toBe("B");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(74.9)).toBe("C");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
  });
  it("게이트 경계", () => {
    expect(bandOf(90)).toBe("ready");
    expect(bandOf(89.9)).toBe("partial");
    expect(bandOf(70)).toBe("partial");
    expect(bandOf(69.9)).toBe("poor");
  });
  it("축 여덟 개의 최대값 합은 100", () => {
    expect(AXES.length).toBe(8);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });
  it("표본 불량 대장은 75.2 B · 지적 20건", () => {
    const r = analyze(SAMPLE_BAD_KO);
    expect(r.ok).toBe(true);
    expect(r.score).toBe(75.2);
    expect(r.grade).toBe("B");
    expect(r.band).toBe("partial");
    expect(r.findings.length).toBe(20);
    expect(r.stats.highCount).toBe(12);
    expect(r.stats.medCount).toBe(7);
    expect(r.stats.lowCount).toBe(1);
  });
  it("표본 불량 대장의 셈이 맞는다", () => {
    const r = analyze(SAMPLE_BAD_KO);
    expect(r.stats.rows).toBe(12);
    expect(r.stats.over).toBe(3);
    expect(r.stats.unmeasured).toBe(1);
    expect(r.stats.lowConf).toBe(3);
    expect(r.stats.proofOpen).toBe(3);
    expect(r.stats.reworkOpen).toBe(3);
    expect(r.stats.piiOpen).toBe(3);
    expect(r.stats.weakOutput).toBe(3);
    expect(r.stats.avgRow).toBe(84.1);
    expect(r.stats.meanCer).toBe(2.89);
    expect(r.stats.worst.i).toBe(8);
    expect(r.stats.worst.score).toBe(34);
  });
  it("축 점수가 여덟 신호와 맞는다", () => {
    const r = analyze(SAMPLE_BAD_KO);
    expect(r.axes).toEqual({
      job: 9.2, spec: 10, accuracy: 12, structure: 10.5,
      layout: 9, confidence: 8, review: 9, publish: 7.5,
    });
  });
  it("갖춘 표본은 100.0 A+ · 지적 0건", () => {
    const r = analyze(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.band).toBe("ready");
    expect(r.findings.length).toBe(0);
    expect(r.stats.avgRow).toBe(100);
  });
  it("영문 표본도 같은 점수다", () => {
    const ko = analyze(SAMPLE_BAD_KO);
    const en = analyze(SAMPLE_BAD_EN);
    expect(en.score).toBe(ko.score);
    expect(en.findings.length).toBe(ko.findings.length);
    expect(en.axes).toEqual(ko.axes);
    expect(analyze(SAMPLE_CLEAN_EN).score).toBe(100);
  });
  it("지적은 심각도 순으로 정렬된다", () => {
    const r = analyze(SAMPLE_BAD_KO);
    const rank = { high: 0, med: 1, low: 2 };
    const order = r.findings.map((f) => rank[f.severity]);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });
  it("규칙일과 버전을 싣는다", () => {
    const r = analyze(SAMPLE_BAD_KO);
    expect(r.ruleDate).toBe(RULE_DATE);
    expect(r.version).toBe(VERSION);
    expect(RULE_DATE).toBe("2026-12-10");
  });
});

describe("내보내기", () => {
  it("CSV 머리글과 행 수가 맞는다", () => {
    const r = analyze(SAMPLE_BAD_KO);
    const csv = toCsv(r, "ko");
    const rows = csv.trim().split("\n");
    expect(rows.length).toBe(13);
    expect(rows[0].startsWith("행,작업번호,문서명,식별번호")).toBe(true);
    expect(rows[1]).toContain("JP-101");
  });
  it("CSV에 산출 오류율과 기준을 싣는다", () => {
    const r = analyze(SAMPLE_BAD_KO);
    const csv = toCsv(r, "ko");
    expect(csv.split("\n")[1]).toContain("0.80,2");
    expect(csv).toContain("6.50,5");
  });
  it("영문 CSV 머리글", () => {
    const r = analyze(SAMPLE_BAD_EN);
    const csv = toCsv(r, "en");
    expect(csv.split("\n")[0].startsWith("Row,Job no,Document,Reference")).toBe(true);
    expect(csv).toContain("over threshold");
  });
  it("따옴표와 쉼표를 이스케이프한다", () => {
    const r = analyze(`${HEAD}\n${line({ title: '교재, "최종"' })}`);
    const csv = toCsv(r, "ko");
    expect(csv).toContain('"교재, ""최종"""');
  });
});

describe("표본 자체", () => {
  it("표본은 12행이고 열이 24개다", () => {
    const rows = SAMPLE_BAD_KO.split("\n");
    expect(rows.length).toBe(13);
    const t = parseTable(SAMPLE_BAD_KO);
    expect(t.header.length).toBe(24);
    expect(t.rows[0].charsRaw).toBe("12,000");
  });
  it("표본의 작업번호는 겹치지 않는다", () => {
    const r = analyze(SAMPLE_BAD_KO);
    const no = r.rows.map((x) => x.noRaw);
    expect(new Set(no).size).toBe(no.length);
  });
});
