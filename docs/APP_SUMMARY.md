# EPS-TOPIK 학습 프로젝트 요약 (단어앱 + 모의고사)

## 💡 1. 프로젝트 개요
* **현재 유인 도구:** Drops 스타일 무료 단어 웹앱(`words/`)으로 사람을 모으고 연락처·페인포인트를 수집한다. 모의고사(`web/`)는 단어앱 이후의 후속 기능.
* **모의고사 목적:** 한국 취업을 준비하는 캄보디아인이 실제 EPS-TOPIK CBT와 같은 화면·형식(40문항, 50분)으로 모의고사를 풀고, 점수·순위·약점을 확인하게 한다. 전국 모의고사로 사람을 먼저 모으는 것이 1단계 목표.
* **주요 타겟:** EPS-TOPIK을 준비하는 캄보디아 청년(저사양 안드로이드 휴대폰, 크메르어 사용), 현지 한국어 학원·강사

## 🛠 2. 기술 스택
* **Frontend:** React 18 + TypeScript + Vite (`words/` 단어앱, `web/` 모의고사 — 별도 앱)
* **Backend:** Firebase(angkorea) — Hosting(angkorea.com), Auth(텔레그램 봇 로그인 → 커스텀 토큰), Firestore(users·reports·tg_logins), Cloud Functions(`functions/`, asia-southeast1), Analytics(GA4 G-6BY5E8P3LV), Storage(단어 오디오)
* **콘텐츠 도구:** Python 3 (`pipeline/`: HWP·PDF 추출, OCR, SVG 그림 생성, 세트 검사)
* **음성:** 시제품은 기기 내장 TTS(Web Speech API), 운영은 Google Cloud TTS로 만든 MP3 예정

## ✨ 3. 핵심 기능 목록
### 단어앱 (`words/`)
* **주제 13개·단어 160여 개:** 표준교재 어휘 중 이모지로 표현 가능한 단어 (한국어·이모지·크메르어·영어·교재 과)
* **게임 6종:** 새 단어 카드, 그림 고르기, 단어 고르기, 듣고 고르기, 짝 맞추기, 글자(음절) 조합
* **레슨 흐름:** 새 단어 4개 → 소개·그림 고르기 → 짝 맞추기 → 듣기·글자 조합 섞어서 출제, 틀린 문제는 뒤에 다시 출제
* **간격 반복:** 단어별 숙련도 0~6, 복습 간격 0·1·2·4·7·15·30일, 홈에서 '복습하기'
* **동기 장치:** 연속 학습일, 하루 5분 목표 링, 효과음(Web Audio)·진동, 완료 화면 꽃가루
* **음성:** 기기 한국어 TTS(보통·느리게)
* **화면 언어:** 크메르어(기본)·영어·한국어, 뜻 언어 크메르어/영어 선택. 진도는 localStorage
### 모의고사 (`web/`)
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
 ┣ 📂 functions/               # Cloud Functions (TypeScript): login.ts(텔레그램 로그인), webhook.ts(봇 명령·답 분기), reports.ts(신고 알림), survey-defs/flow/schedule/export.ts(봇 후속 설문), survey-km/en/ko.ts(설문 문구), telegram.ts, messages.ts
 ┣ 📜 firestore.rules          # users(본인 읽기·설문/진도만 수정), reports(검사 후 생성), 나머지 금지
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
 ┣ 📂 words/                   # 단어앱 (Drops 스타일, 무료 유인 도구)
 ┃ ┗ 📂 src/
 ┃   ┣ 📜 App.tsx              # 화면 전환(홈→주제→레슨→완료), 레슨 생성
 ┃   ┣ 📂 data/                # topics.ts(주제·색), words.ts(단어 원자료)
 ┃   ┣ 📂 lib/                 # srs, lesson, storage, speech, sfx, i18n(+i18n-account), random, cloud(Firebase 지연 로딩·track), firebase(설정·로그인·DB·함수)
 ┃   ┣ 📂 state/               # useProgress(진도), useAccount(로그인·설문), useCloudSync(진도 서버 동기화), prompts(권유 시점·홈 카드)
 ┃   ┣ 📂 games/               # IntroCard, ChoiceGame(3종), MatchPairs, SpellTiles
 ┃   ┣ 📂 screens/             # Home, Topic, Lesson, Done, SettingsSheet, Overlays(로그인·설문·신고 창), LoginSheet, SurveySheet, ReportSheet, PrivacyPage(/privacy)
 ┃   ┣ 📂 components/          # ui.tsx: 물방울 이모지, 스피커, 링·막대 진행, 숙련도 점
 ┃   ┗ 📂 styles/              # base(색·공통), home(홈·주제·완료), game(레슨)
 ┗ 📂 web/                     # 모의고사 웹앱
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
### 단어앱
* **홈:** 연속 학습일·외운 단어·오늘 5분 링, 복습 카드, 주제 타일 -> 주제 / 복습 레슨 / 설정
* **주제:** 단어 목록(눌러서 듣기, 숙련도 점), 시작 -> 레슨
* **레슨:** 진행 막대, 게임 단계, 정답 표시·오답 안내 시트 -> 완료
* **완료:** 정답률·시간·배운 단어 -> 주제 / 홈
### 모의고사
* **시작 화면:** 시험 소개, 시작/이어서 풀기 -> 응시자 정보
* **응시자 정보 → 유의사항 → 소리 확인 → 대기(5초):** 공식 CBT 순서 -> 읽기
* **읽기:** 1~20번 자유 이동, 답안표 번호로 이동, 마지막에서 [다음] → 확인 창 -> 듣기 안내
* **듣기 안내:** "듣기 (20문항)" -> 듣기
* **듣기:** 21~40번 자동 재생·자동 진행, 시간 종료 시 자동 제출 -> 결과
* **결과:** 점수·유형별 정답률 -> 해설 / 다시 풀기
* **해설:** 문항별 내 답·정답·해설·듣기 대본 -> 결과

## 🔄 6. 데이터 흐름 및 아키텍처
* **단어앱:** words.ts 원자료 → lesson.ts 가 레슨 단계 생성 → 게임 결과(단어별 맞힘) → srs.applyLesson 으로 숙련도·연속일·학습 시간 갱신 → localStorage. 다음: Firebase·텔레그램 로그인, 설문 연결
* **모의고사:**
* 원본 자료(공개문제·교재) → `pipeline/extract` → 출제 범위 데이터(curriculum, 어휘 목록) → AI 출제 → `content/exams/<세트>` → `validate_exam.py` + 블라인드 풀이 검수 → 사람 검수
* `npm run content`가 세트와 그림을 `web/public/content`로 복사(그림 이름 해시화) → 웹은 `exam.json`만 받아 시험 진행
* 시험 상태는 `useReducer`(state/examState.ts)로 관리, 1초마다 tick, 진행 상황은 localStorage에 저장
* 제출 후 `answers.json`을 받아 브라우저에서 채점(시제품). 운영에서는 Cloud Functions가 채점하고 정답은 브라우저로 보내지 않는다

## 👤 단어앱 계정·측정 (2026-12-18)
* **텔레그램 로그인(봇 방식):** 앱이 `tgLoginStart`로 1회용 코드를 받아 `t.me/<봇>?start=login_<코드>` 링크를 연다 → 봇 웹훅(`tgWebhook`)이 코드에 사용자(uid `tg:<텔레그램id>`)를 적는다 → 앱이 2.5초마다 `tgLoginCheck`로 확인해 커스텀 토큰으로 로그인. 앱 안 브라우저(틱톡 등)의 팝업 차단을 피하려고 로그인 위젯 대신 이 방식을 씀. 봇 메시지의 `?login=<코드>` 링크로도 마무리 가능(15분 유효).
* **전화번호:** 로그인 직후 봇이 '연락처 보내기' 버튼을 보냄. 본인 번호만 `users/{uid}.phone` 에 저장. 설정 창의 링크(`?start=phone`)로 나중에 공유 가능.
* **로그인 권유 시점:** 첫 레슨은 로그인 없이. 레슨을 끝낼 때마다 권유하되 '나중에'를 누르면 그날은 안 물음(`state/prompts.tsx`). 홈에 권유 카드.
* **가입 설문 4문항(앱):** 지원 분야·정기 시험 응시 시기·공부 상태·**가장 걱정되는 것**(+기타 직접 쓰기) → `users/{uid}.survey`, 화면 언어 `users/{uid}.ui`. 코드 값은 `lib/i18n-account.ts` = `functions/src/survey-defs.ts`.
* **봇 후속 설문:** `surveyDaily`가 매일 저녁 7시(캄보디아)에 설문일 기준 1일차 B(하루 공부 시간 → 걱정별 맞춤 질문 → 해 본 해결 방법(복수) → 지금까지 쓴 돈), 3일차 C(가장 힘들었던 순간, 음성·글), 7일차 D(인터뷰 의향·시간대)를 보냄. 답 없으면 다음 날 1번만 다시 묻기. 버튼 답은 callback_query, '기타'·이야기는 글·음성으로 받음. 상태·답은 `users/{uid}.followup`. 사용자는 `/stop`으로 중단. 관리자는 `/report`로 CSV를 받고, 3일차 이야기는 관리자 대화로 바로 전달됨. 문구는 `survey-km/en/ko.ts`(크메르어 검수 전), 질문 기준 문서는 프로젝트 문서 `EPS_설문_질문안.md`.
  * **버튼 규칙:** 버튼이 살아 있는 메시지는 항상 하나(`followup.msgId`). 예전 메시지의 버튼은 답을 저장하지 않고 "이미 지난 질문이에요"로 바뀜. 잘못 누른 답은 다음 질문의 '◀ 이전 질문', 마지막 질문은 끝인사의 '◀ 마지막 답 고치기'로 고침.
* **진도 동기화:** 로그인 직후 서버(`users/{uid}.progress`, JSON 문자열)와 비교해 더 많이 배운 쪽을 씀. 이후 진도가 바뀌면 4초 뒤 업로드(`state/useCloudSync.ts`).
* **오류 신고:** 레슨 상단·주제 화면의 🚩 → `reports` 문서 → `onReport` 함수가 관리자 텔레그램(ADMIN_CHAT_ID)으로 알림.
* **개인정보:** 로그인 창에 수집 항목 한 줄, 전체는 `/privacy` (크메르어·영어·한국어). 봇에 `/delete` → `/deleteconfirm` 으로 계정·데이터 삭제.
* **사용 기록(GA4 이벤트):** topic_open, lesson_start, lesson_complete(정답률·초·단어 수), review_start, login_prompt(where), login_start, login_open_telegram, login, survey_complete/skip, report_sent, phone_link_click, language_change, logout.
* **Firebase 로딩:** `lib/cloud.ts`가 첫 화면 뒤 따로 불러온다(별도 청크 ~70KB gzip). 실패해도 학습은 그대로 동작.
* **휴대폰 뒤로가기:** 홈을 떠날 때 기록을 하나 쌓아 뒤로가기가 앱 안에서 한 단계 위로 이동(레슨→주제→홈).
* **봇 관리:** 배포 후 `tgSetup` 주소를 한 번 열어 웹훅 등록. 봇에 `/id` → 대화 id 확인 → `functions/.env` 의 ADMIN_CHAT_ID.

## 🔤 단어앱 (words/) 확장 — 2026-11-20
* **데이터:** 교재 1~60과 전체 2,202단어 (`pipeline/vocab/build_words.py` → `words/src/data/words.json`, `topics.json`). 이모지 없는 단어(1,530개)는 뜻 카드로 학습.
* **레슨:** 4단어씩. 남은 새 단어가 4개 미만이면 약한 복습 단어로 채움 (`lib/srs.ts`).
* **오디오:** `audios/words/{키}.m4a` (angkorea Storage 공개 읽기). 키 = 읽는 글자 sha1 앞 16자. 없으면 기기 TTS.
* **오디오 도구 `tools/audio/`:** Gemini TTS(Vertex, podo-speak 키)로 생성 `npm run generate`, 검수 화면 `npm run review` (127.0.0.1:5180). 검수 결과 `content/audio_review.json`.
* **호스팅:** Firebase Hosting(angkorea) — `firebase.json` public = `words/dist`. 배포 `firebase deploy --only hosting,storage`.

## 📝 7. 최근 주요 업데이트 내역
* [2026-12-25]: 봇 설문에서 예전 메시지 버튼 무시, '이전 질문'·'마지막 답 고치기' 버튼 추가
* [2026-12-22]: 신뢰 문구 추가 — 로그인 창·봇 로그인/환영 메시지·개인정보 처리방침에 "브로커 아님, 취업 약속·돈 요구 없음", 설문 창에 목적과 '일주일 동안 텔레그램 질문 3번' 예고, 봇 설문 시작 메시지에 답의 쓰임 안내
* [2026-12-22]: 가입 설문을 4문항(분야·응시 시기·공부 상태·가장 걱정되는 것)으로 바꾸고, 텔레그램 봇 후속 설문(1·3·7일차, `surveyDaily`)·`/stop`·`/report`(CSV) 추가
* [2026-12-18]: 단어앱에 텔레그램 봇 로그인·전화번호 공유·가입 설문·진도 동기화·오류 신고(텔레그램 알림)·개인정보 처리방침·GA4 이벤트 추가, Cloud Functions(`functions/`)·Firestore 규칙 신설, 휴대폰 뒤로가기·주제 화면 뒤로가기 단추 개선
* [2026-11-20]: 단어앱 전체 2,202단어·뜻 카드, TTS 오디오 생성·검수 도구, Firebase 호스팅 설정 추가
* [2026-11-20]: 유인 도구를 단어앱으로 전환 — `words/` 신설(주제 13개·단어 160여 개, 게임 6종, 간격 반복, 연속 학습일·5분 목표)
* [2026-10-15]: 0~1단계 완료 — 자료 추출(공개문제·교재 60과·어휘 2,200여 개), 40칸 설계도, 제1회 세트(S001) 40문항·그림 44개, 블라인드 검수 반영, CBT 시험 화면 시제품(PC·휴대폰)
