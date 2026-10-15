"""HWP(한글) 파일에서 본문 텍스트와 그림을 뽑아내는 도구.

사용법: python3 hwp_extract.py <hwp파일> <출력폴더>
결과: <출력폴더>/<파일이름>.txt, <출력폴더>/<파일이름>_img/BIN0001.png ...
"""
import os
import struct
import sys
import zlib

import olefile

PARA_TEXT_TAG = 67  # HWPTAG_PARA_TEXT (문단 텍스트 레코드)
CHAR_CONTROLS = {10, 13, 24, 25, 26, 27, 28, 29, 30, 31}  # 1글자 크기 제어문자


# 파일 헤더를 보고 본문이 압축되어 있는지 확인한다
def is_compressed(ole):
    header = ole.openstream("FileHeader").read()
    return bool(header[36] & 1)


# 압축된 스트림이면 풀고, 아니면 그대로 돌려준다
def read_stream(ole, path, compressed):
    data = ole.openstream(path).read()
    if not compressed:
        return data
    try:
        return zlib.decompress(data, -15)
    except zlib.error:
        return data


# 문단 텍스트 레코드(UTF-16)를 사람이 읽는 문자열로 바꾼다
def decode_para_text(rec):
    chars, i = [], 0
    while i < len(rec):
        code = struct.unpack_from("<H", rec, i)[0]
        if code >= 32:
            chars.append(chr(code))
            i += 2
        elif code in CHAR_CONTROLS:
            if code in (10, 13):
                chars.append("\n")
            i += 2
        else:
            i += 16  # 표·그림 같은 확장 제어문자는 8글자(16바이트)를 차지
    return "".join(chars).rstrip()


# 본문 섹션의 레코드를 순서대로 읽어 텍스트만 모은다
def extract_text(ole, compressed):
    sections = [d for d in ole.listdir() if d[0] == "BodyText"]
    sections.sort(key=lambda d: int(d[1].replace("Section", "")))
    lines = []
    for sec in sections:
        data = read_stream(ole, "/".join(sec), compressed)
        i = 0
        while i < len(data):
            head = struct.unpack_from("<I", data, i)[0]
            i += 4
            tag, size = head & 0x3FF, (head >> 20) & 0xFFF
            if size == 0xFFF:
                size = struct.unpack_from("<I", data, i)[0]
                i += 4
            if tag == PARA_TEXT_TAG:
                lines.append(decode_para_text(data[i:i + size]))
            i += size
    return "\n".join(lines)


# 문서에 들어 있는 그림(BinData)을 파일로 저장하고 저장한 개수를 돌려준다
def extract_images(ole, compressed, out_dir):
    items = [d for d in ole.listdir() if d[0] == "BinData"]
    if items:
        os.makedirs(out_dir, exist_ok=True)
    for item in items:
        data = read_stream(ole, "/".join(item), compressed)
        with open(os.path.join(out_dir, item[1]), "wb") as f:
            f.write(data)
    return len(items)


# 한 HWP 파일을 텍스트와 그림으로 나눠 저장한다
def main(hwp_path, out_root):
    name = os.path.splitext(os.path.basename(hwp_path))[0]
    ole = olefile.OleFileIO(hwp_path)
    compressed = is_compressed(ole)
    os.makedirs(out_root, exist_ok=True)
    with open(os.path.join(out_root, name + ".txt"), "w", encoding="utf-8") as f:
        f.write(extract_text(ole, compressed))
    count = extract_images(ole, compressed, os.path.join(out_root, name + "_img"))
    print(f"{name}: 텍스트 저장, 그림 {count}개")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
