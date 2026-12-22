// 텔레그램 로그인 창: 열리자마자 1회용 링크를 받아 두고, 버튼(진짜 링크)을 누르면 텔레그램이 열린다.
// 앱 안 브라우저에서도 동작하도록 팝업 대신 링크를 쓰고, 돌아오면 자동으로 로그인된다.
import { useEffect, useState } from 'react';
import { track } from '../lib/cloud';
import type { UiLang } from '../lib/i18n';
import { t } from '../lib/i18n';
import type { Pending } from '../state/useAccount';

interface Props {
  ui: UiLang;
  pending: Pending | null;
  where: string; // 어디서 열렸는지 (사용 기록용)
  onStart: () => Promise<Pending | null>;
  onClose: () => void;
}

// 텔레그램 종이비행기 아이콘
function TgIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path fill="currentColor" d="M21.9 4.3 18.7 19.4c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13.1l-4.8-1.5c-1-.3-1.1-1 .2-1.5L20.5 2.8c.9-.3 1.6.2 1.4 1.5Z" />
    </svg>
  );
}

export default function LoginSheet({ ui, pending, where, onStart, onClose }: Props) {
  const [opened, setOpened] = useState(false);

  // 창이 열리면 바로 로그인 링크를 준비한다 (버튼을 누르는 순간 바로 열리게)
  useEffect(() => {
    track('login_prompt', { where });
    if (!pending?.code) onStart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ready = !!pending?.url;
  const tapTelegram = () => {
    setOpened(true);
    track('login_open_telegram', { where });
  };

  return (
    <div className="backdrop" onClick={onClose}>
      <div className="sheet light login-sheet" onClick={(e) => e.stopPropagation()} role="dialog">
        <div className="login-emoji">{opened ? '📲' : '💾'}</div>
        <div className="sheet-title">{opened ? t(ui, 'waitTitle') : t(ui, 'loginTitle')}</div>
        <p className="login-sub">{opened ? t(ui, 'waitSub') : t(ui, 'loginSub')}</p>
        {!opened && <p className="trust-line">{t(ui, 'trustLine')}</p>}

        {pending?.error && <p className="login-err">{t(ui, 'loginFail')}</p>}

        {pending?.error ? (
          <button type="button" className="cta tg" onClick={() => onStart()}>
            <TgIcon /> {t(ui, 'loginTg')}
          </button>
        ) : (
          <a className={`cta tg${ready ? '' : ' busy'}`} href={pending?.url || undefined} target="_blank" rel="noopener" onClick={tapTelegram}>
            <TgIcon /> {opened ? t(ui, 'openTgAgain') : t(ui, 'loginTg')}
          </a>
        )}
        {opened && <div className="login-wait" aria-hidden="true"><i /><i /><i /></div>}

        <p className="privacy-line">
          {t(ui, 'privacyLine')}{' '}
          <a href="/privacy" target="_blank" rel="noopener">{t(ui, 'privacyLink')}</a>
        </p>
        <button type="button" className="text-btn" onClick={onClose}>{t(ui, 'later')}</button>
      </div>
    </div>
  );
}
