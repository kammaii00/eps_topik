// 텔레그램 봇으로 로그인하기.
// 1) 앱이 tgLoginStart 로 1회용 코드를 받고 t.me/<봇>?start=login_<코드> 를 연다
// 2) 사용자가 텔레그램에서 START 를 누르면 웹훅이 코드에 텔레그램 사용자를 적는다 (webhook.ts)
// 3) 앱이 tgLoginCheck 로 확인해 Firebase 로그인 토큰을 받는다
// 팝업이 막히는 틱톡·페이스북 앱 안 브라우저에서도 동작하도록 로그인 위젯 대신 이 방식을 쓴다.
import './options.js';
import { randomBytes } from 'node:crypto';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore, Timestamp } from 'firebase-admin/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { BOT_TOKEN, botUsername } from './telegram.js';

const TTL_MS = 15 * 60 * 1000; // 코드 유효시간 15분
const logins = () => getFirestore().collection('tg_logins');

// 로그인 코드를 만들고 텔레그램 링크를 돌려준다
export const tgLoginStart = onCall({ secrets: [BOT_TOKEN] }, async () => {
  const code = randomBytes(18).toString('base64url');
  await logins().doc(code).set({
    status: 'pending',
    createdAt: FieldValue.serverTimestamp(),
    expireAt: Timestamp.fromMillis(Date.now() + TTL_MS), // Firestore TTL 정책을 켜면 자동 삭제
  });
  const bot = await botUsername();
  return { code, bot, url: `https://t.me/${bot}?start=login_${code}` };
});

// 코드가 텔레그램에서 확인됐으면 Firebase 로그인 토큰을 준다
export const tgLoginCheck = onCall(async (req) => {
  const code = String(req.data?.code ?? '');
  if (!/^[\w-]{20,40}$/.test(code)) throw new HttpsError('invalid-argument', 'bad code');
  const ref = logins().doc(code);
  const uid = await getFirestore().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpsError('not-found', 'unknown code');
    const d = snap.data()!;
    if (d.expireAt.toMillis() < Date.now()) throw new HttpsError('deadline-exceeded', 'expired');
    if (d.status !== 'confirmed') return null;
    // 유효시간 안에서는 다시 받아도 된다: 원래 탭이 닫혀 봇 메시지의 '돌아가기' 링크로 새로 열린 경우
    tx.update(ref, { uses: FieldValue.increment(1) });
    return d.uid as string;
  });
  if (!uid) return { status: 'pending' };
  const token = await getAuth().createCustomToken(uid, { tg: true });
  return { status: 'ok', token };
});

// 웹훅에서 부른다: 코드에 텔레그램 사용자를 적는다. 성공하면 true
export async function confirmLogin(code: string, uid: string): Promise<boolean> {
  const ref = logins().doc(code);
  return getFirestore().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return false;
    const d = snap.data()!;
    if (d.status !== 'pending' || d.expireAt.toMillis() < Date.now()) return false;
    tx.update(ref, { status: 'confirmed', uid, confirmedAt: FieldValue.serverTimestamp() });
    return true;
  });
}
