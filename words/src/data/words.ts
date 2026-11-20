import raw from './words.json';

// EPS-TOPIK 표준교재 어휘 전체(약 2,200개).
// 원자료는 pipeline/vocab/ (km_*.tsv 에서 크메르어·이모지 수정 → build_words.py 실행)
// ※ 크메르어 뜻은 원어민 검수 전이다.

export interface Word {
  id: string; // 'u12-버스 정류장'
  topic: string; // 'u12'
  unit: number;
  ko: string; // 화면 표기
  say: string; // 읽는 글자(TTS·글자 조합용)
  emoji: string | null; // 없으면 뜻 카드로 보여 준다
  km: string;
  en: string;
  audio: string; // 오디오 파일 이름(읽는 글자 해시)
}

export const WORDS: Word[] = raw as Word[];

// 주제 하나에 속한 단어만 교재 순서대로 돌려준다
export function wordsOfTopic(topicId: string): Word[] {
  return WORDS.filter((w) => w.topic === topicId);
}
