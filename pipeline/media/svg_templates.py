"""숫자·글자가 들어가는 그림(달력, 가격표, 작업지시서, 그래프, 안내문, 간판)을 SVG로 만드는 도구.

사용법: python3 svg_templates.py <스펙json> <출력폴더>
스펙 예: [{"id": "cal_15", "kind": "calendar", "month": 11, "first_weekday": 0, "days": 30, "mark": 15}]
"""
import calendar as _cal
import json
import os
import sys
from xml.sax.saxutils import escape

FONT = "'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif"
INK = "#2b2b2b"


# SVG 뼈대로 감싼다
def wrap(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
            f'font-family="{FONT}">{body}</svg>')


# 글자 하나를 SVG 텍스트로 만든다
def text(x, y, s, size=14, weight="normal", anchor="start", fill=INK):
    return (f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" '
            f'text-anchor="{anchor}" fill="{fill}">{escape(str(s))}</text>')


# 한 달 달력을 그리고 표시할 날짜에 빨간 동그라미를 친다
def calendar(spec):
    w, h, cell = 168, 150, 22
    body = [f'<rect x="2" y="2" width="{w-4}" height="{h-4}" rx="6" fill="#fff" stroke="{INK}" stroke-width="2"/>',
            text(w / 2, 22, f'{spec["month"]}월', 16, "bold", "middle", "#1e5aa8")]
    for i, d in enumerate("일월화수목금토"):
        body.append(text(12 + i * cell + 8, 42, d, 11, "bold", "middle", "#d32f2f" if i == 0 else INK))
    col, row = spec.get("first_weekday", 0), 0
    for day in range(1, spec.get("days", 30) + 1):
        x, y = 12 + col * cell + 8, 60 + row * 18
        if day == spec["mark"]:
            body.append(f'<circle cx="{x}" cy="{y-4}" r="9" fill="none" stroke="#d32f2f" stroke-width="2.5"/>')
        body.append(text(x, y, day, 11, "normal", "middle", "#d32f2f" if col == 0 else INK))
        col += 1
        if col == 7:
            col, row = 0, row + 1
    return wrap(w, h, "".join(body))


# 물건 이름과 가격이 적힌 가격표를 그린다
def price_tag(spec):
    w, h = 180, 110
    body = [f'<path d="M30 10 H170 V100 H30 L6 55 Z" fill="#fff8e1" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>',
            f'<circle cx="28" cy="55" r="6" fill="#fff" stroke="{INK}" stroke-width="2"/>',
            text(100, 44, spec["item"], 16, "bold", "middle"),
            text(100, 80, f'{spec["price"]:,}원', 22, "bold", "middle", "#c62828")]
    return wrap(w, h, "".join(body))


# 작업 지시서(품목·수량)를 클립보드 모양으로 그린다
def work_order(spec):
    w, h = 170, 130
    body = [f'<rect x="10" y="12" width="150" height="112" rx="6" fill="#fff" stroke="{INK}" stroke-width="3"/>',
            f'<rect x="60" y="4" width="50" height="16" rx="4" fill="#90a4ae" stroke="{INK}" stroke-width="2"/>',
            text(85, 42, "작업 지시서", 15, "bold", "middle"),
            f'<line x1="22" y1="52" x2="148" y2="52" stroke="#bbb" stroke-width="2"/>',
            text(24, 76, f'품목: {spec["item"]}', 13),
            text(24, 104, "수량:", 13),
            text(146, 106, f'{spec["qty"]:,}개', 20, "bold", "end", "#1e5aa8")]
    return wrap(w, h, "".join(body))


# 막대그래프를 그린다 (값이 큰 순서로 정렬하지 않고 입력 순서대로)
def bar_chart(spec):
    w, h, base, top = 340, 240, 196, 56
    data = spec["data"]
    vmax = max(v for _, v in data)
    bw, gap = 46, (w - 60 - len(data) * 46) / (len(data) + 1)
    body = [f'<rect x="1" y="1" width="{w-2}" height="{h-2}" fill="#fff" stroke="#ccc"/>',
            text(w / 2, 28, spec["title"], 16, "bold", "middle"),
            f'<line x1="40" y1="{base}" x2="{w-16}" y2="{base}" stroke="{INK}" stroke-width="2"/>']
    for i, (label, v) in enumerate(data):
        x = 40 + gap + i * (bw + gap)
        bh = (base - top) * v / vmax
        body.append(f'<rect x="{x:.0f}" y="{base-bh:.0f}" width="{bw}" height="{bh:.0f}" fill="#5b8fd6" stroke="{INK}" stroke-width="1.5"/>')
        body.append(text(x + bw / 2, base - bh - 6, f'{v}{spec.get("unit", "")}', 14, "bold", "middle"))
        body.append(text(x + bw / 2, base + 22, label, 15, "normal", "middle"))
    return wrap(w, h, "".join(body))


# 제목과 글머리표 문장이 있는 안내문 포스터를 그린다
def notice(spec):
    lines = spec["lines"]
    w, h = 380, 74 + len(lines) * 34
    body = [f'<rect x="2" y="2" width="{w-4}" height="{h-4}" rx="8" fill="#f4f8ff" stroke="#1e5aa8" stroke-width="3"/>',
            f'<rect x="2" y="2" width="{w-4}" height="44" rx="8" fill="#1e5aa8"/>',
            text(w / 2, 31, spec["title"], 20, "bold", "middle", "#fff")]
    for i, line in enumerate(lines):
        body.append(text(18, 80 + i * 34, f'• {line}', 15))
    return wrap(w, h, "".join(body))


# 가게 간판(가게 이름 + 정보 줄)을 그린다
def sign_board(spec):
    lines = spec["lines"]
    w, h = 320, 84 + len(lines) * 28
    body = [f'<rect x="2" y="2" width="{w-4}" height="{h-4}" rx="10" fill="#fff" stroke="{INK}" stroke-width="3"/>',
            f'<rect x="12" y="12" width="{w-24}" height="44" rx="6" fill="#26a69a"/>',
            text(w / 2, 42, spec["name"], 20, "bold", "middle", "#fff")]
    for i, line in enumerate(lines):
        body.append(text(w / 2, 86 + i * 28, line, 16, "normal", "middle"))
    return wrap(w, h, "".join(body))


KINDS = {"calendar": calendar, "price_tag": price_tag, "work_order": work_order,
         "bar_chart": bar_chart, "notice": notice, "sign_board": sign_board}


# 스펙 목록을 읽어 그림 파일을 만든다
def main(spec_path, out_dir):
    with open(spec_path, encoding="utf-8") as f:
        specs = json.load(f)
    os.makedirs(out_dir, exist_ok=True)
    for spec in specs:
        svg = KINDS[spec["kind"]](spec)
        with open(os.path.join(out_dir, spec["id"] + ".svg"), "w", encoding="utf-8") as f:
            f.write(svg)
    print(f"그림 {len(specs)}개 생성")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
