# 콘텐츠 제작 도구

## 준비 (한 번)
```bash
pip3 install -r pipeline/requirements.txt
```

## 원본 자료 추출 (이미 완료, 교재가 바뀌면 다시)
```bash
python3 pipeline/extract/hwp_extract.py "공개문제/<파일>.hwp" pipeline/data/public
python3 pipeline/extract/vocab_index.py pipeline/data/textbook/tb1_vocab_index_raw.txt pipeline/data/textbook/tb1_vocab.json
# 2권은 한글이 글자로 추출되지 않아 OCR(tesseract kor) 사용
python3 pipeline/extract/ocr_vocab_index.py <색인PNG폴더> <tessdata폴더> pipeline/data/textbook/tb2_vocab.json
```

## 새 세트 만드는 순서 (예: S002)
1. `content/blueprint.json`(40칸)과 `pipeline/data/textbook/curriculum.json`, 어휘 목록을 AI에게 주고 칸마다 문항을 만든다.
   - 조건: 이 칸의 유형으로, 정한 단원의 어휘·문법만 써서, 정답 1개 + 그럴듯한 오답 3개, 정답 위치 ①~④ 고르게
   - 공개문제·교재 문장을 그대로 쓰지 않는다
2. `content/exams/S002/exam.json`, `answers.json` 저장 (형식: `docs/EXAM_SPEC.md`)
3. 숫자가 들어가는 그림은 `image_specs.json`에 적고 생성:
   `python3 pipeline/media/svg_templates.py content/exams/S002/image_specs.json content/images`
4. 손으로 그린 그림은 `content/images/`에 SVG로 추가한 뒤 `python3 pipeline/media/svg_lint.py content/images`
5. 형식 검사: `python3 pipeline/validate_exam.py content/exams/S002 content/images`
6. 블라인드 검수: 다른 AI에게 정답 없이 풀게 해서 답이 갈리거나 어색한 문항을 고친다
7. 사람 검수(문장·정답) → `exam.json`의 `status`를 `"ready"`로 바꾼다
