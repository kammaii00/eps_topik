import { mmss } from '../lib/format';
import { useLang } from '../lib/i18n';

interface Props {
  readingMin: number;
  listeningMin: number;
  readingLeft: number;
  listeningLeft: number;
  active: 'reading' | 'listening' | null;
}

// 읽기·듣기 남은 시간을 나란히 보여 준다 (공식 화면의 READING / LISTENING 칸)
export function TimerBox({ readingMin, listeningMin, readingLeft, listeningLeft, active }: Props) {
  const { t } = useLang();
  return (
    <div className="timer-box">
      <div className={`tb-col ${active === 'reading' ? 'on' : ''}`}>
        <div className="tb-head">
          {t('reading')} ({readingMin}′)
        </div>
        <div className="tb-time">
          <span className="tb-label">{t('remain')}</span>
          <b>{mmss(readingLeft)}</b>
        </div>
      </div>
      <div className={`tb-col ${active === 'listening' ? 'on' : ''}`}>
        <div className="tb-head">
          {t('listening')} ({listeningMin}′)
        </div>
        <div className="tb-time">
          <span className="tb-label">{t('remain')}</span>
          <b>{mmss(listeningLeft)}</b>
        </div>
      </div>
    </div>
  );
}
