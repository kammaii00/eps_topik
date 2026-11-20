// 섞기·뽑기 도우미

// 배열을 무작위 순서로 섞은 새 배열을 돌려준다
export function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 배열에서 n개를 겹치지 않게 무작위로 뽑는다
export function sample<T>(arr: readonly T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}
