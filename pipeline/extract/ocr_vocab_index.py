"""표준교재 2권 '어휘 색인' 페이지 이미지를 OCR로 읽어 단어 목록 JSON을 만든다.

2권 PDF는 한글이 글자로 추출되지 않아서 OCR(tesseract, kor+eng)을 쓴다.
사용법: python3 ocr_vocab_index.py <페이지PNG폴더> <tessdata폴더> <출력json>
OCR 특성상 일부 오탈자가 있으므로 '출제 범위 참고용'으로만 쓴다.
"""
import glob
import json
import os
import re
import subprocess
import sys

from PIL import Image

LINE = re.compile(r"^(?P<ko>.*?[가-힣)\]].*?)\s{2,}(?P<en>[A-Za-z].*?)\s{2,}.*?(?P<page>\d{1,3})$")


# 2권 쪽 번호로 과 번호를 계산한다 (31과가 16쪽에서 시작, 과마다 10쪽)
def page_to_unit(page):
    if 16 <= page < 316:
        return (page - 16) // 10 + 31
    return 0


# 페이지 이미지를 왼쪽/오른쪽 단으로 잘라 각각 OCR 한다
def ocr_page(png, tessdata):
    im = Image.open(png)
    w, h = im.size
    boxes = [(0.05, 0.50), (0.48, 0.95)]
    texts = []
    for x0, x1 in boxes:
        crop = im.crop((int(w * x0), int(h * 0.05), int(w * x1), int(h * 0.93)))
        tmp = png + ".crop.png"
        crop.save(tmp)
        out = subprocess.run(["tesseract", tmp, "-", "-l", "kor+eng", "--psm", "6",
                              "--tessdata-dir", tessdata], capture_output=True, text=True)
        texts.append(out.stdout)
        os.remove(tmp)
    return "\n".join(texts)


# OCR 결과 줄에서 '한국어 / 영어 / 쪽' 형태만 골라 낸다
def parse(text):
    entries = []
    for raw in text.splitlines():
        m = LINE.match(raw.strip())
        if not m:
            continue
        ko = re.sub(r"\s+", " ", m.group("ko")).strip()
        ko = re.sub(r"^(?:\d\s+)?[|}\[\]!:;' ]*", "", ko)  # 장식 기호·OCR 잡음 제거
        page = int(m.group("page"))
        entries.append({"word": ko, "en": m.group("en").strip(), "page": page,
                        "unit": page_to_unit(page)})
    return entries


# 모든 색인 페이지를 OCR 해서 JSON으로 저장한다
def main(png_dir, tessdata, dst):
    entries = []
    for png in sorted(glob.glob(os.path.join(png_dir, "p-*.png"))):
        entries += parse(ocr_page(png, tessdata))
    with open(dst, "w", encoding="utf-8") as f:
        json.dump(entries, f, ensure_ascii=False, indent=1)
    print(f"단어 {len(entries)}개 저장")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3])
