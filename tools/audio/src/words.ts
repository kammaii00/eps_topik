// 단어앱 데이터(words.json)를 읽어 '오디오 단위' 목록으로 묶는다.
// 같은 글자를 읽는 단어(예: 여러 과의 '배')는 오디오 하나를 같이 쓴다.
import fs from 'node:fs';
import { config } from './config.js';

export interface WordRow {
  id: string;
  unit: number;
  ko: string;
  say: string;
  km: string;
  en: string;
  emoji: string | null;
  audio: string;
}

export interface Clip {
  key: string; // 오디오 파일 이름 (읽는 글자 해시)
  say: string; // TTS 로 읽을 글자
  words: WordRow[]; // 이 오디오를 쓰는 단어들
  unit: number; // 처음 나오는 과 (검수 화면 묶음 기준)
}

export interface TopicRow {
  unit: number;
  ko: string;
  emoji: string;
}

// words.json 을 읽어 오디오 단위로 묶는다 (교재 순서 유지)
export function loadClips(): Clip[] {
  const words = JSON.parse(fs.readFileSync(config.wordsFile, 'utf-8')) as WordRow[];
  const map = new Map<string, Clip>();
  for (const w of words) {
    let c = map.get(w.audio);
    if (!c) {
      c = { key: w.audio, say: w.say, words: [], unit: w.unit };
      map.set(w.audio, c);
    }
    c.words.push(w);
  }
  return [...map.values()].sort((a, b) => a.unit - b.unit);
}

// topics.json 을 읽는다 (검수 화면의 과 제목)
export function loadTopics(): TopicRow[] {
  return JSON.parse(fs.readFileSync(config.topicsFile, 'utf-8')) as TopicRow[];
}
