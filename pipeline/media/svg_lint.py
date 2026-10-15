"""그림 창고(SVG)를 검사하고, 같은 태그에 중복된 속성이 있으면 마지막 값만 남겨 고친다.

사용법: python3 svg_lint.py <svg폴더>
중복 속성은 XML 오류라 브라우저에서 그림이 깨진다.
"""
import glob
import os
import re
import sys
import xml.dom.minidom

TAG = re.compile(r'<([a-zA-Z]+)((?:\s+[a-zA-Z:-]+="[^"]*")*)\s*(/?)>')
ATTR = re.compile(r'([a-zA-Z:-]+)="([^"]*)"')


# 태그 하나의 속성 중복을 없앤다 (뒤에 쓴 값 우선)
def dedupe_tag(m):
    name, attrs, close = m.group(1), m.group(2), m.group(3)
    merged = {}
    for k, v in ATTR.findall(attrs):
        merged.pop(k, None)
        merged[k] = v
    return "<" + name + "".join(f' {k}="{v}"' for k, v in merged.items()) + (" /" if close else "") + ">"


# 폴더의 모든 SVG를 고치고, 그래도 깨진 파일 목록을 돌려준다
def lint(folder):
    broken = []
    for path in sorted(glob.glob(os.path.join(folder, "*.svg"))):
        with open(path, encoding="utf-8") as f:
            src = f.read()
        fixed = TAG.sub(dedupe_tag, src)
        if fixed != src:
            with open(path, "w", encoding="utf-8") as f:
                f.write(fixed)
        try:
            xml.dom.minidom.parse(path)
        except Exception as e:  # noqa: BLE001 - 어떤 파싱 오류든 보고
            broken.append((os.path.basename(path), str(e)))
    return broken


if __name__ == "__main__":
    bad = lint(sys.argv[1])
    print("깨진 그림:", bad if bad else "없음")
