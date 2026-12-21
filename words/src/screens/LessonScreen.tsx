import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Bar, SpeakButton, WordVisual } from '../components/ui';
import ChoiceGame from '../games/ChoiceGame';
import IntroCard from '../games/IntroCard';
import MatchPairs from '../games/MatchPairs';
import SpellTiles from '../games/SpellTiles';
import type { MeanLang, UiLang } from '../lib/i18n';
import { meaning, t } from '../lib/i18n';
import type { Step } from '../lib/lesson';
import { remakeStep, stepWords, stepWordIds } from '../lib/lesson';
import { sfxCorrect, sfxDone, sfxWrong } from '../lib/sfx';
import { preloadWords, stopSpeech } from '../lib/speech';
import type { Word } from '../data/words';

export interface LessonSummary {
  results: Record<string, boolean>; // 단어별 최종 맞힘 여부
  answered: number;
  correct: number;
  ms: number;
}

interface Props {
  steps: Step[];
  color: string;
  ui: UiLang;
  mean: MeanLang;
  onFinish: (s: LessonSummary) => void;
  onQuit: () => void;
  onReport: (words: Word[]) => void;
}

// 레슨 진행 화면: 단계를 하나씩 보여 주고, 틀린 문제는 뒤에 다시 낸다
export default function LessonScreen({ steps, color, ui, mean, onFinish, onQuit, onReport }: Props) {
  const [queue, setQueue] = useState<Step[]>(steps);
  const [idx, setIdx] = useState(0);
  const [fb, setFb] = useState<null | { ok: boolean; step: Step }>(null);
  const [askQuit, setAskQuit] = useState(false);
  const stats = useRef({ answered: 0, correct: 0, start: Date.now() });
  const results = useRef<Record<string, boolean>>({});
  const step = queue[idx];

  // 레슨에 나올 단어 오디오를 미리 받아 둔다
  useEffect(() => {
    preloadWords(steps.flatMap(stepWords));
  }, [steps]);

  // 다음 단계로 넘어가거나, 마지막이면 레슨을 끝낸다
  const advance = useCallback(
    (q: Step[]) => {
      setFb(null);
      if (idx + 1 >= q.length) {
        sfxDone();
        const s = stats.current;
        onFinish({ results: results.current, answered: s.answered, correct: s.correct, ms: Date.now() - s.start });
        return;
      }
      setIdx(idx + 1);
    },
    [idx, onFinish],
  );

  // 게임이 결과를 알려 왔을 때: 채점 기록 → 정답이면 바로 다음, 오답이면 정답 안내
  const handleResult = (ok: boolean, missed?: string[]) => {
    if (step.kind === 'intro') return advance(queue);
    stats.current.answered += 1;
    const ids = stepWordIds(step);
    for (const id of ids) {
      const bad = missed ? missed.includes(id) : !ok;
      results.current[id] = (results.current[id] ?? true) && !bad;
    }
    if (ok) {
      stats.current.correct += 1;
      sfxCorrect();
      setFb({ ok: true, step });
      setTimeout(() => advance(queue), 750);
      return;
    }
    if (step.kind === 'match') {
      setTimeout(() => advance(queue), 300);
      return;
    }
    sfxWrong();
    const q = [...queue, remakeStep(step)];
    setQueue(q);
    setFb({ ok: false, step });
  };

  const bg = { '--topic': color } as CSSProperties;
  const props = { ui, mean, onResult: handleResult };

  return (
    <div className="lesson" style={bg}>
      <header className="lesson-top">
        <button type="button" className="icon-btn" onClick={() => setAskQuit(true)} aria-label={t(ui, 'quit')}>✕</button>
        <Bar value={idx / queue.length} className="light" />
        <button type="button" className="icon-btn flag" onClick={() => onReport(stepWords(step))} aria-label={t(ui, 'report')}>🚩</button>
      </header>

      <main className="lesson-body" key={idx}>
        {step.kind === 'intro' && <IntroCard step={step} {...props} />}
        {(step.kind === 'pickEmoji' || step.kind === 'pickWord' || step.kind === 'listen') && <ChoiceGame step={step} {...props} />}
        {step.kind === 'match' && <MatchPairs step={step} {...props} />}
        {step.kind === 'spell' && <SpellTiles step={step} {...props} />}
      </main>

      {fb?.ok && <div className="flash-ok">{t(ui, 'correct')}</div>}
      {fb && !fb.ok && fb.step.kind !== 'match' && fb.step.kind !== 'intro' && (
        <div className="sheet ng" role="dialog">
          <div className="sheet-title">{t(ui, 'wrong')}</div>
          <div className="sheet-answer">
            <WordVisual word={fb.step.word} mean={mean} size={72} />
            <div>
              <div className="sheet-ko">{fb.step.word.ko}</div>
              <div className="sheet-mean">{meaning(fb.step.word, mean)}</div>
            </div>
            <SpeakButton word={fb.step.word} />
          </div>
          <button type="button" className="cta dark" onClick={() => advance(queue)}>{t(ui, 'next')}</button>
        </div>
      )}

      {askQuit && (
        <div className="backdrop" onClick={() => setAskQuit(false)}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <p>{t(ui, 'quitAsk')}</p>
            <div className="dialog-actions">
              <button type="button" className="btn ghost" onClick={() => { stopSpeech(); onQuit(); }}>{t(ui, 'quit')}</button>
              <button type="button" className="btn solid" onClick={() => setAskQuit(false)}>{t(ui, 'stay')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
