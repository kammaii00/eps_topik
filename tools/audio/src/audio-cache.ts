// 검수 서버용 오디오 로컬 캐시·백업. (Podo Speak 임포터의 audio-cache.ts 와 같은 방식)
// 매번 Storage 를 왕복하지 않도록 .cache/audio 에 두고, 재생성 직전 원본을 .cache/backup 에 1단계만 남긴다.
import fs from 'node:fs';
import path from 'node:path';
import { config, toolDir } from './config.js';
import { pMap } from './concurrency.js';
import { downloadAudio, listAudioMeta, type AudioMeta } from './storage.js';

const cacheDir = path.join(toolDir, '.cache', 'audio');
const backupDir = path.join(toolDir, '.cache', 'backup');
fs.mkdirSync(cacheDir, { recursive: true });
fs.mkdirSync(backupDir, { recursive: true });

const cachePath = (k: string) => path.join(cacheDir, `${k}.m4a`);
const backupPath = (k: string) => path.join(backupDir, `${k}.m4a`);

// 캐시에 있으면 바로, 없으면 Storage 에서 받아 저장한 뒤 돌려준다
export async function getAudio(key: string): Promise<Buffer | null> {
  const p = cachePath(key);
  if (fs.existsSync(p)) return fs.promises.readFile(p);
  const buf = await downloadAudio(key);
  if (buf) await fs.promises.writeFile(p, buf);
  return buf;
}

// 캐시 파일 수정시각을 Storage 갱신시각에 맞춘다 (다음 실행의 신선도 비교 기준)
async function stamp(key: string, updated: string): Promise<void> {
  const t = new Date(updated);
  if (!isNaN(t.getTime())) await fs.promises.utimes(cachePath(key), t, t).catch(() => {});
}

// 캐시가 Storage 의 현재 오디오와 같은지 크기·시각으로 판정한다
function isFresh(key: string, meta: AudioMeta): boolean {
  try {
    const st = fs.statSync(cachePath(key));
    return st.size === meta.size && Math.abs(st.mtimeMs - Date.parse(meta.updated)) < 1000;
  } catch {
    return false;
  }
}

// Storage 목록과 비교해 캐시에 없거나 낡은 오디오만 내려받고, 존재하는 키 집합을 돌려준다
export async function prefetch(keys: string[]): Promise<{ found: Set<string>; downloaded: number }> {
  const all = await listAudioMeta();
  const stale = keys.filter((k) => all.has(k) && !isFresh(k, all.get(k)!));
  await pMap(stale, config.storageConcurrency, async (k) => {
    const buf = await downloadAudio(k);
    if (!buf) return;
    await fs.promises.writeFile(cachePath(k), buf);
    await stamp(k, all.get(k)!.updated);
  });
  return { found: new Set(keys.filter((k) => all.has(k))), downloaded: stale.length };
}

// 새 오디오로 캐시를 갱신한다
export async function putAudio(key: string, data: Buffer, meta?: AudioMeta): Promise<void> {
  await fs.promises.writeFile(cachePath(key), data);
  if (meta?.updated) await stamp(key, meta.updated);
}

// 재생성 직전 오디오를 백업한다 (직전 1개만)
export async function backup(key: string): Promise<void> {
  if (fs.existsSync(cachePath(key))) await fs.promises.copyFile(cachePath(key), backupPath(key));
}

// 되돌릴 백업이 있는지
export function hasBackup(key: string): boolean {
  return fs.existsSync(backupPath(key));
}

// 백업을 읽는다 (없으면 null)
export async function readBackup(key: string): Promise<Buffer | null> {
  return fs.existsSync(backupPath(key)) ? fs.promises.readFile(backupPath(key)) : null;
}

// 되돌리기를 마친 뒤 백업을 지운다
export async function dropBackup(key: string): Promise<void> {
  await fs.promises.rm(backupPath(key), { force: true });
}
