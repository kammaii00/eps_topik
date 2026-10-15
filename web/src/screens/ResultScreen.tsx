import type { GradeResult } from '../lib/grade';
import { skillLabel, useLang } from '../lib/i18n';

interface Props {
  title: string;
  result: GradeResult;
  onReview: () => void;
  onRetry: () => void;
}

// 막대 하나로 맞힌 비율을 보여 준다
function Bar({ label, correct, total }: { label: string; correct: number; total: number }) {
  const pct = total ? Math.round((correct / total) * 100) : 0;
  return (
    <div className="bar-row">
      <span className="bar-label">{label}</span>
      <span className="bar-track"><span className="bar-fill" style={{ width: `${pct}%` }} /></span>
      <span className="bar-num">{correct}/{total}</span>
    </div>
  );
}

// 결과 화면: 점수, 읽기·듣기 맞힌 수, 유형별 정답률
export function ResultScreen({ title, result, onReview, onRetry }: Props) {
  const { t, lang } = useLang();
  return (
    <section className="panel result">
      <div className="step-title">{t('resultTitle')} · {title}</div>
      <div className="score-hero">
        <div className="score-num">{result.score}<small>/100</small></div>
        <div className="score-sub">
          {t('reading')} {result.reading.correct}/{result.reading.total} · {t('listening')} {result.listening.correct}/{result.listening.total}
        </div>
      </div>
      <h3>{t('bySkill')}</h3>
      <div className="bars">
        {result.bySkill.map((s) => <Bar key={s.skill} label={skillLabel(s.skill, lang)} correct={s.correct} total={s.total} />)}
      </div>
      <p className="muted small">{t('passNote')}</p>
      <div className="lobby-actions">
        <button type="button" className="btn primary big" onClick={onReview}>{t('review')}</button>
        <button type="button" className="btn ghost big" onClick={onRetry}>{t('retry')}</button>
      </div>
    </section>
  );
}
