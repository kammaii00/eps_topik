import type { Exam, Responses, Section } from '../types/exam';

// 시험 진행 단계: 시작 화면 → 정보 확인 → 유의사항 → 소리 확인 → 대기 → 읽기 → 듣기 안내 → 듣기 → 결과/해설
export type Phase =
  | 'lobby' | 'info' | 'notice' | 'sound' | 'waiting'
  | 'reading' | 'break' | 'listening' | 'result' | 'review';

export interface ExamState {
  phase: Phase;
  readingIndex: number; // 읽기에서 보고 있는 문항 위치(0부터)
  listeningIndex: number; // 듣기에서 재생 중인 문항 위치(0부터)
  responses: Responses;
  readingLeft: number; // 남은 초
  listeningLeft: number;
  fontScale: number;
  volume: number; // 0~1
  showScript: boolean; // 검수용 듣기 대본 표시
  examineeName: string;
}

export type Action =
  | { type: 'go'; phase: Phase }
  | { type: 'select'; no: number; choice: number }
  | { type: 'move'; delta: number; max: number }
  | { type: 'jump'; index: number }
  | { type: 'nextListening'; max: number }
  | { type: 'tick' }
  | { type: 'font'; delta: number }
  | { type: 'volume'; value: number }
  | { type: 'script'; on: boolean }
  | { type: 'name'; value: string }
  | { type: 'restore'; state: ExamState }
  | { type: 'reset'; exam: Exam };

// 새 시험을 위한 처음 상태를 만든다
export function initialState(exam: Exam): ExamState {
  return {
    phase: 'lobby',
    readingIndex: 0,
    listeningIndex: 0,
    responses: {},
    readingLeft: exam.format.reading.minutes * 60,
    listeningLeft: exam.format.listening.minutes * 60,
    fontScale: 1,
    volume: 1,
    showScript: false,
    examineeName: '',
  };
}

// 1초가 지날 때 남은 시간을 줄이고, 시간이 다 되면 다음 단계로 넘긴다
function tick(state: ExamState): ExamState {
  if (state.phase === 'reading' || state.phase === 'break') {
    const left = state.readingLeft - 1;
    if (left > 0) return { ...state, readingLeft: left };
    return { ...state, readingLeft: 0, phase: state.phase === 'reading' ? 'break' : state.phase };
  }
  if (state.phase === 'listening') {
    const left = state.listeningLeft - 1;
    return left > 0 ? { ...state, listeningLeft: left } : { ...state, listeningLeft: 0, phase: 'result' };
  }
  return state;
}

// 사용자의 행동(action)에 따라 다음 상태를 계산한다
export function reducer(state: ExamState, action: Action): ExamState {
  switch (action.type) {
    case 'go':
      return { ...state, phase: action.phase };
    case 'select':
      return { ...state, responses: { ...state.responses, [action.no]: action.choice } };
    case 'move': {
      const i = Math.min(action.max - 1, Math.max(0, state.readingIndex + action.delta));
      return { ...state, readingIndex: i };
    }
    case 'jump':
      return { ...state, readingIndex: action.index };
    case 'nextListening':
      return state.listeningIndex + 1 >= action.max
        ? { ...state, phase: 'result' }
        : { ...state, listeningIndex: state.listeningIndex + 1 };
    case 'tick':
      return tick(state);
    case 'font':
      return { ...state, fontScale: Math.min(1.4, Math.max(0.85, state.fontScale + action.delta)) };
    case 'volume':
      return { ...state, volume: action.value };
    case 'script':
      return { ...state, showScript: action.on };
    case 'name':
      return { ...state, examineeName: action.value };
    case 'restore':
      return action.state;
    case 'reset':
      return { ...initialState(action.exam), fontScale: state.fontScale, volume: state.volume, showScript: state.showScript };
    default:
      return state;
  }
}

// 영역별 문항 목록을 나눈다
export function itemsOf(exam: Exam, section: Section) {
  return exam.items.filter((it) => it.section === section);
}
