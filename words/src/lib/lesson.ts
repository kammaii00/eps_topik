import type { Word } from '../data/words';
import { WORDS } from '../data/words';
import { sample, shuffle } from './random';

// 레슨 한 번의 문제 순서(단계)를 만든다.
// 새 단어: 소개 카드 → 그림(뜻) 고르기 / 이후 짝 맞추기 → 듣기·단어 고르기·글자 조합을 섞어서 출제
// 이모지가 있는 단어는 그림으로, 없는 단어는 뜻 카드(크메르어·영어 뜻)로 보여 준다.

export type Face = 'emoji' | 'meaning'; // 보기 카드를 그림으로 보여 줄지, 뜻 글자로 보여 줄지

export type Step =
  | { kind: 'intro'; word: Word }
  | { kind: 'pickEmoji'; word: Word; options: Word[]; face: Face }
  | { kind: 'pickWord'; word: Word; options: Word[] }
  | { kind: 'listen'; word: Word; options: Word[]; face: Face }
  | { kind: 'match'; words: Word[] }
  | { kind: 'spell'; word: Word; tiles: string[] };

export type StepKind = Step['kind'];

// 글자 조합 문제에 쓸 한글 음절 목록 (띄어쓰기 제외, 읽는 글자 기준)
export function syllables(text: string): string[] {
  return Array.from(text.replace(/\s/g, ''));
}

// 글자 조합으로 낼 수 있는 단어인지 (한글 2~5글자)
function spellable(w: Word): boolean {
  const s = syllables(w.say);
  return s.length >= 2 && s.length <= 5 && s.every((c) => /[가-힣]/.test(c));
}

// 보기로 함께 내도 헷갈리지 않는 단어인지 (같은 뜻·같은 그림은 제외)
function clearlyDifferent(a: Word, b: Word, face: Face | 'ko'): boolean {
  if (a.id === b.id || a.ko === b.ko || a.say === b.say || a.en === b.en || a.km === b.km) return false;
  if (face === 'emoji') return !!b.emoji && b.emoji !== a.emoji;
  return true;
}

// 정답과 헷갈릴 만한 보기 3개를 같은 주제에서 먼저 고른다
function distractors(word: Word, face: Face | 'ko', n = 3): Word[] {
  const ok = (w: Word) => clearlyDifferent(word, w, face);
  const picked = sample(WORDS.filter((w) => w.topic === word.topic && ok(w)), n);
  if (picked.length < n) {
    const rest = WORDS.filter((w) => ok(w) && !picked.includes(w) && Math.abs(w.unit - word.unit) <= 10);
    picked.push(...sample(rest, n - picked.length));
  }
  return picked;
}

// 보기 모양을 정한다: 정답에 이모지가 있으면 그림, 없으면 뜻 글자
function faceOf(w: Word): Face {
  return w.emoji ? 'emoji' : 'meaning';
}

// 정답 + 오답 3개를 섞은 4지선다 보기
function options(word: Word, face: Face | 'ko'): Word[] {
  return shuffle([word, ...distractors(word, face)]);
}

// 글자 조합용 타일: 정답 글자 + 다른 단어 글자 2개를 섞는다
function spellTiles(word: Word): string[] {
  const own = syllables(word.say);
  const pool = WORDS.filter((w) => w.topic === word.topic && w.id !== word.id)
    .flatMap((w) => syllables(w.say))
    .filter((c) => /[가-힣]/.test(c) && !own.includes(c));
  return shuffle([...own, ...sample(Array.from(new Set(pool)), 2)]);
}

// 같은 단계를 다시 낼 때 쓰는 새 문제 (보기를 다시 섞음)
export function remakeStep(s: Step): Step {
  switch (s.kind) {
    case 'pickEmoji':
    case 'listen':
      return { ...s, options: options(s.word, s.face) };
    case 'pickWord':
      return { ...s, options: options(s.word, 'ko') };
    case 'spell':
      return { ...s, tiles: spellTiles(s.word) };
    default:
      return s;
  }
}

// 대상 단어들로 레슨 전체 단계를 만든다 (newIds 에 든 단어만 소개 카드를 보여 준다)
export function buildLesson(targets: Word[], newIds: Set<string>): Step[] {
  const steps: Step[] = [];
  for (const w of targets) {
    if (newIds.has(w.id)) steps.push({ kind: 'intro', word: w });
    steps.push({ kind: 'pickEmoji', word: w, options: options(w, faceOf(w)), face: faceOf(w) });
  }
  if (targets.length >= 3) steps.push({ kind: 'match', words: targets.slice(0, 4) });
  const mixed: Step[] = [];
  for (const w of targets) {
    mixed.push({ kind: 'listen', word: w, options: options(w, faceOf(w)), face: faceOf(w) });
    mixed.push(spellable(w) ? { kind: 'spell', word: w, tiles: spellTiles(w) } : { kind: 'pickWord', word: w, options: options(w, 'ko') });
  }
  steps.push(...shuffle(mixed));
  if (targets.length) {
    const last = targets[Math.floor(Math.random() * targets.length)];
    steps.push({ kind: 'pickWord', word: last, options: options(last, 'ko') });
  }
  return steps;
}

// 한 단계에 나온 단어 id 들 (채점용)
export function stepWordIds(s: Step): string[] {
  return s.kind === 'match' ? s.words.map((w) => w.id) : [s.word.id];
}

// 한 단계에 나온 모든 단어 (오디오 미리 받기용)
export function stepWords(s: Step): Word[] {
  if (s.kind === 'match') return s.words;
  if (s.kind === 'intro' || s.kind === 'spell') return [s.word];
  return s.options;
}
