// 가입 설문 3문항 (시험 예정 시기, 공부 상태, 하루 공부 시간). 탭 한 번씩으로 끝난다.
import { useState } from 'react';
import { track } from '../lib/cloud';
import type { TextKey, UiLang } from '../lib/i18n';
import { pick, t } from '../lib/i18n';
import { SURVEY_OPTIONS } from '../lib/i18n-account';
import type { Survey } from '../state/useAccount';

interface Props {
  ui: UiLang;
  onSave: (s: Survey) => Promise<void>;
  onSkip: () => void;
}

const QUESTIONS: { key: keyof Survey; label: TextKey }[] = [
  { key: 'examWhen', label: 'qExam' },
  { key: 'status', label: 'qStatus' },
  { key: 'daily', label: 'qDaily' },
];

export default function SurveySheet({ ui, onSave, onSkip }: Props) {
  const [ans, setAns] = useState<Partial<Survey>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const done = QUESTIONS.every((q) => ans[q.key]);

  // 모두 답했으면 저장한다
  const submit = async () => {
    if (!done || busy) return;
    setBusy(true);
    setErr(false);
    try {
      await onSave(ans as Survey);
    } catch {
      setErr(true);
      setBusy(false);
    }
  };

  // 건너뛰기
  const skip = () => {
    track('survey_skip');
    onSkip();
  };

  return (
    <div className="backdrop">
      <div className="sheet light survey-sheet" role="dialog">
        <div className="sheet-title">📝 {t(ui, 'surveyTitle')}</div>
        <p className="login-sub">{t(ui, 'surveySub')}</p>
        {QUESTIONS.map((q, i) => (
          <fieldset key={q.key} className="survey-q">
            <legend>{i + 1}. {t(ui, q.label)}</legend>
            <div className="chips">
              {SURVEY_OPTIONS[q.key].map((o) => (
                <button key={o.v} type="button" className={ans[q.key] === o.v ? 'on' : ''} onClick={() => setAns({ ...ans, [q.key]: o.v })}>
                  {pick(o, ui)}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
        {err && <p className="login-err">{t(ui, 'sendFail')}</p>}
        <button type="button" className="cta dark" disabled={!done || busy} onClick={submit}>{t(ui, 'submit')}</button>
        <button type="button" className="text-btn" onClick={skip}>{t(ui, 'skip')}</button>
      </div>
    </div>
  );
}
