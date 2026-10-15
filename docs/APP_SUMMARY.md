# EPS 모의고사 프로젝트 요약

## 💡 1. 프로젝트 개요
* **목적:** 한국 취업을 준비하는 캄보디아인이 실제 EPS-TOPIK CBT와 같은 화면·형식(40문항, 50분)으로 모의고사를 풀고, 점수·순위·약점을 확인하게 한다. 전국 모의고사로 사람을 먼저 모으는 것이 1단계 목표.
* **주요 타겟:** EPS-TOPIK을 준비하는 캄보디아 청년(저사양 안드로이드 휴대폰, 크메르어 사용), 현지 한국어 학원·강사

## 🛠 2. 기술 스택
* **Frontend:** React 18 + TypeScript + Vite (`web/`)
* **Backend:** Firebase 예정 (Firestore, Auth[구글·텔레그램], Cloud Functions 서버 채점, Hosting) — 아직 연결 전
* **콘텐츠 도구:** Python 3 (`pipeline/`: HWP·PDF 추출, OCR, SVG 그림 생성, 세트 검사)
* **음성:** 시제품은 기기 내장 TTS(Web Speech API), 운영은 Google Cloud TTS로 만든 MP3 예정

## ✨ 3. 핵심 기능 목록
* **CBT 시험 흐름:** 응시자 정보 → 유의사항 → 소리 확인 → 대기 → 읽기(25분) → 듣기 안내 → 듣기(25분) → 제출
* **공식 화면과 같은 배치:** 오른쪽 답안 패널(답안 제출, 읽기·듣기 남은 시간, 답안표, 이전/다음), 글자 크기·음량 조절
* **듣기 자동 진행:** 문항마다 두 번 재생 → 10초 답 시간 → 자동으로 다음 문항, 선택지를 음성으로 읽는 문항 지원
* **휴대폰 화면:** 상단 고정 막대(영역·남은 시간·답안표·제출), 아래에서 올라오는 답안표
* **결과·해설:** 점수(100점), 읽기·듣기 맞힌 수, 유형별 정답률, 문항별 내 답·정답·해설·듣기 대본
* **이어서 풀기:** 새로고침·인터넷 끊김 시 진행 상황 복구(브라우저 저장소)
* **화면 언어:** 크메르어(기본) / 한국어 / 영어. 시험 문제는 한국어
* **정답 노출 방지:** 웹에 복사할 때 그림 파일 이름을 해시로 바꿈 (시제품은 정답 파일을 제출 후에 받아 브라우저에서 채점)

## 📂 4. 디렉토리 구조 및 역할
```
📦 eps_topic
 ┣ 📂 공개문제/ 표준교제/       # HRD Korea 원본 자료 (git 제외, 서비스에 직접 넣지 않음)
 ┣ 📂 docs/                    # APP_SUMMARY.md, PLAN.md(결정·단계), EXAM_SPEC.md(40칸 설계도·화면·데이터 형식)
 ┣ 📂 content/                 # 우리가 만든 콘텐츠 (서비스에 들어가는 것)
 ┃ ┣ 📜 blueprint.json         # 40칸 출제 설계도
 ┃ ┣ 📂 images/                # 그림 창고(SVG, 여러 세트에서 재사용)
 ┃ ┗ 📂 exams/S001/            # 세트별 exam.json(문제) · answers.json(정답·해설) · image_specs.json(숫자 그림 스펙)
 ┣ 📂 pipeline/                # 콘텐츠 제작 도구 (Python)
 ┃ ┣ 📂 extract/               # hwp_extract.py, vocab_index.py(1권 색인), ocr_vocab_index.py(2권 색인 OCR)
 ┃ ┣ 📂 media/                 # svg_templates.py(달력·가격표·작업지시서·그래프·안내문·간판), svg_lint.py
 ┃ ┣ 📜 validate_exam.py       # 세트 형식·정답 분포 검사
 ┃ ┗ 📂 data/textbook/         # curriculum.json(60과), tb1_vocab.json, tb2_vocab.json
 ┗ 📂 web/                     # 웹앱
   ┣ 📂 scripts/               # sync-content.mjs: content → public/content 복사(그림 이름 해시화)
   ┗ 📂 src/
     ┣ 📜 App.tsx              # 단계별 화면 전환, 저장·채점 연결
     ┣ 📂 state/               # examState.ts: 시험 상태와 동작(reducer)
     ┣ 📂 screens/             # Lobby, PreExam(정보·유의사항·소리·대기·듣기 안내), Exam, Result, Review
     ┣ 📂 components/          # Header, QuestionView, OptionList, AnswerGrid, TimerBox, ConfirmDialog, ScriptBox, RichText, Figure
     ┣ 📂 audio/               # tts.ts(기기 음성), itemAudio.ts(문항 2회 재생, MP3 지원)
     ┣ 📂 hooks/               # useListening, useExamClock, useMediaQuery
     ┣ 📂 lib/                 # i18n(크메르어·한국어·영어), grade(채점), storage, format
     ┣ 📂 data/                # loadExam.ts: 문제·정답·그림 불러오기
     ┗ 📂 styles/              # base.css(색 토큰·버튼), cbt.css(CBT 배치), mobile.css(휴대폰)
```

## 🗺 5. 화면 구성 및 네비게이션
* **시작 화면:** 시험 소개, 시작/이어서 풀기 -> 응시자 정보
* **응시자 정보 → 유의사항 → 소리 확인 → 대기(5초):** 공식 CBT 순서 -> 읽기
* **읽기:** 1~20번 자유 이동, 답안표 번호로 이동, 마지막에서 [다음] → 확인 창 -> 듣기 안내
* **듣기 안내:** "듣기 (20문항)" -> 듣기
* **듣기:** 21~40번 자동 재생·자동 진행, 시간 종료 시 자동 제출 -> 결과
* **결과:** 점수·유형별 정답률 -> 해설 / 다시 풀기
* **해설:** 문항별 내 답·정답·해설·듣기 대본 -> 결과

## 🔄 6. 데이터 흐름 및 아키텍처
* 원본 자료(공개문제·교재) → `pipeline/extract` → 출제 범위 데이터(curriculum, 어휘 목록) → AI 출제 → `content/exams/<세트>` → `validate_exam.py` + 블라인드 풀이 검수 → 사람 검수
* `npm run content`가 세트와 그림을 `web/public/content`로 복사(그림 이름 해시화) → 웹은 `exam.json`만 받아 시험 진행
* 시험 상태는 `useReducer`(state/examState.ts)로 관리, 1초마다 tick, 진행 상황은 localStorage에 저장
* 제출 후 `answers.json`을 받아 브라우저에서 채점(시제품). 운영에서는 Cloud Functions가 채점하고 정답은 브라우저로 보내지 않는다

## 📝 7. 최근 주요 업데이트 내역
* [2026-10-15]: 0~1단계 완료 — 자료 추출(공개문제·교재 60과·어휘 2,200여 개), 40칸 설계도, 제1회 세트(S001) 40문항·그림 44개, 블라인드 검수 반영, CBT 시험 화면 시제품(PC·휴대폰)
