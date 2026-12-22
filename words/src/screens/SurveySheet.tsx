// 가입 설문 4문항 (지원 분야, 응시 시기, 공부 상태, 가장 걱정되는 것). 탭 한 번씩으로 끝난다.
// 가장 걱정되는 것에 맞춰 다음 날부터 텔레그램 봇이 이어서 묻는다 (functions/src/survey-*.ts).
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

type Key = 'sector' | 'examWhen' | 'status' | 'concern';

const QUESTIONS: { key: Key; label: TextKey }[] = [
  { key: 'sector', label: 'qSector' },
  { key: 'examWhen', label: 'qExam' },
  { key: 'status', label: 'qStatus' },
  { key: 'concern', label: 'qConcern' },
];

export default function SurveySheet({ ui, onSave, onSkip }: Props) {
  const [ans, setAns] = useState<Partial<Survey>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const otherText = (ans.concernText ?? '').trim();
  const done = QUESTIONS.every((q) => ans[q.key]) && (ans.concern !== 'other' || otherText.length >= 2);

  // 모두 답했으면 저장한다 ('기타'가 아니면 직접 쓴 글은 지운다)
  const submit = async () => {
    if (!done || busy) return;
    setBusy(true);
    setErr(false);
    const s = { ...ans } as Survey;
    if (s.concern === 'other') s.concernText = otherText.slice(0, 200);
    else delete s.concernText;
    try {
      await onSave(s);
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
            {q.key === 'concern' && ans.concern === 'other' && (
              <input
                className="report-note survey-other"
                maxLength={200}
                placeholder={t(ui, 'concernOtherPh')}
                value={ans.concernText ?? ''}
                onChange={(e) => setAns({ ...ans, concernText: e.target.value })}
                autoFocus
              />
            )}
          </fieldset>
        ))}
        {err && <p className="login-err">{t(ui, 'sendFail')}</p>}
        <button type="button" className="cta dark" disabled={!done || busy} onClick={submit}>{t(ui, 'submit')}</button>
        <button type="button" className="text-btn" onClick={skip}>{t(ui, 'skip')}</button>
      </div>
    </div>
  );
}
