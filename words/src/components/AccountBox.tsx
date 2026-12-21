// 설정 창 안의 계정 칸: 로그인 전이면 텔레그램 로그인, 로그인 후면 이름·전화번호 공유·로그아웃.
import { track } from '../lib/cloud';
import type { UiLang } from '../lib/i18n';
import { t } from '../lib/i18n';
import type { Account } from '../state/useAccount';
import { savedBot } from '../state/useAccount';

interface Props {
  ui: UiLang;
  acc: Account;
  onLogin: () => void;
  onLogout: () => void;
}

export default function AccountBox({ ui, acc, onLogin, onLogout }: Props) {
  if (acc.status === 'loading') return null;
  const bot = savedBot();

  return (
    <>
      <label className="set-label">{t(ui, 'account')}</label>
      {acc.status === 'out' ? (
        <button type="button" className="acc-btn tg" onClick={onLogin}>✈️ {t(ui, 'loginTg')}</button>
      ) : (
        <div className="acc-box">
          <div className="acc-name">
            <small>{t(ui, 'loggedAs')}</small>
            <b>{acc.name}</b>
          </div>
          {acc.hasPhone ? (
            <span className="acc-phone">{t(ui, 'phoneDone')}</span>
          ) : (
            bot && (
              <a className="acc-btn tg" href={`https://t.me/${bot}?start=phone`} target="_blank" rel="noopener" onClick={() => track('phone_link_click')}>
                📱 {t(ui, 'sharePhone')}
              </a>
            )
          )}
          <button type="button" className="text-btn" onClick={onLogout}>{t(ui, 'logout')}</button>
        </div>
      )}
      <a className="privacy-link" href="/privacy" target="_blank" rel="noopener">{t(ui, 'privacyLink')}</a>
    </>
  );
}
