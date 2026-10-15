import { createContext, useContext, useState, type ReactNode } from 'react';
import { readJson, writeJson } from './storage';

// 화면 안내 문구 (시험 문제 자체는 실제 시험처럼 한국어만 쓴다)
// 크메르어(km)는 초안이므로 현지 검수자 확인이 필요하다.
export type Lang = 'ko' | 'en' | 'km';

const STRINGS = {
  brand: { ko: 'EPS 모의고사', en: 'EPS Mock Test', km: 'ការប្រឡងសាកល្បង EPS' },
  unofficial: {
    ko: '공식 시험과 무관한 연습용 서비스입니다.',
    en: 'Practice service, not affiliated with the official test.',
    km: 'នេះជាសេវាហាត់សម មិនពាក់ព័ន្ធនឹងការប្រឡងផ្លូវការទេ។',
  },
  start: { ko: '시작하기', en: 'Start', km: 'ចាប់ផ្តើម' },
  resume: { ko: '이어서 풀기', en: 'Resume', km: 'បន្តធ្វើ' },
  restart: { ko: '처음부터', en: 'Start over', km: 'ចាប់ផ្តើមឡើងវិញ' },
  examSummary: {
    ko: '40문항 · 50분 · 읽기 25분 → 듣기 25분',
    en: '40 questions · 50 min · Reading 25 → Listening 25',
    km: '៤០ សំណួរ · ៥០ នាទី · អាន ២៥ → ស្តាប់ ២៥',
  },
  confirm: { ko: '확인', en: 'Confirm', km: 'បញ្ជាក់' },
  cancel: { ko: '취소', en: 'Cancel', km: 'បោះបង់' },
  next: { ko: '다음', en: 'Next', km: 'បន្ទាប់' },
  prev: { ko: '이전', en: 'Previous', km: 'មុន' },
  submit: { ko: '답안 제출', en: 'Submit Answers', km: 'ដាក់ចម្លើយ' },
  reading: { ko: '읽기', en: 'Reading', km: 'ការអាន' },
  listening: { ko: '듣기', en: 'Listening', km: 'ការស្តាប់' },
  remain: { ko: '남은 시간', en: 'Remain time', km: 'ពេលនៅសល់' },
  answerSheet: { ko: '답안표', en: 'Answer sheet', km: 'សន្លឹកចម្លើយ' },
  close: { ko: '닫기', en: 'Close', km: 'បិទ' },
  infoTitle: { ko: '응시자 정보 확인', en: 'Examinee information', km: 'ពិនិត្យព័ត៌មានបេក្ខជន' },
  infoGuide: {
    ko: '본인의 응시 정보를 확인하고 이상이 없으면 [확인] 버튼을 누르십시오.',
    en: 'Check your information and press [Confirm].',
    km: 'សូមពិនិត្យព័ត៌មានរបស់អ្នក ហើយចុច [បញ្ជាក់]។',
  },
  name: { ko: '이름', en: 'Name', km: 'ឈ្មោះ' },
  seat: { ko: '좌석 번호', en: 'Seat no.', km: 'លេខកៅអី' },
  noticeTitle: { ko: '유의 사항', en: 'Notice', km: 'សេចក្តីណែនាំ' },
  soundTitle: { ko: '소리 확인', en: 'Sound check', km: 'សាកល្បងសំឡេង' },
  soundGuide: {
    ko: '[소리 듣기]를 눌러 한국어 음성이 잘 들리는지 확인하십시오.',
    en: 'Press [Play] and check that you can hear the Korean voice.',
    km: 'ចុច [ស្តាប់] ដើម្បីពិនិត្យថាអ្នកឮសំឡេងកូរ៉េច្បាស់។',
  },
  play: { ko: '소리 듣기', en: 'Play', km: 'ស្តាប់' },
  noVoice: {
    ko: '이 기기에는 한국어 음성이 없습니다. 시제품에서는 듣기 대본을 화면에 보여 줍니다.',
    en: 'No Korean voice on this device. The prototype will show the listening script.',
    km: 'ឧបករណ៍នេះគ្មានសំឡេងកូរ៉េ។ គំរូសាកល្បងនឹងបង្ហាញអត្ថបទស្តាប់នៅលើអេក្រង់។',
  },
  showScript: { ko: '듣기 대본 보기(검수용)', en: 'Show listening script (review)', km: 'បង្ហាញអត្ថបទស្តាប់ (សម្រាប់ពិនិត្យ)' },
  ready: { ko: '준비 완료', en: 'Ready', km: 'រួចរាល់' },
  waiting: { ko: '곧 시험이 시작됩니다.', en: 'The test will start soon.', km: 'ការប្រឡងនឹងចាប់ផ្តើមឆាប់ៗ។' },
  listeningIntro: {
    ko: '모든 듣기 문제는 두 번씩 들려 드립니다.',
    en: 'Each listening question is played twice.',
    km: 'សំណួរស្តាប់នីមួយៗនឹងចាក់ពីរដង។',
  },
  toListening: {
    ko: '읽기를 끝내고 듣기로 넘어가시겠습니까? 읽기로 다시 돌아올 수 없습니다.',
    en: 'Finish reading and move to listening? You cannot come back.',
    km: 'បញ្ចប់ការអាន ហើយទៅការស្តាប់? អ្នកមិនអាចត្រឡប់មកវិញបានទេ។',
  },
  startListening: { ko: '듣기 시작', en: 'Start listening', km: 'ចាប់ផ្តើមស្តាប់' },
  submitConfirm: {
    ko: '답안을 제출하시겠습니까? 제출하면 고칠 수 없습니다.',
    en: 'Submit your answers? You cannot change them afterwards.',
    km: 'ដាក់ចម្លើយ? បន្ទាប់ពីដាក់ អ្នកមិនអាចកែបានទេ។',
  },
  unanswered: { ko: '안 푼 문제', en: 'Unanswered', km: 'មិនទាន់ឆ្លើយ' },
  playingN: { ko: '듣는 중', en: 'Playing', km: 'កំពុងចាក់' },
  resultTitle: { ko: '시험 결과', en: 'Result', km: 'លទ្ធផល' },
  score: { ko: '점수', en: 'Score', km: 'ពិន្ទុ' },
  bySkill: { ko: '유형별 정답', en: 'By question type', km: 'តាមប្រភេទសំណួរ' },
  passNote: {
    ko: '참고: 업종별 최저 점수(제조업 60점, 그 외 45점) 이상인 사람 중 성적순으로 뽑습니다. (HRD Korea 안내)',
    en: 'Note: Applicants above the minimum score (manufacturing 60, others 45) are selected by rank. (HRD Korea)',
    km: 'ចំណាំ៖ ជ្រើសរើសតាមលំដាប់ពិន្ទុ ក្នុងចំណោមអ្នកដែលលើសពិន្ទុអប្បបរមា (ផលិតកម្ម ៦០ ផ្សេងទៀត ៤៥)។',
  },
  review: { ko: '해설 보기', en: 'Review answers', km: 'មើលការពន្យល់' },
  retry: { ko: '다시 풀기', en: 'Try again', km: 'ធ្វើម្តងទៀត' },
  back: { ko: '결과로', en: 'Back to result', km: 'ត្រឡប់ទៅលទ្ធផល' },
  correct: { ko: '정답', en: 'Answer', km: 'ចម្លើយត្រឹមត្រូវ' },
  mine: { ko: '내 답', en: 'Mine', km: 'ចម្លើយខ្ញុំ' },
  script: { ko: '듣기 대본', en: 'Script', km: 'អត្ថបទស្តាប់' },
  explain: { ko: '해설', en: 'Explanation', km: 'ការពន្យល់' },
  loading: { ko: '불러오는 중…', en: 'Loading…', km: 'កំពុងផ្ទុក…' },
  loadError: { ko: '시험을 불러오지 못했습니다.', en: 'Could not load the test.', km: 'មិនអាចផ្ទុកការប្រឡងបានទេ។' },
} as const;

export type StringKey = keyof typeof STRINGS;

// 문제 유형 이름(answers.json 의 skill 값) 번역
const SKILLS: Record<string, { en: string; km: string }> = {
  어휘: { en: 'Vocabulary', km: 'វាក្យសព្ទ' },
  문법: { en: 'Grammar', km: 'វេយ្យាករណ៍' },
  표지: { en: 'Signs', km: 'ផ្លាកសញ្ញា' },
  실용문: { en: 'Practical texts', km: 'អត្ថបទប្រចាំថ្ងៃ' },
  도표: { en: 'Charts', km: 'ក្រាហ្វ' },
  안전: { en: 'Safety', km: 'សុវត្ថិភាព' },
  독해: { en: 'Reading', km: 'ការអានយល់ន័យ' },
  발음: { en: 'Pronunciation', km: 'ការបញ្ចេញសំឡេង' },
  '듣기-그림': { en: 'Listening · pictures', km: 'ស្តាប់ · រូបភាព' },
  '듣기-응답': { en: 'Listening · replies', km: 'ស្តាប់ · ការឆ្លើយតប' },
  '듣기-숫자': { en: 'Listening · numbers', km: 'ស្តាប់ · លេខ' },
  '듣기-대화': { en: 'Listening · conversations', km: 'ស្តាប់ · ការសន្ទនា' },
};

// 문제 유형 이름을 현재 언어로 바꾼다 (번역이 없으면 한국어 그대로)
export function skillLabel(skill: string, lang: Lang): string {
  return lang === 'ko' ? skill : SKILLS[skill]?.[lang] ?? skill;
}


interface LangState {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: StringKey) => string;
}

const LangContext = createContext<LangState | null>(null);

// 기기 언어가 한국어면 한국어, 그 밖에는 크메르어를 기본으로 쓴다
function defaultLang(): Lang {
  return navigator.language?.startsWith('ko') ? 'ko' : 'km';
}

// 언어 설정을 앱 전체에 제공한다 (마지막으로 고른 언어를 기억)
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => readJson<Lang>('eps.lang') ?? defaultLang());
  const setLang = (l: Lang) => {
    setLangState(l);
    writeJson('eps.lang', l);
  };
  const t = (key: StringKey) => STRINGS[key][lang];
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

// 현재 언어와 번역 함수를 가져온다
export function useLang(): LangState {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('LangProvider 가 필요합니다');
  return ctx;
}
