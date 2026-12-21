import { useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Bar, Ring } from '../components/ui';
import type { Topic } from '../data/topics';
import { THEMES, topicsOfTheme } from '../data/topics';
import { WORDS, wordsOfTopic } from '../data/words';
import type { MeanLang } from '../lib/i18n';
import { meaning, t } from '../lib/i18n';
import { dueWords, liveStreak } from '../lib/srs';
import type { Progress, Settings } from '../lib/storage';
import SettingsSheet from './SettingsSheet';

interface Props {
  progress: Progress;
  onTopic: (id: string) => void;
  onReview: () => void;
  onSettings: (patch: Partial<Settings>) => void;
  banner?: ReactNode; // 로그인 권유 같은 알림 카드
  accountSlot?: ReactNode; // 설정 창 안 계정 칸
}

const GOAL_MS = 5 * 60 * 1000; // 하루 목표 5분

// 주제 타일 하나: 이모지·과 번호·제목·진도
function TopicTile({ tp, index, progress, mean, onTap }: { tp: Topic; index: number; progress: Progress; mean: MeanLang; onTap: () => void }) {
  const ws = wordsOfTopic(tp.id);
  const got = ws.filter((w) => progress.words[w.id]).length;
  const style = { '--topic': tp.color, animationDelay: `${Math.min(index, 12) * 30}ms` } as CSSProperties;
  return (
    <button type="button" className={`topic-tile${got === ws.length ? ' complete' : ''}`} style={style} onClick={onTap}>
      <span className="topic-no">{tp.unit}</span>
      <span className="topic-emoji">{tp.emoji}</span>
      <span className="topic-ko">{tp.ko}</span>
      <span className="topic-mean">{meaning(tp, mean)}</span>
      <span className="topic-foot">
        <Bar value={got / ws.length} className="light thin" />
        <small>{got}/{ws.length}</small>
      </span>
    </button>
  );
}

// 첫 화면: 연속 학습일·외운 단어·오늘 목표, 복습 카드, 대주제별 주제 목록
export default function HomeScreen({ progress, onTopic, onReview, onSettings, banner, accountSlot }: Props) {
  const [showSet, setShowSet] = useState(false);
  const { ui, mean } = progress.settings;
  const learned = WORDS.filter((w) => progress.words[w.id]).length;
  const due = dueWords(progress, WORDS).length;
  const todayMin = Math.floor(progress.today.ms / 60000);
  let n = 0;

  return (
    <div className="home">
      <header className="home-top">
        <div>
          <h1 className="logo">
            EPS <span>단어</span>
          </h1>
          <p className="sub">{t(ui, 'appSub')}</p>
        </div>
        <button type="button" className="icon-btn soft" onClick={() => setShowSet(true)} aria-label={t(ui, 'settings')}>⚙️</button>
      </header>

      <section className="stats">
        <div className="stat">
          <span className="stat-emoji">🔥</span>
          <b>{liveStreak(progress)}</b>
          <small>{t(ui, 'streak')}</small>
        </div>
        <div className="stat">
          <span className="stat-emoji">📚</span>
          <b>{learned}</b>
          <small>{t(ui, 'learned')} / {WORDS.length}</small>
        </div>
        <div className="stat">
          <Ring value={progress.today.ms / GOAL_MS} size={58}>
            <b className="ring-num">{Math.min(todayMin, 5)}/5</b>
          </Ring>
          <small>{t(ui, 'min')} · {t(ui, 'today')}</small>
        </div>
      </section>

      {banner}

      {due > 0 && (
        <button type="button" className="review-card" onClick={onReview}>
          <span className="review-emoji">🔁</span>
          <span className="review-text">
            <b>{t(ui, 'review')}</b>
            <small>{due} {t(ui, 'reviewSub')}</small>
          </span>
          <span className="chev">›</span>
        </button>
      )}

      {THEMES.map((th) => {
        const tps = topicsOfTheme(th.ko);
        if (!tps.length) return null;
        return (
          <section key={th.ko} className="theme">
            <h2 className="section-title">
              {th.ko} <small>{meaning(th, mean)}</small>
            </h2>
            <div className="topic-grid">
              {tps.map((tp) => (
                <TopicTile key={tp.id} tp={tp} index={n++} progress={progress} mean={mean} onTap={() => onTopic(tp.id)} />
              ))}
            </div>
          </section>
        );
      })}

      <p className="foot-note">{t(ui, 'notOfficial')}</p>
      {showSet && <SettingsSheet settings={progress.settings} onChange={onSettings} onClose={() => setShowSet(false)} accountSlot={accountSlot} />}
    </div>
  );
}
