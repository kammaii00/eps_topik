// 봇 설문(가입 다음 날·3일차·7일차)의 질문 구성과 답 코드. 문구는 survey-km/en/ko.ts.
// 기준 문서: 프로젝트 문서 claude/EPS_설문_질문안.md

export type Lang = 'km' | 'en' | 'ko';

// 앱 가입 설문 A4 '가장 걱정되는 것' 코드 (앱 lib/i18n-account.ts 와 같아야 함)
export const CONCERNS = ['study', 'score', 'fitness', 'interview', 'select', 'money', 'scam', 'life', 'other'] as const;
export type Concern = (typeof CONCERNS)[number];
export type ButtonConcern = Exclude<Concern, 'other'>;

// 질문별 답 코드 (문구 배열과 순서가 같아야 함). 'other' 는 고르면 글·음성을 이어서 받는다
export const CODES = {
  daily: ['lt15', '15-30', '30-60', 'gt60'],
  b1: {
    study: ['fast_listening', 'vocab', 'grammar', 'long_reading', 'no_time', 'alone', 'where_start', 'other'],
    score: ['low_before', 'listening', 'reading', 'time', 'cbt', 'unknown_level', 'other'],
    fitness: ['what', 'criteria', 'practice', 'weak', 'other'],
    interview: ['what', 'understand', 'answer', 'partner', 'nervous', 'other'],
    select: ['before_test', 'waiting', 'expired', 'process', 'other'],
    money: ['academy', 'exam_fee', 'documents', 'no_income', 'departure', 'debt', 'other'],
    scam: ['pay_offer', 'fake_info', 'doc_scam', 'worry_only', 'other'],
    life: ['work_korean', 'hard_work', 'relations', 'wage', 'lonely', 'food', 'no_help', 'other'],
  } satisfies Record<ButtonConcern, string[]>,
  b2: ['academy', 'youtube', 'app', 'friends', 'groups', 'paid_agent', 'nothing', 'other'],
  b3: ['0', 'lt10', '10-30', '30-100', '100-200', '200-300', 'gt300'],
  d: ['yes', 'no'],
  d2: ['weekday_day', 'weekday_evening', 'weekend'],
} as const;

export interface Q {
  q: string;
  o: string[];
}

// 한 언어의 설문 문구 묶음. {concern}, {text} 는 보낼 때 채운다
export interface SurveyText {
  concern: Record<Concern, string>;
  bIntro: string;
  stopHint: string;
  daily: Q;
  b1: Record<ButtonConcern, Q>;
  b1OtherConcern: string;
  otherPrompt: string;
  b2: Q & { done: string };
  b3: Q;
  bThanks: string;
  c: string;
  cThanks: string;
  d: Q;
  d2: Q;
  dYes: string;
  dNo: string;
  reminder: string;
  back: string; // 다음 질문에 붙는 '이전 질문' 버튼
  fixLast: string; // 끝인사에 붙는 '마지막 답 고치기' 버튼
  stale: string; // 예전 메시지의 버튼을 눌렀을 때
  stopped: string;
}

// 설문 단계와 가입(설문 답) 후 며칠째에 보내는지
export const STAGES = [
  { id: 'B', day: 1 },
  { id: 'C', day: 3 },
  { id: 'D', day: 7 },
] as const;
export type StageId = (typeof STAGES)[number]['id'];
