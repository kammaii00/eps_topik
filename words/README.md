# EPS 단어 (eps-words)

Drops 스타일의 EPS-TOPIK 단어 학습 웹앱. 무료 배포용(사람 모으기 도구).

## 실행
```bash
cd words
npm install
npm run dev      # 개발 서버 (휴대폰에서 같은 와이파이로 접속 가능)
npm run build    # dist/ 에 배포용 파일 생성
```

## 구조
- `src/data/` 주제 13개(`topics.ts`), 단어 160여 개(`words.ts`: 한국어·이모지·크메르어·영어·교재 과)
- `src/lib/` 간격 반복(`srs.ts`), 레슨 구성(`lesson.ts`), 저장(`storage.ts`), 음성(`speech.ts`), 효과음(`sfx.ts`), 화면 문구(`i18n.ts`)
- `src/games/` 게임 6종: 새 단어 카드, 그림 고르기·단어 고르기·듣고 고르기(`ChoiceGame`), 짝 맞추기, 글자 조합
- `src/screens/` 홈·주제·레슨·완료·설정

## 단어 추가
`src/data/words.ts` 의 주제 배열에 `['한국어', '이모지', '크메르어', 'English', 과]` 한 줄을 넣으면 된다.
크메르어 뜻과 화면 문구는 원어민 검수 전이다.
