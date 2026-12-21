// 로그인·설문·오류 신고 화면 문구. i18n.ts 가 합쳐서 쓴다. ※ 크메르어는 원어민 검수 전
export const ACCOUNT_TEXT = {
  loginTitle: { km: 'រក្សាទុកការរៀនរបស់អ្នក', en: 'Save your progress', ko: '진도를 저장하세요' },
  loginSub: {
    km: 'ចូលតាម Telegram ដើម្បីរៀនបន្តលើទូរស័ព្ទណាក៏បាន និងទទួលការរំលឹករៀន។',
    en: 'Log in with Telegram to keep your progress on any phone and get study reminders.',
    ko: '텔레그램으로 로그인하면 어느 휴대폰에서든 이어서 공부하고 학습 알림을 받을 수 있어요.',
  },
  loginTg: { km: 'ចូលតាម Telegram', en: 'Log in with Telegram', ko: '텔레그램으로 로그인' },
  later: { km: 'លើកក្រោយ', en: 'Later', ko: '나중에' },
  waitTitle: { km: 'បើក Telegram ហើយចុច START', en: 'Open Telegram and tap START', ko: '텔레그램에서 START를 누르세요' },
  waitSub: {
    km: 'បន្ទាប់មក ត្រឡប់មកទីនេះវិញ។ អ្នកនឹងចូលគណនីដោយស្វ័យប្រវត្តិ។',
    en: 'Then come back here. You will be logged in automatically.',
    ko: '그다음 여기로 돌아오면 자동으로 로그인돼요.',
  },
  openTgAgain: { km: 'បើក Telegram ម្ដងទៀត', en: 'Open Telegram again', ko: '텔레그램 다시 열기' },
  loginFail: { km: 'ចូលមិនបានទេ។ សូមព្យាយាមម្ដងទៀត។', en: "Couldn't log in. Please try again.", ko: '로그인하지 못했어요. 다시 시도해 주세요.' },
  privacyLine: {
    km: 'យើងរក្សាទុក៖ ឈ្មោះ Telegram, លេខទូរស័ព្ទ (បើអ្នកចែករំលែក), ចម្លើយស្ទង់មតិ និងការរៀនរបស់អ្នក។',
    en: 'We store your Telegram name, phone number (if you share it), survey answers and learning progress.',
    ko: '저장하는 정보: 텔레그램 이름, 전화번호(공유한 경우), 설문 답변, 학습 기록',
  },
  privacyLink: { km: 'គោលការណ៍ឯកជនភាព', en: 'Privacy policy', ko: '개인정보 처리방침' },
  surveyTitle: { km: 'សំណួរខ្លីៗ ៣', en: '3 quick questions', ko: '짧은 질문 3개' },
  surveySub: { km: 'ជួយយើងរៀបចំមេរៀនឱ្យសមនឹងអ្នក', en: 'Help us make lessons that fit you', ko: '나에게 맞는 학습을 만드는 데 쓰여요' },
  qExam: { km: 'តើអ្នកនឹងប្រឡង EPS-TOPIK នៅពេលណា?', en: 'When will you take the EPS-TOPIK?', ko: 'EPS-TOPIK 시험은 언제 볼 예정인가요?' },
  qStatus: { km: 'តើអ្នករៀនដល់ណាហើយ?', en: 'Where are you in your studies?', ko: '지금 공부 상태는 어떤가요?' },
  qDaily: { km: 'តើអ្នករៀនប៉ុន្មានក្នុងមួយថ្ងៃ?', en: 'How long do you study per day?', ko: '하루에 얼마나 공부하나요?' },
  submit: { km: 'ផ្ញើ', en: 'Submit', ko: '보내기' },
  skip: { km: 'រំលង', en: 'Skip', ko: '건너뛰기' },
  thanks: { km: 'អរគុណ!', en: 'Thank you!', ko: '고마워요!' },
  report: { km: 'រាយការណ៍កំហុស', en: 'Report a problem', ko: '오류 신고' },
  reportNote: { km: 'សរសេរបន្ថែម (មិនបង្ខំ)', en: 'Add a note (optional)', ko: '메모 (선택)' },
  send: { km: 'ផ្ញើ', en: 'Send', ko: '보내기' },
  reportThanks: { km: 'អរគុណសម្រាប់ការរាយការណ៍!', en: 'Thanks for reporting!', ko: '신고 고마워요!' },
  sendFail: { km: 'ផ្ញើមិនបានទេ។ សូមព្យាយាមម្ដងទៀត។', en: "Couldn't send. Please try again.", ko: '보내지 못했어요. 다시 시도해 주세요.' },
  account: { km: 'គណនី', en: 'Account', ko: '계정' },
  loggedAs: { km: 'បានចូលជា', en: 'Logged in as', ko: '로그인됨' },
  logout: { km: 'ចេញពីគណនី', en: 'Log out', ko: '로그아웃' },
  sharePhone: { km: 'ចែករំលែកលេខទូរស័ព្ទ', en: 'Share phone number', ko: '전화번호 공유' },
  phoneDone: { km: 'បានចែករំលែកលេខ ✓', en: 'Phone shared ✓', ko: '전화번호 공유됨 ✓' },
} as const;

// 설문 선택지 (값은 서버에 저장되는 코드)
export const SURVEY_OPTIONS = {
  examWhen: [
    { v: 'lt1m', km: 'ក្នុង ១ ខែ', en: 'Within 1 month', ko: '1개월 안' },
    { v: '1-3m', km: '១–៣ ខែ', en: '1–3 months', ko: '1~3개월' },
    { v: '3-6m', km: '៣–៦ ខែ', en: '3–6 months', ko: '3~6개월' },
    { v: 'gt6m', km: 'ក្រោយ ៦ ខែ', en: 'After 6 months', ko: '6개월 이후' },
    { v: 'unknown', km: 'មិនទាន់ដឹង', en: 'Not sure yet', ko: '아직 모름' },
  ],
  status: [
    { v: 'new', km: 'ទើបតែចាប់ផ្ដើម', en: 'Just starting', ko: '이제 시작' },
    { v: 'hangul', km: 'អានអក្សរកូរ៉េបាន', en: 'I can read Hangul', ko: '한글은 읽음' },
    { v: 'academy', km: 'រៀននៅសាលា/មជ្ឈមណ្ឌល', en: 'At a Korean school', ko: '학원 다님' },
    { v: 'self', km: 'រៀនដោយខ្លួនឯង', en: 'Studying on my own', ko: '혼자 공부 중' },
    { v: 'tested', km: 'ធ្លាប់ប្រឡងហើយ', en: 'Took the test before', ko: '시험 본 적 있음' },
  ],
  daily: [
    { v: 'lt15', km: 'តិចជាង ១៥ នាទី', en: 'Under 15 min', ko: '15분 미만' },
    { v: '15-30', km: '១៥–៣០ នាទី', en: '15–30 min', ko: '15~30분' },
    { v: '30-60', km: '៣០ នាទី – ១ ម៉ោង', en: '30–60 min', ko: '30분~1시간' },
    { v: 'gt60', km: 'លើសពី ១ ម៉ោង', en: 'Over 1 hour', ko: '1시간 이상' },
  ],
} as const;

// 오류 신고 종류
export const REPORT_KINDS = [
  { v: 'translation', km: 'ការបកប្រែខុស', en: 'Wrong translation', ko: '번역이 틀림' },
  { v: 'audio', km: 'សំឡេងមិនត្រឹមត្រូវ', en: 'Audio problem', ko: '소리가 이상함' },
  { v: 'picture', km: 'រូបភាពមិនត្រូវ', en: "Picture doesn't match", ko: '그림이 안 맞음' },
  { v: 'other', km: 'ផ្សេងៗ', en: 'Other', ko: '기타' },
] as const;
