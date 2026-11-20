import type { CSSProperties, ReactNode } from 'react';
import type { Word } from '../data/words';
import type { MeanLang } from '../lib/i18n';
import { meaning } from '../lib/i18n';
import { sayWord } from '../lib/speech';

// 화면 여러 곳에서 쓰는 작은 부품들

// 이모지를 흰 동그라미(물방울) 안에 크게 보여 준다. 누르면 onTap 실행
export function EmojiDrop({ emoji, size = 168, onTap, pulse }: { emoji: string; size?: number; onTap?: () => void; pulse?: boolean }) {
  const style = { '--d': `${size}px` } as CSSProperties;
  return (
    <button type="button" className={`drop${pulse ? ' pulse' : ''}`} style={style} onClick={onTap} aria-label={emoji} tabIndex={onTap ? 0 : -1}>
      <span className="drop-emoji">{emoji}</span>
    </button>
  );
}

// 이모지가 없는 단어의 '뜻 카드': 물방울 안에 뜻 글자를 넣는다 (글자 수에 따라 크기 조절)
export function MeaningDrop({ text, size = 168, onTap, pulse }: { text: string; size?: number; onTap?: () => void; pulse?: boolean }) {
  const scale = text.length <= 6 ? 0.2 : text.length <= 14 ? 0.15 : text.length <= 24 ? 0.12 : 0.1;
  const style = { '--d': `${size}px`, '--fs': `${Math.round(size * scale)}px` } as CSSProperties;
  return (
    <button type="button" className={`drop meaning${pulse ? ' pulse' : ''}`} style={style} onClick={onTap} tabIndex={onTap ? 0 : -1}>
      <span className="drop-text">{text}</span>
    </button>
  );
}

// 단어 하나의 그림: 이모지가 있으면 이모지, 없으면 뜻 카드
export function WordVisual({ word, mean, size, onTap, pulse }: { word: Word; mean: MeanLang; size?: number; onTap?: () => void; pulse?: boolean }) {
  return word.emoji
    ? <EmojiDrop emoji={word.emoji} size={size} onTap={onTap} pulse={pulse} />
    : <MeaningDrop text={meaning(word, mean)} size={size} onTap={onTap} pulse={pulse} />;
}

// 보기 카드 안의 내용: 이모지, 뜻 글자, 또는 한국어
export function WordFace({ word, face, mean, small }: { word: Word; face: 'emoji' | 'meaning' | 'ko'; mean: MeanLang; small?: boolean }) {
  if (face === 'emoji' && word.emoji) return <span className={`tile-emoji${small ? ' sm' : ''}`}>{word.emoji}</span>;
  if (face === 'ko') return <span className="tile-word">{word.ko}</span>;
  return <span className={`tile-mean${small ? ' sm' : ''}`}>{meaning(word, mean)}</span>;
}

// 스피커 단추: 누르면 단어를 읽는다 (slow 면 0.75배속)
export function SpeakButton({ word, big, slow }: { word: Pick<Word, 'say' | 'audio'>; big?: boolean; slow?: boolean }) {
  return (
    <button type="button" className={`speak${big ? ' big' : ''}`} onClick={() => sayWord(word, slow)} aria-label="listen">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4z" fill="currentColor" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>
      {slow && <span className="speak-slow">🐢</span>}
    </button>
  );
}

// 원형 진행 표시 (오늘 목표 분 등)
export function Ring({ value, size = 64, stroke = 7, children }: { value: number; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} className="ring-bg" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={r} className="ring-fg" strokeWidth={stroke} fill="none"
          strokeDasharray={c} strokeDashoffset={c * (1 - v)} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ring-inner">{children}</div>
    </div>
  );
}

// 가로 막대 진행 표시
export function Bar({ value, className = '' }: { value: number; className?: string }) {
  return (
    <div className={`bar ${className}`}>
      <div className="bar-fill" style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }} />
    </div>
  );
}

// 단어의 숙련도(0~6)를 점 6개로 보여 준다
export function LevelDots({ lv }: { lv: number }) {
  return (
    <span className="dots" aria-label={`level ${lv}`}>
      {Array.from({ length: 6 }, (_, i) => (
        <i key={i} className={i < lv ? 'on' : ''} />
      ))}
    </span>
  );
}
