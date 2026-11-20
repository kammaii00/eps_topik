import raw from './topics.json';

// 주제 = 표준교재의 과. 원자료는 pipeline/vocab/build_words.py 가 만든 topics.json

export interface Topic {
  id: string; // 'u1'
  unit: number;
  theme: string; // 교재 대주제(한국어)
  emoji: string;
  color: string; // 주제 배경색 (흰 글씨가 잘 보이는 진한 색)
  ko: string;
  km: string;
  en: string;
}

export interface Theme {
  ko: string;
  km: string;
  en: string;
}

// 교재 대주제의 크메르어·영어 이름
export const THEMES: Theme[] = [
  { ko: '기본 생활', km: 'ជីវិតមូលដ្ឋាន', en: 'Basics' },
  { ko: '일상 생활', km: 'ជីវិតប្រចាំថ្ងៃ', en: 'Daily life' },
  { ko: '공공 기관', km: 'ស្ថាប័នសាធារណៈ', en: 'Public offices' },
  { ko: '한국 문화의 이해', km: 'វប្បធម៌កូរ៉េ', en: 'Korean culture' },
  { ko: '직장 문화', km: 'វប្បធម៌កន្លែងធ្វើការ', en: 'Workplace culture' },
  { ko: '직무 한국어', km: 'ភាសាកូរ៉េសម្រាប់ការងារ', en: 'Korean for work' },
  { ko: '산업 안전 및 보건', km: 'សុវត្ថិភាព និងសុខភាព', en: 'Safety & health' },
  { ko: '법령 및 제도', km: 'ច្បាប់ និងប្រព័ន្ធ', en: 'Laws & systems' },
];

// Drops처럼 주제마다 다른 진한 단색을 돌려 쓴다
const PALETTE = ['#5b4bdb', '#1f6fd1', '#0b8193', '#0e8f6e', '#2e9e55', '#5e8f1f', '#d9861a', '#d4573b', '#c0392b', '#c93a7c', '#8a45d6', '#3d5a80'];

export const TOPICS: Topic[] = (raw as Omit<Topic, 'color'>[]).map((t, i) => ({ ...t, color: PALETTE[i % PALETTE.length] }));

// 주제 id 로 주제 정보를 찾는다
export function topicById(id: string): Topic {
  return TOPICS.find((t) => t.id === id) ?? TOPICS[0];
}

// 대주제 하나에 속한 주제들
export function topicsOfTheme(themeKo: string): Topic[] {
  return TOPICS.filter((t) => t.theme === themeKo);
}
