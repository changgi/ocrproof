#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Ocrproof 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (238, 241, 242)
CARD = (251, 253, 253)
INK = (17, 24, 32)
INK2 = (27, 37, 48)
MUT = (70, 82, 94)
FAINT = (86, 99, 112)
RULE = (204, 215, 218)
INKG = (34, 51, 58)
INKG2 = (58, 81, 89)
RUST = (163, 64, 42)
GREY = (147, 164, 170)
CREAM = (219, 230, 232)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Ocrproof">\n'
    '<rect width="64" height="64" rx="13" fill="#22333a"/>\n'
    '<path d="M17 12h21l9 9v31H17z" fill="#dbe6e8"/>\n'
    '<path d="M38 12l9 9h-9z" fill="#a9bcc0"/>\n'
    '<path d="M22 26h14M22 31h14M22 36h10" stroke="#22333a" stroke-width="2.2" stroke-linecap="round"/>\n'
    '<circle cx="40" cy="42" r="7" fill="none" stroke="#a3402a" stroke-width="3"/>\n'
    '<path d="M45 47l7 7" stroke="#a3402a" stroke-width="3.4" stroke-linecap="round"/>\n'
    '</svg>\n'
)


def mark(d, s, cx, cy, paper, accent):
    """스캔한 한 장 — 종이, 접힌 모서리, 돋보기."""
    def box(x, y, w, h, color=paper):
        d.rectangle([cx + (x - 10) * s, cy + (y - 14) * s, cx + (x - 10 + w) * s, cy + (y - 14 + h) * s], fill=color)
    box(0, -2, 20, 32)
    d.polygon([(cx + (20 - 10) * s, cy + (14 - 14) * s), (cx + (29 - 10) * s, cy + (14 - 14) * s), (cx + (20 - 10) * s, cy + (23 - 14) * s)], fill=(169, 188, 192))
    for i, w in enumerate([14, 14, 10]):
        d.line([cx + (-6) * s, cy + (3 + i * 5) * s, cx + (-6 + w) * s, cy + (3 + i * 5) * s], fill=INKG, width=max(1, int(1.8 * s)))
    d.ellipse([cx + (4 - 10) * s, cy + (20 - 14) * s, cx + (20 - 10) * s, cy + (36 - 14) * s], outline=accent, width=max(2, int(2.6 * s)))
    d.line([cx + (17.5 - 10) * s, cy + (33.5 - 14) * s, cx + (23 - 10) * s, cy + (39 - 14) * s], fill=accent, width=max(2, int(3 * s)))


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=INKG)
        mark(d, s * 0.92, 31 * s, 31 * s, CREAM, RUST)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(228, 233, 234), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(228, 233, 234), width=1)
    d.rectangle([0, 0, W, 10], fill=INKG)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=INKG)
    mark(d, 1.3, 91, 84, CREAM, RUST)
    d.text((136, 50), "Ocrproof", font=serif_b(38), fill=INK)
    d.text((138, 106), "디지털화 OCR · OCR inspection", font=sans(17), fill=MUT)

    d.text((64, 162), "글자는 읽혔는데,", font=serif_b(46), fill=INK)
    d.text((64, 226), "그대로 쓸 수 있나", font=serif_b(48), fill=INK)
    d.text((64, 318), "오류율·표본·줄과 표·후보정.", font=sans(20), fill=INK2)
    d.text((64, 352), "여덟 신호로 OCR 검수 대장을 판정합니다.", font=sans(20), fill=INK2)
    d.text((64, 396), "표본 없이, 원본 연결 없이 넘어간 텍스트를 찾습니다.", font=sans(17), fill=MUT)

    d.rounded_rectangle([742, 122, 1146, 520], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 146), "표본 · 가상 OCR 검수 대장 12건", font=sans_b(16), fill=INK)
    d.rounded_rectangle([770, 182, 846, 260], radius=12, fill=(246, 224, 217), outline=RUST, width=2)
    d.text((798, 198), "B", font=serif_b(40), fill=RUST)
    d.text((866, 190), "75.2", font=serif_b(50), fill=INKG)
    d.text((1006, 218), "/ 100", font=mono(21), fill=FAINT)

    d.text((770, 280), "오류율 판정", font=sans_b(13), fill=MUT)
    total = 344
    segs = [(int(total * 0.667), INKG), (int(total * 0.25), RUST), (int(total * 0.083), GREY)]
    x = 770
    for w, c in segs:
        d.rectangle([x, 302, x + w - 2, 316], fill=c)
        x += w
    for i, (lab, c) in enumerate([("기준 이내", INKG), ("기준 초과", RUST), ("측정 없음", GREY)]):
        xx = 770 + (i * 104)
        d.rectangle([xx, 330, xx + 10, 340], fill=c)
        d.text((xx + 15, 328), lab, font=sans(12), fill=MUT)

    d.text((770, 372), "기준 초과 3 · 후보정 미완 3", font=sans_b(16), fill=RUST)
    d.text((770, 398), "재작업 미완 3 · 개인정보 미확인 3", font=sans(14), fill=MUT)
    d.text((770, 424), "작업 12건 · 지적 20건", font=sans(15), fill=MUT)
    d.text((770, 462), "전송 0 · 서버 0 · KO/EN", font=sans(14), fill=FAINT)

    d.text((64, 540), "changgi.github.io/ocrproof · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
