// 로그인·설문을 언제 권할지 정하는 규칙과 홈 화면 로그인 권유 카드.
// 첫 레슨은 로그인 없이 하고, 레슨을 끝낼 때 권한다. '나중에'를 누르면 그날은 다시 묻지 않는다.
import { t } from '../lib/i18n';
import type { UiLang } from '../lib/i18n';
import type { Progress } from '../lib/storage';
import { dateKey } from '../lib/storage';
import type { Account } from './useAccount';

const LATER_KEY = 'eps-words:login-later';
const SURVEY_SKIP_KEY = 'eps-words:survey-skip';

// localStorage 읽기/쓰기 (막혀 있어도 앱은 동작)
const get = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const set = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* 무시 */
  }
};

// 레슨을 끝냈을 때 로그인 창을 띄울지
export function afterLesson(status: Account['status']): boolean {
  return status === 'out' && get(LATER_KEY) !== dateKey();
}

// '나중에'를 눌렀다고 기록한다 (오늘은 다시 묻지 않음)
export function markLoginLater(): void {
  set(LATER_KEY, dateKey());
}

// 설문을 띄울지 (로그인했고, 답이 없고, 건너뛰지 않았을 때)
export function needSurvey(acc: Account): boolean {
  return acc.status === 'in' && acc.survey === null && get(SURVEY_SKIP_KEY) !== acc.uid;
}

// 설문 건너뛰기를 기록한다
export function markSurveySkipped(uid: string): void {
  set(SURVEY_SKIP_KEY, uid);
}

// 홈 화면 로그인 권유 카드: 로그인 전이고 한 단어라도 배웠을 때만
export function LoginBanner({ ui, acc, progress, onLogin }: { ui: UiLang; acc: Account; progress: Progress; onLogin: () => void }) {
  if (acc.status !== 'out' || !Object.keys(progress.words).length) return null;
  return (
    <button type="button" className="login-banner" onClick={onLogin}>
      <span className="lb-emoji">💾</span>
      <span className="lb-text">
        <b>{t(ui, 'loginTitle')}</b>
        <small>✈️ {t(ui, 'loginTg')}</small>
      </span>
      <span className="chev">›</span>
    </button>
  );
}
