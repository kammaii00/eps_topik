import { useState } from 'react';
import { WordVisual } from '../components/ui';
import { meaning, t } from '../lib/i18n';
import type { Step } from '../lib/lesson';
import { syllables } from '../lib/lesson';
import { sfxTap } from '../lib/sfx';
import { sayWord } from '../lib/speech';
import type { GameProps } from './types';

type SpellStep = Extract<Step, { kind: 'spell' }>;

// 글자 조합: 그림을 보고 한글 음절 타일을 순서대로 눌러 단어를 만든다
export default function SpellTiles({ step, ui, mean, onResult }: GameProps<SpellStep>) {
  const answer = syllables(step.word.say);
  const [used, setUsed] = useState<number[]>([]); // 누른 타일 번호(순서대로)
  const [result, setResult] = useState<'' | 'ok' | 'ng'>('');

  // 타일을 누르면 칸에 넣고, 칸이 다 차면 바로 채점한다
  const pick = (i: number) => {
    if (result || used.includes(i)) return;
    sfxTap();
    const next = [...used, i];
    setUsed(next);
    if (next.length === answer.length) {
      const ok = next.map((n) => step.tiles[n]).join('') === answer.join('');
      setResult(ok ? 'ok' : 'ng');
      if (ok) sayWord(step.word);
      setTimeout(() => onResult(ok), ok ? 250 : 400);
    }
  };

  // 칸에 들어간 글자를 누르면 그 글자부터 뒤를 지운다 (되돌리기)
  const undo = (slot: number) => {
    if (result) return;
    setUsed(used.slice(0, slot));
  };

  return (
    <div className="game spell">
      <p className="prompt">{t(ui, 'spell')}</p>
      <div className="question">
        <WordVisual word={step.word} mean={mean} size={132} />
        {step.word.emoji && <div className="spell-mean">{meaning(step.word, mean)}</div>}
      </div>
      <div className={`slots ${result}`}>
        {answer.map((_, s) => (
          <button key={s} type="button" className={`slot${used[s] !== undefined ? ' filled' : ''}`} onClick={() => undo(s)}>
            {used[s] !== undefined ? step.tiles[used[s]] : ''}
          </button>
        ))}
      </div>
      <div className="syl-tiles">
        {step.tiles.map((c, i) => (
          <button key={i} type="button" className={`syl${used.includes(i) ? ' gone' : ''}`} style={{ animationDelay: `${i * 40}ms` }} onClick={() => pick(i)}>
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
