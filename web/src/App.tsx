import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import type { AnswerKey, Exam } from './types/exam';
import { loadAnswers, loadExam, preloadImages } from './data/loadExam';
import { initialState, itemsOf, reducer, type ExamState } from './state/examState';
import { loadVoices, pickVoices, type VoicePair } from './audio/tts';
import { useExamClock } from './hooks/useExamClock';
import { useMediaQuery } from './hooks/useMediaQuery';
import { grade } from './lib/grade';
import { readJson, removeKey, writeJson } from './lib/storage';
import { useLang } from './lib/i18n';
import { Header } from './components/Header';
import { LobbyScreen } from './screens/LobbyScreen';
import { BreakScreen, InfoScreen, NoticeScreen, SoundScreen, WaitingScreen } from './screens/PreExamScreens';
import { ExamScreen } from './screens/ExamScreen';
import { ResultScreen } from './screens/ResultScreen';
import { ReviewScreen } from './screens/ReviewScreen';

const EMPTY_VOICES: VoicePair = { male: null, female: null, count: 0 };
const RESUMABLE = ['reading', 'break', 'listening'];

// 주소의 ?set=S001 값으로 풀 세트를 정한다
function setIdFromUrl(): string {
  return new URLSearchParams(window.location.search).get('set') ?? 'S001';
}

// 앱 시작: 시험 파일을 불러온 뒤 시험 진행 화면을 띄운다
export default function App() {
  const { t } = useLang();
  const [exam, setExam] = useState<Exam | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const id = setIdFromUrl();
    loadExam(id)
      .then((e) => {
        setExam(e);
        preloadImages(e);
      })
      .catch((err: Error) => setError(err.message));
  }, []);
  if (error) return <div className="center-msg">{t('loadError')} ({error})</div>;
  if (!exam) return <div className="center-msg">{t('loading')}</div>;
  return <ExamApp exam={exam} />;
}

// 시험 한 세트의 전체 흐름(시작 → 시험 → 결과 → 해설)을 관리한다
function ExamApp({ exam }: { exam: Exam }) {
  const storeKey = `eps.progress.${exam.id}`;
  const [state, dispatch] = useReducer(reducer, exam, initialState);
  const [voices, setVoices] = useState<VoicePair>(EMPTY_VOICES);
  const [answerKey, setAnswerKey] = useState<AnswerKey | null>(null);
  const saved = useMemo(() => readJson<ExamState>(storeKey), [storeKey]);
  const seat = useMemo(() => String(readJson<number>('eps.seat') ?? Math.floor(Math.random() * 90) + 10), []);
  const mobile = useMediaQuery('(max-width: 899px)');
  const stableDispatch = useCallback(dispatch, [dispatch]);
  useExamClock(state.phase, stableDispatch);

  // 기기의 한국어 음성을 한 번 찾아 둔다
  useEffect(() => {
    writeJson('eps.seat', Number(seat));
    loadVoices().then((v) => setVoices(pickVoices(v)));
  }, [seat]);

  // 시험 중에는 진행 상황을 저장하고(새로고침·인터넷 끊김 대비), 결과가 나오면 지운다
  useEffect(() => {
    if (RESUMABLE.includes(state.phase)) writeJson(storeKey, state);
    if (state.phase === 'result') removeKey(storeKey);
  }, [state, storeKey]);

  // 결과 단계가 되면 정답을 받아 채점한다 (시제품: 브라우저 채점 / 운영: 서버 채점)
  useEffect(() => {
    if ((state.phase === 'result' || state.phase === 'review') && !answerKey) {
      loadAnswers(exam.id).then(setAnswerKey).catch(() => setAnswerKey({}));
    }
  }, [state.phase, answerKey, exam.id]);

  const go = (phase: ExamState['phase']) => dispatch({ type: 'go', phase });
  const inExam = RESUMABLE.includes(state.phase);
  const result = answerKey ? grade(exam, answerKey, state.responses) : null;

  // 단계에 맞는 화면을 고른다
  const screen = () => {
    switch (state.phase) {
      case 'lobby':
        return (
          <LobbyScreen title={exam.title} canResume={Boolean(saved && RESUMABLE.includes(saved.phase))}
            onStart={() => { removeKey(storeKey); dispatch({ type: 'reset', exam }); go('info'); }}
            onResume={() => saved && dispatch({ type: 'restore', state: saved })} />
        );
      case 'info':
        return <InfoScreen seat={seat} name={state.examineeName} onName={(v) => dispatch({ type: 'name', value: v })} onNext={() => go('notice')} />;
      case 'notice':
        return <NoticeScreen onNext={() => go('sound')} />;
      case 'sound':
        return <SoundScreen voices={voices} volume={state.volume} showScript={state.showScript}
          onScript={(on) => dispatch({ type: 'script', on })} onNext={() => go('waiting')} />;
      case 'waiting':
        return <WaitingScreen onStart={() => go('reading')} />;
      case 'break':
        return <BreakScreen count={itemsOf(exam, 'listening').length} onStart={() => go('listening')} />;
      case 'reading':
      case 'listening':
        return <ExamScreen exam={exam} state={state} dispatch={dispatch} voices={voices} mobile={mobile} />;
      case 'result':
        return result ? (
          <ResultScreen title={exam.title} result={result} onReview={() => go('review')}
            onRetry={() => { setAnswerKey(null); dispatch({ type: 'reset', exam }); }} />
        ) : <div className="center-msg">…</div>;
      case 'review':
        return answerKey && <ReviewScreen exam={exam} answerKey={answerKey} responses={state.responses} onBack={() => go('result')} />;
      default:
        return null;
    }
  };

  return (
    <div className="app">
      <Header title={exam.title} seat={seat} inExam={inExam} volume={state.volume}
        onFont={(d) => dispatch({ type: 'font', delta: d })} onVolume={(v) => dispatch({ type: 'volume', value: v })} />
      <div className="app-body">{screen()}</div>
    </div>
  );
}
