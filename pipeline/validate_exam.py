"""모의고사 세트(exam.json + answers.json)가 형식에 맞는지 검사하는 도구.

사용법: python3 validate_exam.py <세트폴더> <그림폴더>
검사: 문항 수·번호·영역, 선택지 4개, 그림 파일 존재, 정답 범위·분포, 같은 정답 연속, 빈칸 표시
"""
import collections
import json
import os
import sys


# 한 문항의 형식 오류를 찾아 목록으로 돌려준다
def check_item(item, images_dir, fmt):
    errs, no = [], item.get("no")
    sec = "reading" if fmt["reading"]["from"] <= no <= fmt["reading"]["to"] else "listening"
    if item.get("section") != sec:
        errs.append(f"{no}번: 영역이 {sec}이어야 함")
    opts = item.get("options", [])
    if len(opts) != 4:
        errs.append(f"{no}번: 선택지가 4개가 아님")
    texts = [o.get("text") for o in opts if o.get("text")]
    if len(texts) != len(set(texts)):
        errs.append(f"{no}번: 같은 선택지가 있음")
    names = [item.get("image")] + [o.get("image") for o in opts]
    for name in filter(None, names):
        if not os.path.exists(os.path.join(images_dir, name + ".svg")):
            errs.append(f"{no}번: 그림 없음 {name}.svg")
    if item.get("type", "").endswith("_blank") and "{blank}" not in item.get("passage", ""):
        errs.append(f"{no}번: 빈칸 표시({{blank}})가 없음")
    if sec == "listening" and not item.get("audio", {}).get("script"):
        errs.append(f"{no}번: 듣기 대본이 없음")
    return errs


# 정답 분포와 연속 같은 정답을 검사한다
def check_answers(answers, count):
    errs = []
    keys = [answers.get(str(n), {}).get("answer") for n in range(1, count + 1)]
    if any(k not in (1, 2, 3, 4) for k in keys):
        errs.append("정답이 비었거나 1~4가 아닌 문항이 있음")
    dist = collections.Counter(keys)
    if dist and max(dist.values()) - min(dist.values()) > 4:
        errs.append(f"정답 분포가 치우침: {dict(dist)}")
    run = 1
    for a, b in zip(keys, keys[1:]):
        run = run + 1 if a == b else 1
        if run >= 4:
            errs.append("같은 번호 정답이 4번 이상 연속됨")
            break
    return errs, dist


# 세트 전체를 검사하고 결과를 출력한다 (오류가 있으면 종료 코드 1)
def main(set_dir, images_dir):
    exam = json.load(open(os.path.join(set_dir, "exam.json"), encoding="utf-8"))
    answers = json.load(open(os.path.join(set_dir, "answers.json"), encoding="utf-8"))["items"]
    items = exam["items"]
    errs = []
    if [i["no"] for i in items] != list(range(1, len(items) + 1)):
        errs.append("문항 번호가 1부터 차례대로가 아님")
    for item in items:
        errs += check_item(item, images_dir, exam["format"])
    ans_errs, dist = check_answers(answers, len(items))
    errs += ans_errs
    print(f"{exam['id']}: 문항 {len(items)}개, 정답 분포 {dict(sorted(dist.items()))}")
    print("오류 없음" if not errs else "\n".join("- " + e for e in errs))
    sys.exit(1 if errs else 0)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
