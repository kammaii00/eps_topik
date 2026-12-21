// 로그인한 사람의 진도를 서버(users/{uid}.progress)와 맞춘다.
// 로그인 직후: 서버 쪽이 더 많이 배웠으면 서버 진도를 쓰고, 아니면 이 기기 진도를 올린다.
// 그 뒤로는 진도가 바뀔 때마다 몇 초 모았다가 올린다.
import { useEffect, useRef } from 'react';
import { cloud } from '../lib/cloud';
import type { Progress } from '../lib/storage';
import type { Account } from './useAccount';

const DEBOUNCE_MS = 4000;

// 배운 단어 수
const learnedCount = (p: Progress) => Object.keys(p.words).length;

// 저장된 문자열을 진도로 읽는다 (깨졌으면 null)
function parse(json: string | null | undefined): Progress | null {
  try {
    const p = json ? (JSON.parse(json) as Progress) : null;
    return p && p.v === 1 && p.words ? p : null;
  } catch {
    return null;
  }
}

// 진도를 서버에 올린다
async function upload(uid: string, p: Progress): Promise<void> {
  const { settings: _s, ...rest } = p; // 화면 설정은 기기마다 다를 수 있어 올리지 않는다
  await (await cloud()).patchUser(uid, { progress: JSON.stringify(rest) }, 'progressAt');
}

export function useCloudSync(acc: Account, progress: Progress, replace: (p: Progress) => void) {
  const merged = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // 로그인 직후 한 번: 서버 진도와 비교
  useEffect(() => {
    if (acc.status !== 'in' || !acc.uid || merged.current === acc.uid) return;
    merged.current = acc.uid;
    const remote = parse(acc.progressJson);
    if (remote && learnedCount(remote) > learnedCount(progress)) replace({ ...remote, settings: progress.settings });
    else upload(acc.uid, progress).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acc.status, acc.uid]);

  // 진도가 바뀌면 잠시 뒤 올린다
  useEffect(() => {
    if (acc.status !== 'in' || !acc.uid || merged.current !== acc.uid) return;
    clearTimeout(timer.current);
    const uid = acc.uid;
    timer.current = setTimeout(() => upload(uid, progress).catch(() => {}), DEBOUNCE_MS);
    return () => clearTimeout(timer.current);
  }, [progress, acc.status, acc.uid]);

  // 로그아웃하면 다음 로그인 때 다시 비교하도록 초기화
  useEffect(() => {
    if (acc.status === 'out') merged.current = null;
  }, [acc.status]);
}
