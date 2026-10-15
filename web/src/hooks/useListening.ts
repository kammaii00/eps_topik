import { useEffect, useRef, useState } from 'react';
import { cancelPlay, playItem, type PlayControl } from '../audio/itemAudio';
import { wait, type VoicePair } from '../audio/tts';
import type { Item } from '../types/exam';

const ANSWER_SECONDS = 10; // 두 번 듣고 난 뒤 답을 고를 시간

export type ListenStatus = 'playing' | 'answering';

// 듣기 문항이 바뀔 때마다 음성을 재생하고, 답할 시간이 끝나면 onFinished 를 부른다
export function useListening(item: Item | undefined, voices: VoicePair, volume: number, onFinished: () => void) {
  const [round, setRound] = useState(0);
  const [status, setStatus] = useState<ListenStatus>('playing');
  const [answerLeft, setAnswerLeft] = useState(ANSWER_SECONDS);
  const finishRef = useRef(onFinished);
  finishRef.current = onFinished;
  const volumeRef = useRef(volume);
  volumeRef.current = volume;

  useEffect(() => {
    if (!item) return undefined;
    const ctl: PlayControl = { cancelled: false };
    // 재생 → 답할 시간 카운트다운 → 다음 문항
    const run = async () => {
      setStatus('playing');
      setRound(0);
      await playItem(item, voices, volumeRef.current, ctl, setRound);
      setStatus('answering');
      for (let s = ANSWER_SECONDS; s > 0; s -= 1) {
        if (ctl.cancelled) return;
        setAnswerLeft(s);
        await wait(1000);
      }
      if (!ctl.cancelled) finishRef.current();
    };
    run();
    return () => cancelPlay(ctl);
  }, [item, voices]);

  return { round, status, answerLeft };
}
