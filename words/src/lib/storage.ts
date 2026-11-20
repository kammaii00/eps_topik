import type { MeanLang, UiLang } from './i18n';

// 학습 진도를 브라우저 저장소(localStorage)에 보관한다.
// 나중에 Firebase 를 붙이면 같은 모양의 데이터를 서버에도 저장한다.

export interface WordRec {
  lv: number; // 0~6, 높을수록 잘 아는 단어
  due: number; // 다음 복습 시각(ms)
  seen: number; // 본 횟수
  miss: number; // 틀린 횟수
}

export interface Settings {
  ui: UiLang;
  mean: MeanLang;
  sound: boolean;
}

export interface Progress {
  v: 1;
  words: Record<string, WordRec>;
  streak: { count: number; last: string };
  today: { date: string; ms: number };
  settings: Settings;
}

const KEY = 'eps-words:v1';

// 오늘 날짜를 'YYYY-MM-DD'(현지 시간) 문자열로 만든다
export function dateKey(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

// 처음 쓰는 사람의 빈 진도를 만든다
export function emptyProgress(): Progress {
  return {
    v: 1,
    words: {},
    streak: { count: 0, last: '' },
    today: { date: dateKey(), ms: 0 },
    settings: { ui: 'km', mean: 'km', sound: true },
  };
}

// 저장된 진도를 불러온다 (없거나 깨졌으면 빈 진도)
export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyProgress();
    const p = JSON.parse(raw) as Progress;
    if (p.v !== 1) return emptyProgress();
    if (p.today.date !== dateKey()) p.today = { date: dateKey(), ms: 0 };
    return { ...emptyProgress(), ...p, settings: { ...emptyProgress().settings, ...p.settings } };
  } catch {
    return emptyProgress();
  }
}

// 진도를 저장한다 (저장소가 막혀 있어도 앱은 계속 동작)
export function saveProgress(p: Progress): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* 저장 실패는 무시 */
  }
}
