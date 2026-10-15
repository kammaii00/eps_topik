import { useState } from 'react';
import type { Exam } from '../types/exam';
import type { Action, ExamState } from '../state/examState';
import { itemsOf } from '../state/examState';
import type { VoicePair } from '../audio/tts';
import { useListening } from '../hooks/useListening';
import { useLang } from '../lib/i18n';
import { mmss } from '../lib/format';
import { QuestionView } from '../components/QuestionView';
import { AnswerGrid } from '../components/AnswerGrid';
import { TimerBox } from '../components/TimerBox';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ScriptBox } from '../components/ScriptBox';

interface Props {
  exam: Exam;
  state: ExamState;
  dispatch: (a: Action) => void;
  voices: VoicePair;
  mobile: boolean;
}

type Dialog = null | 'toListening' | 'submit';

// 시험 화면: 왼쪽 문제 + 오른쪽 패널(PC) / 상단 막대 + 답안표 시트(휴대폰)
export function ExamScreen({ exam, state, dispatch, voices, mobile }: Props) {
  const { t } = useLang();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const isReading = state.phase === 'reading';
  const reading = itemsOf(exam, 'reading');
  const listening = itemsOf(exam, 'listening');
  const item = isReading ? reading[state.readingIndex] : listening[state.listeningIndex];
  const listen = useListening(isReading ? undefined : item, voices, state.volume, () =>
    dispatch({ type: 'nextListening', max: listening.length }),
  );
  const unanswered = exam.items.filter((it) => !state.responses[it.no]).length;

  // 다음 버튼: 읽기 마지막 문항이면 듣기로 넘어갈지 묻는다
  const goNext = () => {
    if (state.readingIndex >= reading.length - 1) setDialog('toListening');
    else dispatch({ type: 'move', delta: 1, max: reading.length });
  };
  // 답안표 번호를 눌러 읽기 문항으로 이동한다
  const jump = (no: number) => {
    dispatch({ type: 'jump', index: reading.findIndex((it) => it.no === no) });
    setSheetOpen(false);
  };
  // 확인 창에서 [확인]을 눌렀을 때 처리
  const confirmDialog = () => {
    if (dialog === 'toListening') dispatch({ type: 'go', phase: 'break' });
    if (dialog === 'submit') dispatch({ type: 'go', phase: 'result' });
    setDialog(null);
  };

  const grid = <AnswerGrid exam={exam} responses={state.responses} currentNo={item?.no} onJump={isReading ? jump : undefined} />;
  const timers = (
    <TimerBox
      readingMin={exam.format.reading.minutes}
      listeningMin={exam.format.listening.minutes}
      readingLeft={state.readingLeft}
      listeningLeft={state.listeningLeft}
      active={isReading ? 'reading' : 'listening'}
    />
  );
  const submitBtn = (
    <button type="button" className="btn submit" onClick={() => setDialog('submit')}>
      {t('submit')} »
    </button>
  );
  const nav = isReading && (
    <div className="nav-row">
      <button type="button" className="btn nav" disabled={state.readingIndex === 0} onClick={() => dispatch({ type: 'move', delta: -1, max: reading.length })}>
        ‹ {t('prev')}
      </button>
      {mobile && <span className="nav-pos">{state.readingIndex + 1} / {reading.length}</span>}
      <button type="button" className="btn nav next" onClick={goNext}>
        {t('next')} ›
      </button>
    </div>
  );
  const listenStatus = !isReading && (
    <div className="listen-status" aria-live="polite">
      {listen.status === 'playing'
        ? `🔊 ${t('playingN')} (${Math.max(1, listen.round)}/2)`
        : `✍️ ${listen.answerLeft}s`}
    </div>
  );

  return (
    <div className={`exam-layout ${mobile ? 'mobile' : ''}`}>
      {mobile && (
        <div className="mobile-bar">
          <span className="mb-sec">{isReading ? t('reading') : t('listening')}</span>
          <span className="mb-time">{mmss(isReading ? state.readingLeft : state.listeningLeft)}</span>
          <button type="button" className="btn small" onClick={() => setSheetOpen(true)}>{t('answerSheet')}</button>
          {submitBtn}
        </div>
      )}
      <main className="q-pane" style={{ fontSize: `calc(17px * ${state.fontScale})` }}>
        {listenStatus}
        {item && (
          <QuestionView exam={exam} item={item} selected={state.responses[item.no]} onSelect={(c) => dispatch({ type: 'select', no: item.no, choice: c })} />
        )}
        {!isReading && state.showScript && item && <ScriptBox item={item} title={t('script')} />}
        {mobile && nav}
      </main>
      {!mobile && (
        <aside className="side-panel">
          {submitBtn}
          {timers}
          {grid}
          {nav}
        </aside>
      )}
      {mobile && sheetOpen && (
        <div className="sheet-backdrop" onClick={() => setSheetOpen(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            {timers}
            {grid}
            <button type="button" className="btn ghost" onClick={() => setSheetOpen(false)}>{t('close')}</button>
          </div>
        </div>
      )}
      <ConfirmDialog open={dialog !== null} onConfirm={confirmDialog} onCancel={() => setDialog(null)}>
        {dialog === 'toListening' && t('toListening')}
        {dialog === 'submit' && (
          <>
            <p>{t('submitConfirm')}</p>
            {unanswered > 0 && <p className="warn">{t('unanswered')}: {unanswered}</p>}
          </>
        )}
      </ConfirmDialog>
    </div>
  );
}
