import { useCallback, useEffect, useRef, useState } from 'react';
import AccountBox from './components/AccountBox';
import { topicById } from './data/topics';
import { WORDS, wordsOfTopic } from './data/words';
import { track } from './lib/cloud';
import type { Step } from './lib/lesson';
import { buildLesson } from './lib/lesson';
import { dueWords, isNew, pickLessonWords } from './lib/srs';
import DoneScreen from './screens/DoneScreen';
import HomeScreen from './screens/HomeScreen';
import type { LessonSummary } from './screens/LessonScreen';
import LessonScreen from './screens/LessonScreen';
import TopicScreen from './screens/TopicScreen';
import Overlays from './screens/Overlays';
import type { ReportTarget } from './screens/ReportSheet';
import { useAccount } from './state/useAccount';
import { useCloudSync } from './state/useCloudSync';
import { useProgress } from './state/useProgress';
import { afterLesson, LoginBanner } from './state/prompts';

type Screen =
  | { name: 'home' }
  | { name: 'topic'; topicId: string }
  | { name: 'lesson'; topicId: string | null; steps: Step[]; key: number }
  | { name: 'done'; topicId: string | null; summary: LessonSummary };

const REVIEW_COLOR = '#2d2a5a';

// 휴대폰 뒤로가기로 한 단계 위 화면으로 (레슨 → 주제, 그 밖 → 홈)
const parentOf = (s: Screen): Screen => (s.name === 'lesson' && s.topicId ? { name: 'topic', topicId: s.topicId } : { name: 'home' });

// 최상위 화면 전환: 홈 → 주제 → 레슨 → 완료, 그 위에 로그인·설문·신고 창
export default function App() {
  const { progress, finishLesson, updateSettings, replaceProgress } = useProgress();
  const account = useAccount();
  useCloudSync(account.acc, progress, replaceProgress);
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [loginFrom, setLoginFrom] = useState<string | null>(null);
  const [report, setReport] = useState<ReportTarget | null>(null);
  const { ui, mean } = progress.settings;

  const cur = useRef(screen);
  cur.current = screen;

  // 화면 이동. 홈을 떠날 때 브라우저 기록을 하나 쌓아 휴대폰 뒤로가기가 앱 안에서 동작하게 한다.
  // 홈으로 돌아갈 때는 그 기록을 되돌려(back) 쌓인 기록이 남지 않게 한다 (popstate 가 홈으로 보냄).
  const go = useCallback((next: Screen) => {
    const now = cur.current;
    if (now.name === 'home' && next.name !== 'home') history.pushState({ app: 1 }, '');
    if (now.name !== 'home' && next.name === 'home' && history.state?.app) return history.back();
    setScreen(next);
  }, []);

  // 휴대폰 뒤로가기 처리
  useEffect(() => {
    const onPop = () => {
      const up = parentOf(cur.current);
      if (up.name !== 'home') history.pushState({ app: 1 }, '');
      setScreen(up);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // 봇 메시지의 '앱으로 돌아가기' 링크(?login=코드)로 열렸으면 로그인을 마무리한다
  useEffect(() => {
    const code = new URLSearchParams(location.search).get('login');
    if (!code) return;
    history.replaceState(null, '', location.pathname);
    account.check(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 주제 레슨을 만든다 (새 단어 4개, 모자라면 약한 단어로 채움)
  const startTopic = (topicId: string) => {
    const targets = pickLessonWords(progress, wordsOfTopic(topicId));
    const newIds = new Set(targets.filter((w) => isNew(progress, w)).map((w) => w.id));
    track('lesson_start', { unit: topicById(topicId).unit, new_words: newIds.size });
    go({ name: 'lesson', topicId, steps: buildLesson(targets, newIds), key: Date.now() });
  };

  // 여러 주제에 걸친 복습 레슨을 만든다 (복습할 단어 최대 6개)
  const startReview = () => {
    const targets = dueWords(progress, WORDS).slice(0, 6);
    if (!targets.length) return;
    track('review_start', { words: targets.length });
    go({ name: 'lesson', topicId: null, steps: buildLesson(targets, new Set()), key: Date.now() });
  };

  // 레슨을 끝냈을 때: 진도 반영, 사용 기록, 필요하면 로그인 권유
  const onFinish = (topicId: string | null, summary: LessonSummary) => {
    finishLesson(summary.results, summary.ms);
    track('lesson_complete', {
      unit: topicId ? topicById(topicId).unit : 0,
      accuracy: summary.answered ? Math.round((summary.correct / summary.answered) * 100) : 100,
      seconds: Math.round(summary.ms / 1000),
      words: Object.keys(summary.results).length,
    });
    go({ name: 'done', topicId, summary });
    if (afterLesson(account.acc.status)) setTimeout(() => setLoginFrom('after_lesson'), 1400);
  };

  // 설정 변경 (화면 언어 바꿈은 기록)
  const onSettings: typeof updateSettings = (patch) => {
    if (patch.ui) track('language_change', { ui: patch.ui });
    updateSettings(patch);
  };

  const colorOf = (topicId: string | null) => (topicId ? topicById(topicId).color : REVIEW_COLOR);

  let body;
  if (screen.name === 'topic') {
    const tid = screen.topicId;
    body = <TopicScreen topicId={tid} progress={progress} onStart={() => startTopic(tid)} onBack={() => go({ name: 'home' })} onReport={() => setReport({ words: [], topicId: tid })} />;
  } else if (screen.name === 'lesson') {
    const tid = screen.topicId;
    body = (
      <LessonScreen
        key={screen.key}
        steps={screen.steps}
        color={colorOf(tid)}
        ui={ui}
        mean={mean}
        onQuit={() => go(tid ? { name: 'topic', topicId: tid } : { name: 'home' })}
        onFinish={(summary) => onFinish(tid, summary)}
        onReport={(words) => setReport({ words, topicId: tid ?? undefined })}
      />
    );
  } else if (screen.name === 'done') {
    const tid = screen.topicId;
    body = (
      <DoneScreen
        summary={screen.summary}
        color={colorOf(tid)}
        ui={ui}
        mean={mean}
        onHome={() => go({ name: 'home' })}
        onAgain={() => go(tid ? { name: 'topic', topicId: tid } : { name: 'home' })}
      />
    );
  } else {
    body = (
      <HomeScreen
        progress={progress}
        onTopic={(id) => {
          track('topic_open', { unit: topicById(id).unit });
          go({ name: 'topic', topicId: id });
        }}
        onReview={startReview}
        onSettings={onSettings}
        banner={<LoginBanner ui={ui} acc={account.acc} progress={progress} onLogin={() => setLoginFrom('home_banner')} />}
        accountSlot={<AccountBox ui={ui} acc={account.acc} onLogin={() => setLoginFrom('settings')} onLogout={account.logout} />}
      />
    );
  }

  return (
    <>
      {body}
      <Overlays ui={ui} account={account} loginFrom={loginFrom} setLoginFrom={setLoginFrom} report={report} setReport={setReport} />
    </>
  );
}
