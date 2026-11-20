# 단어 오디오 도구 (Podo Speak 방식)

단어앱(`words/`)의 발음 오디오를 **Gemini TTS**로 만들어 **Firebase Storage(angkorea)** 에 올리고,
내 컴퓨터에서 직접 들어 보며 마음에 안 드는 것을 다시 만드는 도구입니다.

- 오디오 주소: `audios/words/{키}.m4a` (키 = 읽는 글자의 해시, 같은 글자는 오디오 1개 공유)
- 앱은 이 주소를 바로 재생하고, 아직 없으면 기기 음성(TTS)으로 대신 읽습니다.
- 검수 결과는 `content/audio_review.json` 에 남습니다 (git 으로 관리).

## 1. 처음 한 번 준비

1. Firebase 콘솔 → angkorea → **Storage 시작** (요금제 Blaze 필요)
2. 프로젝트 설정 → 서비스 계정 → **새 비공개 키 생성** → 받은 `angkorea-firebase-adminsdk-….json` 을 이 폴더(`tools/audio/`)에 넣기
   - 이 파일은 `.gitignore` 로 커밋되지 않습니다. 절대 공유하지 마세요.
3. TTS 는 Podo Speak 의 Vertex AI 키(`podo_speak/tools/content_importer/*podo-speak*.json`)를 그대로 씁니다.
   폴더 위치가 다르면 `.env` 에 `PODO_SPEAK_DIR=` 로 알려 주세요 (`.env.example` 참고).
4. 설치: `npm install`

## 2. 오디오 만들기

```bash
npm run generate:dry          # 만들 개수만 확인
npm run generate              # Storage 에 없는 것만 생성·업로드 (약 2,170개)
npm run generate -- --units 1-5   # 일부 과만
npm run generate -- --force   # 목소리를 바꾼 뒤 전부 다시
```

중간에 멈춰도 다시 실행하면 남은 것만 이어서 만듭니다.

## 3. 듣고 고르기 (검수 화면)

```bash
npm run review     # → http://127.0.0.1:5180
```

| 키 | 동작 |
|---|---|
| Space | 재생 |
| J / K (↓ / ↑) | 다음 / 이전 (자동재생) |
| Enter | 확인 표시하고 다음 |
| R | 재생성 (위쪽 목소리·스타일 적용) |
| U | 직전 오디오로 되돌리기 |
| C | 확인 표시 켜기/끄기 |

- 과 제목 옆 **이 과 전체 확인** 으로 한 번에 표시할 수 있습니다.
- 재생성하면 앱 사용자에게는 최대 1시간 뒤(브라우저 캐시)부터 새 소리가 들립니다.
