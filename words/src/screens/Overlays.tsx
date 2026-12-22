// 화면 위에 뜨는 창들: 텔레그램 로그인 → 설문, 오류 신고, 짧은 알림(토스트).
import { useEffect, useState } from 'react';
import type { UiLang } from '../lib/i18n';
import { t } from '../lib/i18n';
import { markLoginLater, markSurveySkipped, needSurvey } from '../state/prompts';
import type { useAccount } from '../state/useAccount';
import LoginSheet from './LoginSheet';
import type { ReportTarget } from './ReportSheet';
import ReportSheet from './ReportSheet';
import SurveySheet from './SurveySheet';

interface Props {
  ui: UiLang;
  account: ReturnType<typeof useAccount>;
  loginFrom: string | null;
  setLoginFrom: (v: string | null) => void;
  report: ReportTarget | null;
  setReport: (v: ReportTarget | null) => void;
}

export default function Overlays({ ui, account, loginFrom, setLoginFrom, report, setReport }: Props) {
  const { acc } = account;
  const [toast, setToast] = useState('');
  const [skipped, setSkipped] = useState(false);

  // 로그인되면 로그인 창을 닫는다
  useEffect(() => {
    if (acc.status === 'in' && loginFrom) setLoginFrom(null);
  }, [acc.status, loginFrom, setLoginFrom]);

  // 토스트는 잠깐 보였다 사라진다
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(id);
  }, [toast]);

  // 로그인 창 닫기 ('나중에')
  const closeLogin = () => {
    markLoginLater();
    setLoginFrom(null);
    account.setPending(null);
  };

  const showSurvey = !skipped && needSurvey(acc);

  return (
    <>
      {loginFrom && acc.status !== 'in' && (
        <LoginSheet ui={ui} pending={account.pending} where={loginFrom} onStart={account.startLogin} onClose={closeLogin} />
      )}
      {showSurvey && !loginFrom && (
        <SurveySheet
          ui={ui}
          onSave={async (s) => {
            await account.saveSurvey(s, ui);
            setToast(`🙏 ${t(ui, 'thanks')}`);
          }}
          onSkip={() => {
            if (acc.uid) markSurveySkipped(acc.uid);
            setSkipped(true);
          }}
        />
      )}
      {report && (
        <ReportSheet
          ui={ui}
          target={report}
          onClose={(sent) => {
            setReport(null);
            if (sent) setToast(`🙏 ${t(ui, 'reportThanks')}`);
          }}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
