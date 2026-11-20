import { useState } from 'react';
import { topicById } from './data/topics';
import { WORDS, wordsOfTopic } from './data/words';
import type { Step } from './lib/lesson';
import { buildLesson } from './lib/lesson';
import { dueWords, isNew, pickLessonWords } from './lib/srs';
import DoneScreen from './screens/DoneScreen';
import HomeScreen from './screens/HomeScreen';
import type { LessonSummary } from './screens/LessonScreen';
import LessonScreen from './screens/LessonScreen';
import TopicScreen from './screens/TopicScreen';
import { useProgress } from './state/useProgress';

type Screen =
  | { name: 'home' }
  | { name: 'topic'; topicId: string }
  | { name: 'lesson'; topicId: string | null; steps: Step[]; key: number }
  | { name: 'done'; topicId: string | null; summary: LessonSummary };

const REVIEW_COLOR = '#2d2a5a';

// 최상위 화면 전환: 홈 → 주제 → 레슨 → 완료
export default function App() {
  const { progress, finishLesson, updateSettings } = useProgress();
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const { ui, mean } = progress.settings;

  // 주제 레슨을 만든다 (새 단어 4개, 다 배웠으면 약한 단어 4개)
  const startTopic = (topicId: string) => {
    const targets = pickLessonWords(progress, wordsOfTopic(topicId));
    const newIds = new Set(targets.filter((w) => isNew(progress, w)).map((w) => w.id));
    setScreen({ name: 'lesson', topicId, steps: buildLesson(targets, newIds), key: Date.now() });
  };

  // 여러 주제에 걸친 복습 레슨을 만든다 (복습할 단어 최대 6개)
  const startReview = () => {
    const targets = dueWords(progress, WORDS).slice(0, 6);
    if (!targets.length) return;
    setScreen({ name: 'lesson', topicId: null, steps: buildLesson(targets, new Set()), key: Date.now() });
  };

  const colorOf = (topicId: string | null) => (topicId ? topicById(topicId).color : REVIEW_COLOR);

  if (screen.name === 'topic') {
    return <TopicScreen topicId={screen.topicId} progress={progress} onStart={() => startTopic(screen.topicId)} onBack={() => setScreen({ name: 'home' })} />;
  }

  if (screen.name === 'lesson') {
    return (
      <LessonScreen
        key={screen.key}
        steps={screen.steps}
        color={colorOf(screen.topicId)}
        ui={ui}
        mean={mean}
        onQuit={() => setScreen(screen.topicId ? { name: 'topic', topicId: screen.topicId } : { name: 'home' })}
        onFinish={(summary) => {
          finishLesson(summary.results, summary.ms);
          setScreen({ name: 'done', topicId: screen.topicId, summary });
        }}
      />
    );
  }

  if (screen.name === 'done') {
    return (
      <DoneScreen
        summary={screen.summary}
        color={colorOf(screen.topicId)}
        ui={ui}
        mean={mean}
        onHome={() => setScreen({ name: 'home' })}
        onAgain={() => (screen.topicId ? setScreen({ name: 'topic', topicId: screen.topicId }) : setScreen({ name: 'home' }))}
      />
    );
  }

  return <HomeScreen progress={progress} onTopic={(id) => setScreen({ name: 'topic', topicId: id })} onReview={startReview} onSettings={updateSettings} />;
}
