import type { ReactNode } from 'react';
import type { MeanLang, UiLang } from '../lib/i18n';
import { t } from '../lib/i18n';
import type { Settings } from '../lib/storage';

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onClose: () => void;
  accountSlot?: ReactNode; // 계정 칸 (로그인·전화번호·로그아웃)
}

const UI_LANGS: { id: UiLang; label: string }[] = [
  { id: 'km', label: 'ខ្មែរ' },
  { id: 'en', label: 'English' },
  { id: 'ko', label: '한국어' },
];
const MEAN_LANGS: { id: MeanLang; label: string }[] = [
  { id: 'km', label: 'ខ្មែរ' },
  { id: 'en', label: 'English' },
];

// 아래에서 올라오는 설정 창: 화면 언어, 뜻 언어, 효과음
export default function SettingsSheet({ settings, onChange, onClose, accountSlot }: Props) {
  const ui = settings.ui;
  return (
    <div className="backdrop" onClick={onClose}>
      <div className="sheet light" onClick={(e) => e.stopPropagation()} role="dialog">
        <div className="sheet-title">{t(ui, 'settings')}</div>

        <label className="set-label">{t(ui, 'uiLang')}</label>
        <div className="seg">
          {UI_LANGS.map((l) => (
            <button key={l.id} type="button" className={settings.ui === l.id ? 'on' : ''} onClick={() => onChange({ ui: l.id })}>{l.label}</button>
          ))}
        </div>

        <label className="set-label">{t(ui, 'meanLang')}</label>
        <div className="seg">
          {MEAN_LANGS.map((l) => (
            <button key={l.id} type="button" className={settings.mean === l.id ? 'on' : ''} onClick={() => onChange({ mean: l.id })}>{l.label}</button>
          ))}
        </div>

        <label className="set-label">{t(ui, 'sound')}</label>
        <div className="seg">
          <button type="button" className={settings.sound ? 'on' : ''} onClick={() => onChange({ sound: true })}>🔊 ON</button>
          <button type="button" className={!settings.sound ? 'on' : ''} onClick={() => onChange({ sound: false })}>🔇 OFF</button>
        </div>

        {accountSlot}

        <button type="button" className="cta dark" onClick={onClose}>{t(ui, 'close')}</button>
      </div>
    </div>
  );
}
