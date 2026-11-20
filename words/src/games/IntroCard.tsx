import { useEffect } from 'react';
import { SpeakButton, WordVisual } from '../components/ui';
import { meaning, t } from '../lib/i18n';
import type { Step } from '../lib/lesson';
import { sayWord } from '../lib/speech';
import type { GameProps } from './types';

type IntroStep = Extract<Step, { kind: 'intro' }>;

// 새 단어 소개 카드: 그림(또는 뜻 카드) + 한국어 + 뜻을 보여 주고 소리를 들려준다
export default function IntroCard({ step, ui, mean, onResult }: GameProps<IntroStep>) {
  const w = step.word;

  // 카드가 나오면 단어를 한 번 읽어 준다
  useEffect(() => {
    const id = setTimeout(() => sayWord(w), 350);
    return () => clearTimeout(id);
  }, [w]);

  return (
    <div className="game intro">
      <span className="badge">✨ {t(ui, 'newWord')}</span>
      <div className="intro-card pop-in">
        <WordVisual word={w} mean={mean} size={190} onTap={() => sayWord(w)} pulse />
        <div className={`intro-ko${w.ko.length > 7 ? ' long' : ''}`}>{w.ko}</div>
        {w.emoji && <div className="intro-mean">{meaning(w, mean)}</div>}
        <div className="intro-speak">
          <SpeakButton word={w} big />
          <SpeakButton word={w} slow />
        </div>
      </div>
      <button type="button" className="cta" onClick={() => onResult(true)}>
        {t(ui, 'gotIt')}
      </button>
    </div>
  );
}
