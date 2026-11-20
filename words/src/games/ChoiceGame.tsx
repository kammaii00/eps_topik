import { useEffect, useState } from 'react';
import { SpeakButton, WordFace, WordVisual } from '../components/ui';
import { t } from '../lib/i18n';
import type { Step } from '../lib/lesson';
import { sayWord } from '../lib/speech';
import type { GameProps, TileState } from './types';

// 4지선다 게임 3종을 한 부품으로 처리한다
//  pickEmoji: 한국어를 보고 그림(또는 뜻) 고르기
//  pickWord : 그림(또는 뜻)을 보고 한국어 고르기
//  listen   : 소리만 듣고 그림(또는 뜻) 고르기
type ChoiceStep = Extract<Step, { kind: 'pickEmoji' | 'pickWord' | 'listen' }>;

export default function ChoiceGame({ step, ui, mean, onResult }: GameProps<ChoiceStep>) {
  const [picked, setPicked] = useState<string | null>(null);
  const w = step.word;
  const face = step.kind === 'pickWord' ? 'ko' : step.face;

  // 듣기·그림 고르기는 문제가 나오면 단어를 읽어 준다
  useEffect(() => {
    if (step.kind === 'pickWord') return;
    const id = setTimeout(() => sayWord(w), 300);
    return () => clearTimeout(id);
  }, [step, w]);

  // 보기 하나를 눌렀을 때: 한 번만 받고 결과를 알린다
  const choose = (id: string) => {
    if (picked) return;
    setPicked(id);
    const ok = id === w.id;
    if (ok) sayWord(w);
    onResult(ok);
  };

  // 보기 카드의 색 상태를 정한다
  const stateOf = (id: string): TileState => {
    if (!picked) return '';
    if (id === w.id) return 'ok';
    if (id === picked) return 'ng';
    return 'dim';
  };

  const prompt = step.kind === 'pickWord' ? 'pickWord' : step.kind === 'listen' ? 'listen' : face === 'emoji' ? 'pickEmoji' : 'pickMeaning';
  const tilesClass = face === 'emoji' ? 'emoji-tiles' : face === 'ko' ? 'word-tiles' : 'mean-tiles';

  return (
    <div className="game choice">
      <p className="prompt">{t(ui, prompt)}</p>
      <div className="question">
        {step.kind === 'pickEmoji' && (
          <button type="button" className={`q-word${w.ko.length > 6 ? ' long' : ''}`} onClick={() => sayWord(w)}>
            {w.ko}
          </button>
        )}
        {step.kind === 'pickWord' && <WordVisual word={w} mean={mean} size={150} />}
        {step.kind === 'listen' && (
          <div className="q-listen">
            <SpeakButton word={w} big />
            <SpeakButton word={w} slow />
          </div>
        )}
      </div>
      <div className={`tiles ${tilesClass}`}>
        {step.options.map((o, i) => (
          <button
            key={o.id}
            type="button"
            className={`tile ${stateOf(o.id)}`}
            style={{ animationDelay: `${i * 50}ms` }}
            onClick={() => choose(o.id)}
            disabled={picked !== null}
          >
            <WordFace word={o} face={face} mean={mean} />
          </button>
        ))}
      </div>
    </div>
  );
}
