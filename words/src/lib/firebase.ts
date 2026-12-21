// Firebase 연결(로그인·DB·서버 함수·사용 기록). 무거워서 cloud.ts 가 첫 화면 뒤에 따로 불러온다.
import { getAnalytics, isSupported, logEvent, setUserId, type Analytics } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence, indexedDBLocalPersistence, initializeAuth, onAuthStateChanged, signInWithCustomToken, signOut, type User,
} from 'firebase/auth';
import { addDoc, collection, doc, getDoc, getFirestore, serverTimestamp, updateDoc } from 'firebase/firestore/lite';
import { getFunctions, httpsCallable } from 'firebase/functions';

// 웹앱 설정값 (공개되어도 되는 값. 접근 제한은 firestore.rules 가 한다)
const app = initializeApp({
  apiKey: 'AIzaSyAkLPKOEXCfUMVG6nKvo49pDbNIP3l_LNk',
  authDomain: 'angkorea.firebaseapp.com',
  projectId: 'angkorea',
  storageBucket: 'angkorea.firebasestorage.app',
  messagingSenderId: '400753973537',
  appId: '1:400753973537:web:38dc3f6e01db5bb9b14660',
  measurementId: 'G-6BY5E8P3LV',
});

// 팝업 로그인을 쓰지 않으므로 가벼운 initializeAuth 로 만든다
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
const db = getFirestore(app);
const fns = getFunctions(app, 'asia-southeast1');
const analytics: Promise<Analytics | null> = isSupported().then((ok) => (ok ? getAnalytics(app) : null)).catch(() => null);

// 사용 기록 한 건을 보낸다
export async function logEventNow(name: string, params?: Record<string, unknown>): Promise<void> {
  const a = await analytics;
  if (a) logEvent(a, name, params);
}

// 로그인 상태가 바뀔 때마다 알려 준다
export function watchAuth(cb: (u: User | null) => void): () => void {
  return onAuthStateChanged(auth, (u) => {
    analytics.then((a) => a && setUserId(a, u ? u.uid : null));
    cb(u);
  });
}

// 텔레그램 로그인 1단계: 1회용 코드와 봇 링크를 받는다
export async function loginStart(): Promise<{ code: string; bot: string; url: string }> {
  const r = await httpsCallable<unknown, { code: string; bot: string; url: string }>(fns, 'tgLoginStart')();
  return r.data;
}

// 텔레그램 로그인 2단계: 확인됐으면 로그인하고 true
export async function loginCheck(code: string): Promise<boolean> {
  const r = await httpsCallable<{ code: string }, { status: string; token?: string }>(fns, 'tgLoginCheck')({ code });
  if (r.data.status !== 'ok' || !r.data.token) return false;
  await signInWithCustomToken(auth, r.data.token);
  return true;
}

// 로그아웃
export function logout(): Promise<void> {
  return signOut(auth);
}

// 내 사용자 문서를 읽는다
export async function readUser(uid: string): Promise<Record<string, any> | null> {
  const s = await getDoc(doc(db, 'users', uid));
  return s.exists() ? s.data() : null;
}

// 내 사용자 문서의 허용된 칸(설문·진도)을 고친다
export async function patchUser(uid: string, data: Record<string, unknown>, stampKey?: string): Promise<void> {
  await updateDoc(doc(db, 'users', uid), (stampKey ? { ...data, [stampKey]: serverTimestamp() } : data) as Record<string, any>);
}

// 오류 신고를 남긴다
export async function addReport(data: Record<string, unknown>): Promise<void> {
  await addDoc(collection(db, 'reports'), { ...data, uid: auth.currentUser?.uid ?? null, createdAt: serverTimestamp() });
}
