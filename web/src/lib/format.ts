// 초를 '25:00' 같은 분:초 문자열로 바꾼다
export function mmss(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// 선택지 번호(1~4)를 ①~④ 기호로 바꾼다
export function circled(n: number): string {
  return ['①', '②', '③', '④'][n - 1] ?? String(n);
}
