import { useLang, type Lang } from '../lib/i18n';

interface Props {
  title: string;
  seat: string;
  inExam: boolean;
  volume: number;
  onFont: (delta: number) => void;
  onVolume: (v: number) => void;
}

const LANGS: { id: Lang; label: string }[] = [
  { id: 'km', label: 'ខ្មែរ' },
  { id: 'ko', label: '한국어' },
  { id: 'en', label: 'EN' },
];

// 화면 맨 위 막대: 서비스 이름, 시험 이름, 좌석 번호, 글자 크기·음량·언어 조절
export function Header({ title, seat, inExam, volume, onFont, onVolume }: Props) {
  const { t, lang, setLang } = useLang();
  return (
    <header className="cbt-header">
      <div className="hd-row">
        <div className="brand">
          {t('brand')}
          <span className="brand-tag">PRACTICE</span>
        </div>
        <div className="hd-title">{title}</div>
        <div className="hd-seat">
          <span className="pill">{t('seat')}</span> {seat}
        </div>
      </div>
      <div className="hd-row sub">
        <span className="hd-note">{t('unofficial')}</span>
        <div className="hd-tools">
          <button type="button" className="round-btn" onClick={() => onFont(0.1)} aria-label="A+">A+</button>
          <button type="button" className="round-btn" onClick={() => onFont(-0.1)} aria-label="A-">A-</button>
          <label className="vol">
            🔊
            <input type="range" min={0} max={1} step={0.1} value={volume} onChange={(e) => onVolume(Number(e.target.value))} />
          </label>
          {!inExam && (
            <select className="lang" value={lang} onChange={(e) => setLang(e.target.value as Lang)} aria-label="language">
              {LANGS.map((l) => (
                <option key={l.id} value={l.id}>{l.label}</option>
              ))}
            </select>
          )}
        </div>
      </div>
    </header>
  );
}
