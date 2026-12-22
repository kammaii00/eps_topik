// 텔레그램 로그인 상태와 동작(로그인 시작·확인·설문 저장·로그아웃)을 담당하는 훅.
import { useCallback, useEffect, useRef, useState } from 'react';
import { cloud, track } from '../lib/cloud';

export interface Survey {
  sector: string;
  examWhen: string;
  status: string;
  concern: string;
  concernText?: string; // concern 이 'other' 일 때 직접 쓴 글
}

export interface Account {
  status: 'loading' | 'out' | 'in';
  uid?: string;
  name?: string;
  hasPhone?: boolean;
  survey?: Survey | null;
  progressJson?: string | null; // 서버에 저장된 진도 (로그인 직후 한 번 비교용)
}

export interface Pending {
  code: string;
  url: string;
  error?: boolean;
}

const BOT_KEY = 'eps-words:bot';
const POLL_MS = 2500;
const GIVE_UP_MS = 15 * 60 * 1000;

// 봇 아이디 (전화번호 공유 링크용, 로그인 때 서버가 알려 준 값을 기억)
export function savedBot(): string {
  try {
    return localStorage.getItem(BOT_KEY) ?? '';
  } catch {
    return '';
  }
}

export function useAccount() {
  const [acc, setAcc] = useState<Account>({ status: 'loading' });
  const [pending, setPending] = useState<Pending | null>(null);
  const checking = useRef(false);

  // 로그인한 사용자의 문서를 읽어 상태에 반영한다
  const load = useCallback(async (uid: string) => {
    const f = await cloud();
    const d = await f.readUser(uid).catch(() => null);
    const name = [d?.firstName, d?.lastName].filter(Boolean).join(' ') || (d?.username ? `@${d.username}` : 'Telegram');
    setAcc({ status: 'in', uid, name, hasPhone: !!d?.phone, survey: d?.survey ?? null, progressJson: d?.progress ?? null });
  }, []);

  // 로그인 상태 감시
  useEffect(() => {
    let off = () => {};
    cloud()
      .then((f) => {
        off = f.watchAuth((u) => (u ? load(u.uid) : setAcc({ status: 'out' })));
      })
      .catch(() => setAcc({ status: 'out' }));
    return () => off();
  }, [load]);

  // 코드가 텔레그램에서 확인됐는지 본다. 확인되면 로그인된다
  const check = useCallback(async (code: string): Promise<boolean> => {
    if (checking.current) return false;
    checking.current = true;
    try {
      const ok = await (await cloud()).loginCheck(code);
      if (ok) {
        setPending(null);
        track('login', { method: 'telegram' });
      }
      return ok;
    } catch {
      return false;
    } finally {
      checking.current = false;
    }
  }, []);

  // 로그인 시작: 1회용 코드를 받고 텔레그램 링크를 돌려준다
  const startLogin = useCallback(async (): Promise<Pending | null> => {
    track('login_start');
    try {
      const r = await (await cloud()).loginStart();
      try {
        localStorage.setItem(BOT_KEY, r.bot);
      } catch {
        /* 무시 */
      }
      const p = { code: r.code, url: r.url };
      setPending(p);
      return p;
    } catch {
      setPending({ code: '', url: '', error: true });
      return null;
    }
  }, []);

  // 기다리는 동안 주기적으로, 그리고 화면으로 돌아왔을 때 바로 확인한다
  useEffect(() => {
    if (!pending?.code) return;
    const started = Date.now();
    const tick = () => {
      if (Date.now() - started > GIVE_UP_MS) return setPending(null);
      check(pending.code);
    };
    const id = setInterval(tick, POLL_MS);
    const onVis = () => document.visibilityState === 'visible' && tick();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [pending, check]);

  // 설문을 저장한다
  const saveSurvey = useCallback(
    async (s: Survey, ui: string) => {
      if (!acc.uid) return;
      // ui: 봇이 다음 날부터 설문을 보낼 때 쓸 언어
      await (await cloud()).patchUser(acc.uid, { survey: s, ui }, 'surveyAt');
      setAcc((a) => ({ ...a, survey: s }));
      track('survey_complete', { sector: s.sector, exam_when: s.examWhen, study_status: s.status, concern: s.concern });
    },
    [acc.uid],
  );

  // 로그아웃
  const logout = useCallback(async () => {
    await (await cloud()).logout();
    track('logout');
  }, []);

  return { acc, pending, setPending, startLogin, check, saveSurvey, logout, reload: load };
}
