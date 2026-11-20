import type { MeanLang, UiLang } from '../lib/i18n';

// 모든 게임이 받는 공통 값
export interface GameProps<S> {
  step: S;
  ui: UiLang;
  mean: MeanLang;
  // ok: 맞힘 여부, missed: 틀린 단어 id (짝 맞추기처럼 여러 단어일 때)
  onResult: (ok: boolean, missed?: string[]) => void;
}

// 보기 카드의 상태 (정답 표시·오답 표시·흐리게)
export type TileState = '' | 'ok' | 'ng' | 'dim';
