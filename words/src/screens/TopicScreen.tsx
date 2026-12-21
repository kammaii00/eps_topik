import type { CSSProperties } from 'react';
import { Bar, LevelDots } from '../components/ui';
import { topicById } from '../data/topics';
import { wordsOfTopic } from '../data/words';
import { meaning, t } from '../lib/i18n';
import { isNew } from '../lib/srs';
import { sayWord } from '../lib/speech';
import type { Progress } from '../lib/storage';

interface Props {
  topicId: string;
  progress: Progress;
  onStart: () => void;
  onBack: () => void;
  onReport: () => void;
}

// 주제 화면: 큰 이모지와 진도, 단어 목록(눌러서 듣기), 시작 단추
export default function TopicScreen({ topicId, progress, onStart, onBack, onReport }: Props) {
  const tp = topicById(topicId);
  const { ui, mean } = progress.settings;
  const ws = wordsOfTopic(topicId);
  const fresh = ws.filter((w) => isNew(progress, w)).length;
  const style = { '--topic': tp.color } as CSSProperties;

  return (
    <div className="topic" style={style}>
      <header className="topic-hero">
        <button type="button" className="icon-btn hero-back" onClick={onBack} aria-label={t(ui, 'home')}>
          <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <button type="button" className="icon-btn hero-flag" onClick={onReport} aria-label={t(ui, 'report')}>🚩</button>
        <div className="hero-emoji pop-in">{tp.emoji}</div>
        <small className="hero-unit">{tp.unit}과 · Lesson {tp.unit}</small>
        <h1>{tp.ko}</h1>
        <p>{meaning(tp, mean)}</p>
        <Bar value={(ws.length - fresh) / ws.length} className="light" />
        <small className="hero-count">{ws.length - fresh}/{ws.length}</small>
      </header>

      <ul className="word-list">
        {ws.map((w) => {
          const rec = progress.words[w.id];
          return (
            <li key={w.id}>
              <button type="button" className={`word-row${rec ? '' : ' locked'}`} onClick={() => sayWord(w)}>
                <span className={`wr-emoji${w.emoji ? '' : ' none'}`}>{w.emoji ?? w.ko.slice(0, 1)}</span>
                <span className="wr-text">
                  <b>{w.ko}</b>
                  <small>{rec ? meaning(w, mean) : '· · ·'}</small>
                </span>
                {rec ? <LevelDots lv={rec.lv} /> : <span className="wr-new">NEW</span>}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="topic-cta">
        <button type="button" className="cta" onClick={onStart}>
          {fresh > 0 ? `${t(ui, 'start')} · ${Math.min(fresh, 4)} ${t(ui, 'newWords')}` : t(ui, 'practice')}
        </button>
        {fresh === 0 && <small className="all-done">✅ {t(ui, 'allLearned')}</small>}
      </div>
    </div>
  );
}
