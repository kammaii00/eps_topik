// 화면 문구(크메르어·영어·한국어). 학습 단어 자체는 항상 한국어로 보여 준다.
// ※ 크메르어 문구는 원어민 검수 전이다.

import { ACCOUNT_TEXT } from './i18n-account';

export type UiLang = 'km' | 'en' | 'ko';
export type MeanLang = 'km' | 'en';

const BASE = {
  appSub: { km: 'រៀនពាក្យ EPS-TOPIK ៥ នាទីក្នុងមួយថ្ងៃ', en: 'EPS-TOPIK words, 5 minutes a day', ko: '하루 5분 EPS-TOPIK 단어' },
  streak: { km: 'ថ្ងៃជាប់គ្នា', en: 'day streak', ko: '일 연속' },
  learned: { km: 'ពាក្យបានរៀន', en: 'words learned', ko: '외운 단어' },
  today: { km: 'ថ្ងៃនេះ', en: 'today', ko: '오늘' },
  min: { km: 'នាទី', en: 'min', ko: '분' },
  review: { km: 'រំលឹកពាក្យចាស់', en: 'Review', ko: '복습하기' },
  reviewSub: { km: 'ពាក្យដែលត្រូវរំលឹកថ្ងៃនេះ', en: 'words to review today', ko: '오늘 복습할 단어' },
  topics: { km: 'ប្រធានបទ', en: 'Topics', ko: '주제' },
  start: { km: 'ចាប់ផ្ដើម', en: 'Start', ko: '시작' },
  practice: { km: 'ហាត់ម្ដងទៀត', en: 'Practice again', ko: '다시 연습' },
  newWords: { km: 'ពាក្យថ្មី', en: 'new words', ko: '새 단어' },
  newWord: { km: 'ពាក្យថ្មី', en: 'New word', ko: '새 단어' },
  gotIt: { km: 'យល់ហើយ', en: 'Got it', ko: '알겠어요' },
  tapHear: { km: 'ចុចដើម្បីស្ដាប់', en: 'Tap to listen', ko: '눌러서 듣기' },
  pickEmoji: { km: 'ជ្រើសរើសរូបភាពដែលត្រូវ', en: 'Choose the picture', ko: '맞는 그림을 고르세요' },
  pickMeaning: { km: 'ជ្រើសរើសអត្ថន័យដែលត្រូវ', en: 'Choose the meaning', ko: '맞는 뜻을 고르세요' },
  pickWord: { km: 'ជ្រើសរើសពាក្យដែលត្រូវ', en: 'Choose the word', ko: '맞는 단어를 고르세요' },
  listen: { km: 'ស្ដាប់ ហើយជ្រើសរើស', en: 'Listen and choose', ko: '듣고 고르세요' },
  match: { km: 'ផ្គូផ្គងពាក្យ និងរូបភាព', en: 'Match the pairs', ko: '짝을 맞추세요' },
  spell: { km: 'តម្រៀបតួអក្សរ', en: 'Build the word', ko: '글자를 순서대로 누르세요' },
  correct: { km: 'ត្រឹមត្រូវ!', en: 'Correct!', ko: '정답!' },
  wrong: { km: 'ចម្លើយត្រឹមត្រូវគឺ', en: 'The answer is', ko: '정답은' },
  next: { km: 'បន្ត', en: 'Continue', ko: '계속' },
  doneTitle: { km: 'ល្អណាស់!', en: 'Great job!', ko: '잘했어요!' },
  doneSub: { km: 'មេរៀនបានបញ្ចប់', en: 'Lesson complete', ko: '레슨 완료' },
  accuracy: { km: 'ភាពត្រឹមត្រូវ', en: 'accuracy', ko: '정답률' },
  home: { km: 'ទំព័រដើម', en: 'Home', ko: '처음으로' },
  settings: { km: 'ការកំណត់', en: 'Settings', ko: '설정' },
  uiLang: { km: 'ភាសាកម្មវិធី', en: 'App language', ko: '화면 언어' },
  meanLang: { km: 'ភាសាអត្ថន័យ', en: 'Meaning language', ko: '뜻 언어' },
  sound: { km: 'សំឡេងប្រតិកម្ម', en: 'Sound effects', ko: '효과음' },
  close: { km: 'បិទ', en: 'Close', ko: '닫기' },
  allLearned: { km: 'បានរៀនគ្រប់ពាក្យហើយ', en: 'All words learned', ko: '모든 단어를 배웠어요' },
  quitAsk: { km: 'ចាកចេញពីមេរៀន?', en: 'Quit this lesson?', ko: '레슨을 그만둘까요?' },
  quit: { km: 'ចាកចេញ', en: 'Quit', ko: '그만두기' },
  stay: { km: 'រៀនបន្ត', en: 'Keep going', ko: '계속하기' },
  notOfficial: {
    km: 'មិនមែនជាសេវាផ្លូវការរបស់ EPS-TOPIK ទេ',
    en: 'Not an official EPS-TOPIK service',
    ko: 'EPS-TOPIK 공식 서비스가 아닙니다',
  },
} as const;

const S = { ...BASE, ...ACCOUNT_TEXT };

export type TextKey = keyof typeof S;

// 화면 언어에 맞는 문구를 돌려준다
export function t(lang: UiLang, key: TextKey): string {
  return S[key][lang];
}

// 선택지처럼 km/en/ko 칸을 가진 항목에서 화면 언어 글자를 고른다
export function pick(item: { km: string; en: string; ko: string }, lang: UiLang): string {
  return item[lang];
}

// 단어나 주제의 뜻을 설정한 뜻 언어로 고른다
export function meaning(item: { km: string; en: string }, lang: MeanLang): string {
  return lang === 'km' ? item.km : item.en;
}
