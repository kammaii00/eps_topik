import type { Item, Speaker } from '../types/exam';
import { speak, stopSpeaking, wait, type VoicePair } from './tts';

// 듣기 문항 하나를 실제 시험처럼 재생한다: 번호 → (대본 + 선택지) × 2회

export interface PlayControl {
  cancelled: boolean;
}

interface Segment {
  speaker: Speaker;
  text: string;
}

// 한 번 재생할 문장 목록을 만든다 (선택지를 읽는 문항이면 선택지도 포함)
function buildSegments(item: Item): Segment[] {
  const audio = item.audio;
  if (!audio) return [];
  const segs: Segment[] = audio.script.map((l) => ({ speaker: l.speaker, text: l.text }));
  if (audio.speakOptions) {
    const who = audio.optionsSpeaker ?? '여';
    item.options.forEach((o, i) => o.text && segs.push({ speaker: who, text: `${i + 1}번. ${o.text}` }));
  }
  return segs;
}

// MP3 파일을 한 번 재생한다 (운영 단계용)
function playFile(url: string, volume: number, ctl: PlayControl): Promise<void> {
  return new Promise((resolve) => {
    const a = new Audio(url);
    a.volume = volume;
    a.onended = a.onerror = () => resolve();
    const timer = setInterval(() => ctl.cancelled && (a.pause(), clearInterval(timer), resolve()), 200);
    a.play().catch(() => resolve());
  });
}

// 문항 음성을 두 번 재생한다. 재생 횟수가 바뀔 때마다 onPlay(1|2)를 부른다
export async function playItem(
  item: Item,
  voices: VoicePair,
  volume: number,
  ctl: PlayControl,
  onPlay: (n: number) => void,
): Promise<void> {
  await speak(`${item.no}번.`, '여', voices, volume);
  for (let round = 1; round <= 2; round += 1) {
    if (ctl.cancelled) return;
    onPlay(round);
    if (item.audio?.url) {
      await playFile(item.audio.url, volume, ctl);
    } else {
      for (const seg of buildSegments(item)) {
        if (ctl.cancelled) return;
        await speak(seg.text, seg.speaker, voices, volume);
        await wait(350);
      }
    }
    if (round === 1) await wait(1500);
  }
}

// 재생을 멈춘다
export function cancelPlay(ctl: PlayControl): void {
  ctl.cancelled = true;
  stopSpeaking();
}
