#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.html 의 한국어 문자열과 영어판을 맞춰 data/i18n-pairs.json 과 i18n.js 를 만든다.

사용법: python3 _mk_i18n.py          (누락 키를 보고)
        python3 _mk_i18n.py --write  (파일 두 개를 쓴다)
"""
from __future__ import annotations

import json
import pathlib
import re
import sys
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent
HTML = (ROOT / "index.html").read_text(encoding="utf-8")

K = {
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
    "· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page",
}

TITLE_EN = "Ocrproof — the text was read, but is it ready?"
META_EN = {
    "og:locale": "en_US",
    "og:title": "The text was read — but is it ready?",
    "og:description": "OCR reads the letters; publishing needs a sample, an error rate, surviving lines and tables, and a format that keeps the image link. Row by row. Never sent.",
    "twitter:title": "Ocrproof — the text was read, but is it ready?",
    "twitter:description": "Character error rate, samples, lines and tables, PDF/A and ALTO, and the link to the image. Judge an OCR inspection ledger.",
    "og:image:alt": "Ocrproof screen — eight signals on a digitisation OCR inspection ledger",
}


class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip = 0
        self.nodes: list[str] = []

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript"):
            self.skip += 1
        for k, v in attrs:
            if k in ("aria-label", "title", "alt", "placeholder") and v and re.search(r"[\uac00-\ud7af]", v):
                self.nodes.append(re.sub(r"\s+", " ", v).strip())

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript") and self.skip:
            self.skip -= 1

    def handle_data(self, d):
        if self.skip:
            return
        s = re.sub(r"\s+", " ", d).strip()
        if s and re.search(r"[\uac00-\ud7af]", s):
            self.nodes.append(s)


RUNTIME_REF = pathlib.Path("/workspace/_bigroup/shelfmark/i18n.js")


def main() -> int:
    p = P()
    p.feed(HTML)
    nodes = list(dict.fromkeys(p.nodes))
    missing = [n for n in nodes if n not in K]
    if missing:
        print(f"누락 {len(missing)}개")
        for n in missing:
            print("  -", n)
        return 1

    pairs = {n: K[n] for n in nodes}
    if "--write" not in sys.argv:
        print(f"OK — {len(pairs)} 키")
        return 0

    (ROOT / "data/i18n-pairs.json").write_text(
        json.dumps({"title": TITLE_EN, "meta": META_EN, "dict": pairs}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    body = json.dumps(pairs, ensure_ascii=False, indent=0).replace("\n", "\n")
    runtime_src = RUNTIME_REF.read_text(encoding="utf-8")
    tail = runtime_src.split('  var SITE_CSS = "";', 1)[1]
    head = """/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = """ + body + """;
  var RULES = [];
  var TITLE_EN = """ + json.dumps(TITLE_EN, ensure_ascii=False) + """;
  var META_EN = """ + json.dumps(META_EN, ensure_ascii=False) + """;
  var SITE_CSS = "";""" + tail
    (ROOT / "i18n.js").write_text(head, encoding="utf-8")
    print(f"wrote i18n.js ({len(pairs)} keys) and data/i18n-pairs.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
