"""표준교재 1권 '어휘 색인' 텍스트를 단어 목록 JSON으로 바꾸는 도구.

사용법: python3 vocab_index.py <색인텍스트> <출력json>
1권은 50쪽부터 과마다 10쪽씩이므로 쪽 번호로 과 번호를 계산한다.
"""
import json
import re
import sys

HANGUL = re.compile(r"[가-힣]")


# 쪽 번호로 몇 과인지 계산한다 (예비편·부록이면 0)
def page_to_unit(page):
    if 50 <= page < 350:
        return (page - 50) // 10 + 1
    return 0


# 색인 줄들을 '단어 / 영어 뜻 / 쪽' 묶음으로 모은다
def parse_lines(lines):
    entries, buf = [], []
    for line in lines:
        line = line.strip()
        if not line or line == "어휘 색인" or "한국어 표준교재" in line:
            continue
        if line.isdigit():
            if buf and HANGUL.search(buf[0]):
                word, en = buf[0], " ".join(buf[1:])
                entries.append({"word": word, "en": en, "page": int(line),
                                "unit": page_to_unit(int(line))})
            buf = []
        else:
            buf.append(line)
    return entries


# 색인 파일을 읽어 JSON으로 저장한다
def main(src, dst):
    with open(src, encoding="utf-8") as f:
        entries = parse_lines(f.read().splitlines())
    with open(dst, "w", encoding="utf-8") as f:
        json.dump(entries, f, ensure_ascii=False, indent=1)
    print(f"단어 {len(entries)}개 저장")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
