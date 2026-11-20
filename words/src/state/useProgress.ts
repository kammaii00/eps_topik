import { useCallback, useEffect, useState } from 'react';
import { applyLesson } from '../lib/srs';
import { setSfxEnabled } from '../lib/sfx';
import type { Progress, Settings } from '../lib/storage';
import { loadProgress, saveProgress } from '../lib/storage';

// 학습 진도를 읽고 바꾸는 React 훅. 바뀔 때마다 자동 저장한다.
export function useProgress() {
  const [progress, setProgress] = useState<Progress>(loadProgress);

  // 진도가 바뀌면 저장하고 효과음 설정을 반영한다
  useEffect(() => {
    saveProgress(progress);
    setSfxEnabled(progress.settings.sound);
  }, [progress]);

  // 레슨 결과(단어별 맞힘 여부, 걸린 시간)를 반영한다
  const finishLesson = useCallback((results: Record<string, boolean>, ms: number) => {
    setProgress((p) => applyLesson(p, results, ms));
  }, []);

  // 설정 일부를 바꾼다
  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setProgress((p) => ({ ...p, settings: { ...p.settings, ...patch } }));
  }, []);

  return { progress, finishLesson, updateSettings };
}
