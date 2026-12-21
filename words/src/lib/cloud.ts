// Firebase 를 필요할 때 한 번만 불러오는 얇은 창구. 첫 화면을 가볍게 유지한다.
type FB = typeof import('./firebase');

let loading: Promise<FB> | null = null;

// Firebase 모듈을 불러온다 (여러 번 불러도 한 번만)
export function cloud(): Promise<FB> {
  return (loading ??= import('./firebase'));
}

// 사용 기록을 남긴다. 실패해도 앱은 그대로 동작한다
export function track(name: string, params?: Record<string, string | number | boolean>): void {
  cloud()
    .then((f) => f.logEventNow(name, params))
    .catch(() => {});
}

// 첫 화면을 그린 뒤 한가할 때 미리 불러 둔다
export function warmCloud(): void {
  const go = () => cloud().catch(() => {});
  if ('requestIdleCallback' in window) (window as any).requestIdleCallback(go, { timeout: 3000 });
  else setTimeout(go, 1500);
}
