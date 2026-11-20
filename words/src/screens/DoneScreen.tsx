import type { CSSProperties } from 'react';
import { EmojiDrop } from '../components/ui';
import { WORDS } from '../data/words';
import type { MeanLang, UiLang } from '../lib/i18n';
import { meaning, t } from '../lib/i18n';
import type { LessonSummary } from './LessonScreen';

interface Props {
  summary: LessonSummary;
  color: string;
  ui: UiLang;
  mean: MeanLang;
  onHome: () => void;
  onAgain: () => void;
}

// 레슨 완료 화면: 정답률·시간·이번에 배운 단어
export default function DoneScreen({ summary, color, ui, mean, onHome, onAgain }: Props) {
  const acc = summary.answered ? Math.round((summary.correct / summary.answered) * 100) : 100;
  const sec = Math.round(summary.ms / 1000);
  const words = WORDS.filter((w) => w.id in summary.results);
  const style = { '--topic': color } as CSSProperties;

  return (
    <div className="done" style={style}>
      <div className="confetti" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 6) * 0.12}s` }} />
        ))}
      </div>
      <EmojiDrop emoji="🎉" size={150} pulse />
      <h1>{t(ui, 'doneTitle')}</h1>
      <p className="done-sub">{t(ui, 'doneSub')}</p>

      <div className="done-stats">
        <div><b>{acc}%</b><small>{t(ui, 'accuracy')}</small></div>
        <div><b>{Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}</b><small>⏱</small></div>
        <div><b>{words.length}</b><small>{t(ui, 'learned')}</small></div>
      </div>

      <ul className="done-words">
        {words.map((w) => (
          <li key={w.id} className={summary.results[w.id] ? '' : 'weak'}>
            <span className={w.emoji ? '' : 'none'}>{w.emoji ?? w.ko.slice(0, 1)}</span>
            <b>{w.ko}</b>
            <small>{meaning(w, mean)}</small>
          </li>
        ))}
      </ul>

      <div className="done-actions">
        <button type="button" className="cta" onClick={onAgain}>{t(ui, 'next')}</button>
        <button type="button" className="cta ghost" onClick={onHome}>{t(ui, 'home')}</button>
      </div>
    </div>
  );
}
