// angkorea Firebase Storage 에 단어 오디오를 올리고 내려받는 모듈.
// 경로: audios/words/{오디오 키}.m4a  (앱은 이 경로를 공개 주소로 읽는다 — storage.rules 참고)
import fs from 'node:fs';
import { cert, initializeApp } from 'firebase-admin/app';
import { getStorage } from 'firebase-admin/storage';
import { config, storageKeyPath } from './config.js';

const app = initializeApp({ credential: cert(JSON.parse(fs.readFileSync(storageKeyPath(), 'utf-8'))), storageBucket: config.storageBucket }, 'angkorea');
const bucket = getStorage(app).bucket();

export interface AudioMeta {
  size: number;
  updated: string; // RFC3339 — 로컬 캐시 신선도 비교 기준
}

// 오디오 키 → Storage 경로
export function pathOf(key: string): string {
  return `${config.storagePrefix}${key}.m4a`;
}

// 올라가 있는 단어 오디오 전체의 크기·갱신시각을 한 번에 읽는다
export async function listAudioMeta(): Promise<Map<string, AudioMeta>> {
  const [files] = await bucket.getFiles({ prefix: config.storagePrefix });
  const map = new Map<string, AudioMeta>();
  for (const f of files) {
    const m = /audios\/words\/(.+)\.m4a$/.exec(f.name);
    if (m) map.set(m[1], { size: Number(f.metadata.size ?? 0), updated: String(f.metadata.updated ?? '') });
  }
  return map;
}

// 오디오를 올리고 저장된 메타를 돌려준다. 재생성으로 바뀔 수 있어 브라우저 캐시는 1시간만 둔다
export async function uploadAudio(key: string, data: Buffer): Promise<AudioMeta> {
  const file = bucket.file(pathOf(key));
  await file.save(data, { contentType: 'audio/mp4', resumable: false, metadata: { cacheControl: 'public, max-age=3600' } });
  const md: any = file.metadata ?? {};
  if (md.updated) return { size: Number(md.size ?? data.length), updated: String(md.updated) };
  const [fetched] = await file.getMetadata();
  return { size: Number(fetched.size ?? data.length), updated: String(fetched.updated ?? '') };
}

// 오디오를 내려받는다 (없으면 null)
export async function downloadAudio(key: string): Promise<Buffer | null> {
  const file = bucket.file(pathOf(key));
  const [exists] = await file.exists();
  if (!exists) return null;
  const [buf] = await file.download();
  return buf;
}
