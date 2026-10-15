import { useEffect } from 'react';
import type { Action, Phase } from '../state/examState';

// 시험 중(읽기·듣기 안내·듣기)에는 1초마다 시간을 줄인다
export function useExamClock(phase: Phase, dispatch: (a: Action) => void): void {
  const running = phase === 'reading' || phase === 'break' || phase === 'listening';
  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => dispatch({ type: 'tick' }), 1000);
    return () => clearInterval(id);
  }, [running, dispatch]);
}
