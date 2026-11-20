import type { Word } from '../data/words';
import type { Progress, WordRec } from './storage';
import { dateKey } from './storage';

// 간격 반복(잘 아는 단어일수록 복습 간격을 늘림) 규칙

const DAY = 24 * 60 * 60 * 1000;
const INTERVAL_DAYS = [0, 1, 2, 4, 7, 15, 30];
export const MAX_LV = INTERVAL_DAYS.length - 1;

// 한 단어의 레슨 결과(맞힘/틀림)를 반영한 새 기록을 만든다
export function nextRec(rec: WordRec | undefined, ok: boolean, now = Date.now()): WordRec {
  const prev = rec ?? { lv: 0, due: 0, seen: 0, miss: 0 };
  let lv: number;
  if (prev.lv === 0) lv = ok ? 2 : 1;
  else lv = ok ? Math.min(prev.lv + 1, MAX_LV) : Math.max(prev.lv - 1, 1);
  return { lv, due: now + INTERVAL_DAYS[lv] * DAY, seen: prev.seen + 1, miss: prev.miss + (ok ? 0 : 1) };
}

// 복습할 때가 된 단어들 (오래 기다린 순)
export function dueWords(p: Progress, all: Word[], now = Date.now()): Word[] {
  return all
    .filter((w) => p.words[w.id] && p.words[w.id].due <= now)
    .sort((a, b) => p.words[a.id].due - p.words[b.id].due);
}

// 아직 한 번도 배우지 않은 단어인지
export function isNew(p: Progress, w: Word): boolean {
  return !p.words[w.id];
}

// 주제 안에서 다음 레슨에 쓸 단어를 고른다.
// 새 단어를 먼저 넣고, 4개가 안 되면 이미 배운 단어 중 약한 것(숙련도 낮고 복습이 급한 순)으로 채운다.
export function pickLessonWords(p: Progress, topicWords: Word[], size = 4): Word[] {
  const fresh = topicWords.filter((w) => isNew(p, w)).slice(0, size);
  if (fresh.length >= size) return fresh;
  const weak = topicWords
    .filter((w) => !isNew(p, w))
    .sort((a, b) => p.words[a.id].lv - p.words[b.id].lv || p.words[a.id].due - p.words[b.id].due);
  return [...fresh, ...weak.slice(0, size - fresh.length)];
}

// 레슨 결과를 진도 전체에 반영한다 (단어 기록, 오늘 학습 시간, 연속 학습일)
export function applyLesson(p: Progress, results: Record<string, boolean>, ms: number): Progress {
  const words = { ...p.words };
  for (const [id, ok] of Object.entries(results)) words[id] = nextRec(words[id], ok);
  const today = dateKey();
  const yesterday = dateKey(new Date(Date.now() - DAY));
  let { count, last } = p.streak;
  if (last !== today) count = last === yesterday ? count + 1 : 1;
  last = today;
  const todayMs = p.today.date === today ? p.today.ms + ms : ms;
  return { ...p, words, streak: { count, last }, today: { date: today, ms: todayMs } };
}

// 연속 학습일 표시값 (어제도 오늘도 안 했으면 0)
export function liveStreak(p: Progress): number {
  const today = dateKey();
  const yesterday = dateKey(new Date(Date.now() - DAY));
  return p.streak.last === today || p.streak.last === yesterday ? p.streak.count : 0;
}
