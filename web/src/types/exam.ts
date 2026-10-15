// 모의고사 데이터 형식 (content/exams/<세트>/exam.json, answers.json 과 같은 구조)

export type Section = 'reading' | 'listening';
export type Speaker = '남' | '여';

export interface Option {
  text?: string;
  image?: string;
}

export interface ScriptLine {
  speaker: Speaker;
  text: string;
}

export interface ItemAudio {
  script: ScriptLine[];
  speakOptions?: boolean;
  optionsSpeaker?: Speaker;
  url?: string; // 운영 단계의 녹음 파일(MP3). 없으면 기기 음성(TTS)으로 읽는다
}

export interface Item {
  no: number;
  section: Section;
  type: string;
  question?: string;
  passage?: string;
  passageStyle?: 'word' | 'form';
  image?: string;
  options: Option[];
  optionsDisplay: 'text' | 'image' | 'hidden';
  audio?: ItemAudio;
}

export interface Group {
  range: [number, number];
  instruction: string;
}

export interface SectionFormat {
  from: number;
  to: number;
  minutes: number;
}

export interface Exam {
  id: string;
  title: string;
  status?: string;
  format: { reading: SectionFormat; listening: SectionFormat; pointsPerItem: number };
  groups: Group[];
  items: Item[];
}

export interface AnswerInfo {
  answer: number;
  units: number[];
  skill: string;
  explain: { ko: string; en: string; km?: string };
}

export type AnswerKey = Record<string, AnswerInfo>;

/** 문항 번호 → 고른 선택지(1~4) */
export type Responses = Record<number, number>;
