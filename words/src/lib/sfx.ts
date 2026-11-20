// 효과음(정답·오답·완료)을 소리 파일 없이 Web Audio 로 직접 만든다.

let ctx: AudioContext | null = null;
let enabled = true;

// 효과음을 켜거나 끈다
export function setSfxEnabled(on: boolean): void {
  enabled = on;
}

// 오디오 장치를 한 번만 만든다 (첫 터치 이후에만 소리가 나는 브라우저 대비)
function audio(): AudioContext | null {
  if (!enabled) return null;
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = ctx ?? new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

// 음 하나를 짧게 울린다 (부드럽게 커졌다가 사라지는 소리)
function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.18): void {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + start;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// 정답 소리: 올라가는 두 음
export function sfxCorrect(): void {
  tone(880, 0, 0.12);
  tone(1318, 0.08, 0.22);
}

// 오답 소리: 낮게 떨어지는 음 + 휴대폰 진동
export function sfxWrong(): void {
  tone(220, 0, 0.18, 'triangle', 0.2);
  tone(165, 0.1, 0.25, 'triangle', 0.18);
  if (enabled && 'vibrate' in navigator) navigator.vibrate(120);
}

// 가벼운 터치 소리 (짝 맞추기 선택 등)
export function sfxTap(): void {
  tone(660, 0, 0.06, 'sine', 0.08);
}

// 레슨 완료 소리: 짧은 화음 아르페지오
export function sfxDone(): void {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.35, 'sine', 0.14));
}
