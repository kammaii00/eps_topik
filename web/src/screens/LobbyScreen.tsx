import { useLang } from '../lib/i18n';

interface Props {
  title: string;
  canResume: boolean;
  onStart: () => void;
  onResume: () => void;
}

// 첫 화면: 시험 소개와 시작 버튼
export function LobbyScreen({ title, canResume, onStart, onResume }: Props) {
  const { t } = useLang();
  return (
    <section className="panel lobby">
      <div className="lobby-badge">EPS-TOPIK</div>
      <h1>{title}</h1>
      <p className="lead">{t('examSummary')}</p>
      <div className="lobby-actions">
        {canResume && (
          <button type="button" className="btn primary big" onClick={onResume}>
            {t('resume')}
          </button>
        )}
        <button type="button" className={`btn big ${canResume ? 'ghost' : 'primary'}`} onClick={onStart}>
          {canResume ? t('restart') : t('start')}
        </button>
      </div>
      <p className="muted small">{t('unofficial')}</p>
    </section>
  );
}
