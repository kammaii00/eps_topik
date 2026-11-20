// 검수 서버의 JSON API: 목록·재생성·되돌리기·확인 표시·오디오 전달.
import type { IncomingMessage, ServerResponse } from 'node:http';
import { config } from './config.js';
import { friendlyTtsError, withRetry } from './concurrency.js';
import * as cache from './audio-cache.js';
import * as review from './review-state.js';
import { uploadAudio } from './storage.js';
import { synthesizeM4a } from './tts.js';
import { loadClips, loadTopics, type Clip } from './words.js';

const clips = loadClips();
const byKey = new Map(clips.map((c) => [c.key, c]));
const state = review.load();
let found = new Set<string>(); // Storage 에 오디오가 있는 키

// 시작할 때 Storage 와 맞춰 캐시를 채운다
export async function warmUp(): Promise<void> {
  const r = await cache.prefetch(clips.map((c) => c.key));
  found = r.found;
  console.log(`   오디오 ${found.size}/${clips.length}개 있음 (새로 받은 것 ${r.downloaded}개)`);
}

// JSON 응답을 보낸다
function json(res: ServerResponse, code: number, body: unknown): void {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

// 요청 본문 JSON 을 읽는다
async function readBody(req: IncomingMessage): Promise<any> {
  let s = '';
  for await (const chunk of req) s += chunk;
  return s ? JSON.parse(s) : {};
}

// 화면에 넘길 오디오 한 줄 정보
function row(c: Clip) {
  const r = state[c.key];
  const w = c.words[0];
  return {
    key: c.key,
    say: c.say,
    unit: c.unit,
    ko: [...new Set(c.words.map((x) => x.ko))].join(' · '),
    km: w.km,
    en: w.en,
    emoji: w.emoji,
    has: found.has(c.key),
    ok: !!r?.ok,
    regen: r?.regen_count ?? 0,
    undo: cache.hasBackup(c.key),
  };
}

// 과 목록(제목 포함)과 오디오 전체
function list() {
  const topics = loadTopics().map((t: any) => ({ unit: t.unit, ko: t.ko, km: t.km, emoji: t.emoji }));
  return { voice: config.ttsVoice, style: config.ttsStyle, topics, clips: clips.map(row) };
}

// 새로 만들어 올리고 캐시를 바꾼다 (재생성·새로 만들기 공통)
async function regenerate(key: string, voice?: string, style?: string) {
  const c = byKey.get(key);
  if (!c) throw new Error('없는 오디오입니다.');
  let buf: Buffer;
  try {
    buf = await withRetry(() => synthesizeM4a(c.say, { voice, style }));
  } catch (e) {
    throw friendlyTtsError(e);
  }
  if (buf.length < config.minAudioBytes) throw new Error(`오디오가 너무 작습니다(${buf.length}B). 다시 시도하세요.`);
  if (found.has(key)) await cache.backup(key);
  const meta = await uploadAudio(key, buf);
  await cache.putAudio(key, buf, meta);
  found.add(key);
  review.bumpRegen(state, key);
  return row(c);
}

// 직전 오디오로 되돌린다
async function undo(key: string) {
  const c = byKey.get(key);
  const buf = await cache.readBackup(key);
  if (!c || !buf) throw new Error('되돌릴 이전 오디오가 없습니다.');
  const meta = await uploadAudio(key, buf);
  await cache.putAudio(key, buf, meta);
  await cache.dropBackup(key);
  return row(c);
}

// /api/* 요청을 처리한다. 처리했으면 true
export async function handleApi(req: IncomingMessage, res: ServerResponse, url: URL): Promise<boolean> {
  const p = url.pathname;
  try {
    if (req.method === 'GET' && p === '/api/list') return json(res, 200, list()), true;
    if (req.method === 'GET' && p.startsWith('/api/audio/')) {
      const buf = await cache.getAudio(p.slice('/api/audio/'.length).replace(/\W/g, ''));
      if (!buf) return json(res, 404, { error: '오디오 없음' }), true;
      res.writeHead(200, { 'Content-Type': 'audio/mp4', 'Cache-Control': 'no-store' });
      res.end(buf);
      return true;
    }
    if (req.method !== 'POST') return false;
    const b = await readBody(req);
    if (p === '/api/regen') return json(res, 200, await regenerate(b.key, b.voice || undefined, b.style || undefined)), true;
    if (p === '/api/undo') return json(res, 200, await undo(b.key)), true;
    if (p === '/api/ok') {
      const keys: string[] = (b.keys ?? [b.key]).filter((k: string) => byKey.has(k) && found.has(k));
      review.setOk(state, keys, !!b.ok);
      return json(res, 200, { rows: keys.map((k) => row(byKey.get(k)!)) }), true;
    }
    return false;
  } catch (e: any) {
    json(res, 500, { error: String(e?.message ?? e) });
    return true;
  }
}
