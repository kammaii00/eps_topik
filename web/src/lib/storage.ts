// 브라우저 저장소 도우미. 저장소를 못 쓰는 환경(사생활 보호 모드 등)에서도 앱이 멈추지 않게 감싼다.

// 저장된 값을 읽는다 (없거나 오류면 null)
export function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

// 값을 저장한다 (실패해도 무시)
export function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 저장 실패는 무시 */
  }
}

// 저장된 값을 지운다
export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* 무시 */
  }
}
