// 경로·환경변수·서비스 계정 키를 정하는 설정 모듈.
// TTS 는 Podo Speak 의 키와 GCP(Vertex AI)를 그대로 쓰고, 오디오는 angkorea Firebase Storage 에 올린다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const srcDir = path.dirname(fileURLToPath(import.meta.url));
export const toolDir = path.resolve(srcDir, '..');
export const repoRoot = path.resolve(toolDir, '..', '..');

// 이 폴더 .env 를 먼저 읽어 PODO_SPEAK_DIR 을 정한 뒤, Podo Speak 루트 .env(GEMINI_API_KEY)를 보탠다
dotenv.config({ path: path.join(toolDir, '.env') });
export const podoDir = path.resolve(toolDir, process.env.PODO_SPEAK_DIR ?? '../../../podo_speak');
dotenv.config({ path: path.join(podoDir, '.env') });

// 폴더 안에서 *firebase-adminsdk*.json 키 파일을 찾는다 (없으면 null)
function findKey(dir: string, hint?: string): string | null {
  if (!fs.existsSync(dir)) return null;
  const found = fs.readdirSync(dir).filter((f) => /firebase-adminsdk.*\.json$/.test(f));
  const pick = found.find((f) => !hint || f.includes(hint)) ?? found[0];
  return pick ? path.join(dir, pick) : null;
}

// angkorea 업로드용 서비스 계정 키 (tools/audio 폴더)
export function storageKeyPath(): string {
  const explicit = process.env.STORAGE_CREDENTIALS;
  if (explicit && fs.existsSync(explicit)) return explicit;
  const p = findKey(toolDir, 'angkorea');
  if (!p) {
    throw new Error(
      'angkorea 서비스 계정 키가 없습니다. Firebase 콘솔 → 프로젝트 설정 → 서비스 계정 → "새 비공개 키 생성"으로 받은\n' +
        `JSON 파일을 ${toolDir} 에 넣어 주세요.`
    );
  }
  return p;
}

// TTS(Vertex AI)용 Podo Speak 서비스 계정 키
export function ttsKeyPath(): string {
  const explicit = process.env.TTS_CREDENTIALS;
  if (explicit && fs.existsSync(explicit)) return explicit;
  const p = findKey(path.join(podoDir, 'tools', 'content_importer'), 'podo-speak');
  if (!p) throw new Error(`Podo Speak 서비스 계정 키를 찾지 못했습니다: ${podoDir}/tools/content_importer`);
  return p;
}

export const config = {
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET ?? 'angkorea.firebasestorage.app',
  storagePrefix: 'audios/words/',

  ttsModel: process.env.TTS_MODEL ?? 'gemini-3.1-flash-tts-preview',
  ttsVoice: process.env.TTS_VOICE ?? 'Aoede',
  ttsStyle: process.env.TTS_STYLE ?? 'Read this Korean word in a calm, clear, natural tone.',
  geminiApiKey: process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY ?? '',
  // 기본은 Vertex AI: AI Studio TTS 는 모델당 하루 100건이라 2,000개 넘는 단어에는 모자란다
  useVertex: (process.env.GEMINI_BACKEND ?? 'vertex') === 'vertex',
  gcpProject: process.env.GCP_PROJECT ?? 'podo-speak',
  gcpLocation: process.env.GCP_LOCATION ?? 'global', // TTS 미리보기 모델은 global 에만 있다

  ttsRpm: Number(process.env.TTS_RPM ?? 30),
  ttsConcurrency: Number(process.env.TTS_CONCURRENCY ?? 4),
  storageConcurrency: Number(process.env.STORAGE_CONCURRENCY ?? 16),
  minAudioBytes: Number(process.env.MIN_AUDIO_BYTES ?? 2048),

  wordsFile: path.join(repoRoot, 'words', 'src', 'data', 'words.json'),
  topicsFile: path.join(repoRoot, 'words', 'src', 'data', 'topics.json'),
  reviewFile: path.join(repoRoot, 'content', 'audio_review.json'),
};
