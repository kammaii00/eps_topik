// 오디오 검수 결과를 content/audio_review.json 에 보관한다 (git 추적 — 누가 어디까지 들었는지 남김)
import fs from 'node:fs';
import path from 'node:path';
import { config } from './config.js';

export interface ReviewEntry {
  ok: boolean;
  checked_at: string; // ISO8601
  regen_count: number; // 몇 번 재생성했는지 (문제 단어 파악용)
}

export type ReviewState = Record<string, ReviewEntry>;

// 저장된 검수 상태를 읽는다 (없거나 깨졌으면 빈 상태)
export function load(): ReviewState {
  try {
    return JSON.parse(fs.readFileSync(config.reviewFile, 'utf-8')) as ReviewState;
  } catch {
    return {};
  }
}

// 키를 정렬해 저장한다 (git diff 가 흔들리지 않게)
export function save(state: ReviewState): void {
  const sorted: ReviewState = {};
  for (const k of Object.keys(state).sort()) sorted[k] = state[k];
  fs.mkdirSync(path.dirname(config.reviewFile), { recursive: true });
  fs.writeFileSync(config.reviewFile, JSON.stringify(sorted, null, 2) + '\n', 'utf-8');
}

// 항목을 꺼내거나 기본값으로 만든다
function entry(state: ReviewState, key: string): ReviewEntry {
  return (state[key] ??= { ok: false, checked_at: '', regen_count: 0 });
}

// 여러 오디오의 확인 표시를 한 번에 바꾼다 (파일 쓰기 1회)
export function setOk(state: ReviewState, keys: string[], ok: boolean): void {
  const at = ok ? new Date().toISOString() : '';
  for (const k of keys) Object.assign(entry(state, k), { ok, checked_at: at });
  save(state);
}

// 재생성 횟수를 올리고, 새 오디오이므로 확인 표시를 지운다 (다시 들어야 한다)
export function bumpRegen(state: ReviewState, key: string): ReviewEntry {
  const e = entry(state, key);
  e.regen_count++;
  e.ok = false;
  e.checked_at = '';
  save(state);
  return e;
}
