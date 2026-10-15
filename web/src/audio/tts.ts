import type { Speaker } from '../types/exam';

// 기기에 내장된 한국어 음성(TTS)으로 문장을 읽는 도구.
// 시제품용이며, 운영 단계에서는 미리 만든 MP3(Google TTS)를 재생한다.

export interface VoicePair {
  male: SpeechSynthesisVoice | null;
  female: SpeechSynthesisVoice | null;
  count: number; // 한국어 음성 개수
}

const MALE_HINTS = ['male', 'injoon', 'hyunsu', 'minsu', 'bong', 'gookmin', '남'];

// 브라우저가 음성 목록을 준비할 때까지 기다렸다가 돌려준다
export function loadVoices(timeoutMs = 1500): Promise<SpeechSynthesisVoice[]> {
  if (!('speechSynthesis' in window)) return Promise.resolve([]);
  const now = window.speechSynthesis.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => resolve(window.speechSynthesis.getVoices());
    window.speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, timeoutMs);
  });
}

// 한국어 음성 중에서 남자·여자 목소리를 고른다 (이름으로 추정)
export function pickVoices(voices: SpeechSynthesisVoice[]): VoicePair {
  const ko = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('ko'));
  const isMale = (v: SpeechSynthesisVoice) => MALE_HINTS.some((h) => v.name.toLowerCase().includes(h));
  const male = ko.find(isMale) ?? null;
  const female = ko.find((v) => !isMale(v)) ?? null;
  return { male, female, count: ko.length };
}

// 문장 하나를 읽고, 다 읽으면 끝나는 Promise 를 돌려준다
export function speak(text: string, speaker: Speaker, voices: VoicePair, volume: number): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    const own = speaker === '남' ? voices.male : voices.female;
    const voice = own ?? voices.female ?? voices.male;
    if (voice) u.voice = voice;
    u.lang = 'ko-KR';
    u.rate = 0.9;
    u.volume = volume;
    // 목소리가 하나뿐이면 높낮이로 남녀를 구별한다
    if (!own) u.pitch = speaker === '남' ? 0.7 : 1.15;
    // 일부 기기는 onend 가 오지 않으므로 글자 수로 최대 시간을 정해 둔다
    const guard = setTimeout(resolve, 2500 + text.length * 300);
    u.onend = u.onerror = () => {
      clearTimeout(guard);
      resolve();
    };
    window.speechSynthesis.speak(u);
  });
}

// 읽고 있던 음성을 모두 멈춘다
export function stopSpeaking(): void {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

// 지정한 시간만큼 기다린다
export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
