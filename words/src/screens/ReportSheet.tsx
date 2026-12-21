// 오류 신고 창: 종류(번역·소리·그림·기타)와 짧은 메모를 보낸다. 관리자 텔레그램으로 바로 알림이 간다.
import { useState } from 'react';
import { cloud, track } from '../lib/cloud';
import type { UiLang } from '../lib/i18n';
import { pick, t } from '../lib/i18n';
import { REPORT_KINDS } from '../lib/i18n-account';
import type { Word } from '../data/words';

export interface ReportTarget {
  words: Word[]; // 신고할 수 있는 단어들 (여러 개면 고르게 한다)
  topicId?: string;
}

interface Props {
  ui: UiLang;
  target: ReportTarget;
  onClose: (sent: boolean) => void;
}

export default function ReportSheet({ ui, target, onClose }: Props) {
  const [kind, setKind] = useState('');
  const [wordId, setWordId] = useState(target.words.length === 1 ? target.words[0].id : '');
  const [note, setNote] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'err'>('idle');

  // 신고를 보낸다
  const send = async () => {
    if (!kind || state === 'busy') return;
    setState('busy');
    const w = target.words.find((x) => x.id === wordId);
    try {
      await (await cloud()).addReport({
        kind,
        message: note.trim().slice(0, 500),
        wordId: w?.id ?? null,
        wordKo: w?.ko ?? null,
        topicId: target.topicId ?? w?.topic ?? null,
        ui,
        url: location.href.slice(0, 200),
        ua: navigator.userAgent.slice(0, 200),
      });
      track('report_sent', { kind });
      onClose(true);
    } catch {
      setState('err');
    }
  };

  return (
    <div className="backdrop" onClick={() => onClose(false)}>
      <div className="sheet light report-sheet" onClick={(e) => e.stopPropagation()} role="dialog">
        <div className="sheet-title">🚩 {t(ui, 'report')}</div>
        {target.words.length > 1 && (
          <div className="chips small">
            {target.words.map((w) => (
              <button key={w.id} type="button" className={wordId === w.id ? 'on' : ''} onClick={() => setWordId(wordId === w.id ? '' : w.id)}>
                {w.ko}
              </button>
            ))}
          </div>
        )}
        <div className="chips">
          {REPORT_KINDS.map((k) => (
            <button key={k.v} type="button" className={kind === k.v ? 'on' : ''} onClick={() => setKind(k.v)}>{pick(k, ui)}</button>
          ))}
        </div>
        <textarea className="report-note" maxLength={500} rows={3} placeholder={t(ui, 'reportNote')} value={note} onChange={(e) => setNote(e.target.value)} />
        {state === 'err' && <p className="login-err">{t(ui, 'sendFail')}</p>}
        <button type="button" className="cta dark" disabled={!kind || state === 'busy'} onClick={send}>{t(ui, 'send')}</button>
        <button type="button" className="text-btn" onClick={() => onClose(false)}>{t(ui, 'close')}</button>
      </div>
    </div>
  );
}
