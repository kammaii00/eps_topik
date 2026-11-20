// 단어 소리 재생. Podo Speak 방식으로 미리 만든 Gemini TTS 오디오(m4a)를 Firebase Storage 에서 받아 튼다.
// 아직 오디오가 없거나 받지 못하면 기기에 내장된 한국어 음성(TTS)으로 대신 읽는다.

interface Speakable {
  say: string;
  audio: string;
}

const BUCKET = import.meta.env.VITE_STORAGE_BUCKET ?? 'angkorea.firebasestorage.app';
const players = new Map<string, HTMLAudioElement>();
const broken = new Set<string>(); // 받지 못한 오디오 (다시 시도하지 않고 기기 음성 사용)
let current: HTMLAudioElement | null = null;
let koVoice: SpeechSynthesisVoice | null = null;

// 오디오 파일의 공개 주소
export function audioUrl(key: string): string {
  return `https://firebasestorage.googleapis.com/v0/b/${BUCKET}/o/${encodeURIComponent(`audios/words/${key}.m4a`)}?alt=media`;
}

// 단어 오디오 플레이어를 하나만 만들어 재사용한다
function player(key: string): HTMLAudioElement {
  let a = players.get(key);
  if (!a) {
    a = new Audio();
    a.preload = 'auto';
    a.src = audioUrl(key);
    a.addEventListener('error', () => broken.add(key));
    players.set(key, a);
  }
  return a;
}

// 레슨에 나올 단어들의 오디오를 미리 받아 둔다 (누른 순간 바로 나오게)
export function preloadWords(words: Speakable[]): void {
  for (const w of words) if (!broken.has(w.audio)) player(w.audio);
}

// 기기 한국어 음성을 찾아 둔다 (목록이 늦게 오는 기기 대비)
function findVoice(): void {
  if (!('speechSynthesis' in window)) return;
  koVoice = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().replace('_', '-').startsWith('ko')) ?? null;
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  findVoice();
  window.speechSynthesis.addEventListener('voiceschanged', findVoice);
}

// 기기 음성으로 읽는다 (오디오가 없을 때의 대체 수단)
function deviceSay(text: string, slow: boolean): void {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ko-KR';
  if (koVoice) u.voice = koVoice;
  u.rate = slow ? 0.6 : 0.85;
  window.speechSynthesis.speak(u);
}

// 단어를 읽는다. slow=true 면 0.75배속 (Podo Speak 과 같은 느리게 듣기)
export function sayWord(w: Speakable, slow = false): void {
  stopSpeech();
  if (broken.has(w.audio)) return deviceSay(w.say, slow);
  const a = player(w.audio);
  current = a;
  a.currentTime = 0;
  a.playbackRate = slow ? 0.75 : 1;
  a.play().catch(() => {
    // 파일이 없거나 깨졌으면 기기 음성으로 대신 읽는다 (자동 재생 차단은 제외)
    if (a.error || broken.has(w.audio)) {
      broken.add(w.audio);
      if (current === a) deviceSay(w.say, slow);
    }
  });
}

// 읽던 소리를 멈춘다
export function stopSpeech(): void {
  if (current) {
    current.pause();
    current = null;
  }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}
