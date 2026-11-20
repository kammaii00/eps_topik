import { useMemo, useState } from 'react';
import { t } from '../lib/i18n';
import type { Step } from '../lib/lesson';
import { shuffle } from '../lib/random';
import { sfxTap, sfxWrong } from '../lib/sfx';
import { WordFace } from '../components/ui';
import { sayWord } from '../lib/speech';
import type { GameProps } from './types';

type MatchStep = Extract<Step, { kind: 'match' }>;
type Side = 'ko' | 'em';

// 짝 맞추기: 왼쪽 한국어와 오른쪽 그림(또는 뜻)을 하나씩 눌러 짝을 짓는다
export default function MatchPairs({ step, ui, mean, onResult }: GameProps<MatchStep>) {
  const left = useMemo(() => shuffle(step.words), [step]);
  const right = useMemo(() => shuffle(step.words), [step]);
  const [sel, setSel] = useState<{ side: Side; id: string } | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [shake, setShake] = useState<string[]>([]);
  const [missed, setMissed] = useState<string[]>([]);

  // 카드 하나를 눌렀을 때: 첫 선택이면 기억, 반대쪽이면 짝이 맞는지 확인
  const tap = (side: Side, id: string) => {
    if (done.includes(id)) return;
    const w = step.words.find((x) => x.id === id);
    if (side === 'ko' && w) sayWord(w);
    if (!sel || sel.side === side) {
      sfxTap();
      setSel({ side, id });
      return;
    }
    if (sel.id === id) {
      const next = [...done, id];
      setDone(next);
      setSel(null);
      if (side === 'em' && w) sayWord(w);
      if (next.length === step.words.length) setTimeout(() => onResult(missed.length === 0, missed), 450);
      else sfxTap();
      return;
    }
    // 틀린 짝: 두 카드를 흔들고, 두 단어를 '틀린 단어'로 기록
    sfxWrong();
    const pair = [sel.id, id];
    setShake(pair);
    setMissed((m) => Array.from(new Set([...m, ...pair])));
    setSel(null);
    setTimeout(() => setShake([]), 450);
  };

  // 카드 모양 상태를 정한다
  const cls = (side: Side, id: string) => {
    if (done.includes(id)) return 'mcard matched';
    if (shake.includes(id) && (!sel || sel.side !== side)) return 'mcard ng';
    if (sel && sel.side === side && sel.id === id) return 'mcard selected';
    return 'mcard';
  };

  return (
    <div className="game match">
      <p className="prompt">{t(ui, 'match')}</p>
      <div className="match-grid">
        <div className="match-col">
          {left.map((w, i) => (
            <button key={w.id} type="button" className={cls('ko', w.id)} style={{ animationDelay: `${i * 60}ms` }} onClick={() => tap('ko', w.id)}>
              <WordFace word={w} face="ko" mean={mean} />
            </button>
          ))}
        </div>
        <div className="match-col">
          {right.map((w, i) => (
            <button key={w.id} type="button" className={cls('em', w.id)} style={{ animationDelay: `${i * 60 + 30}ms` }} onClick={() => tap('em', w.id)}>
              <WordFace word={w} face={w.emoji ? 'emoji' : 'meaning'} mean={mean} small />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
