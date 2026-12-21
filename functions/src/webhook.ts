// 텔레그램 봇 웹훅: 로그인 확인, 전화번호 받기, 관리 명령(/id, /delete).
// 처음 배포한 뒤 tgSetup 주소를 브라우저로 한 번 열면 텔레그램에 이 웹훅이 등록된다.
import './options.js';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { onRequest } from 'firebase-functions/v2/https';
import { confirmLogin } from './login.js';
import { MSG } from './messages.js';
import { BOT_TOKEN, SITE_URL, botUsername, send, tg, uidOf, webhookSecret } from './telegram.js';

const REGION = 'asia-southeast1';
const users = () => getFirestore().collection('users');

// 전화번호 공유 버튼이 달린 키보드
const phoneKeyboard = () => ({
  reply_markup: { keyboard: [[{ text: MSG.phoneButton, request_contact: true }]], resize_keyboard: true, one_time_keyboard: true },
});

// 앱으로 가는 버튼
const appButton = (text: string, url: string) => ({ reply_markup: { inline_keyboard: [[{ text, url }]] } });

// 텔레그램 사용자 정보를 users/{uid} 에 저장한다 (처음이면 만든다)
async function upsertUser(from: any, chatId: number): Promise<string> {
  const uid = uidOf(from.id);
  const ref = users().doc(uid);
  const snap = await ref.get();
  const profile = {
    tgId: from.id,
    chatId,
    firstName: from.first_name ?? '',
    lastName: from.last_name ?? '',
    username: from.username ?? '',
    tgLang: from.language_code ?? '',
    lastLoginAt: FieldValue.serverTimestamp(),
  };
  await ref.set(snap.exists ? profile : { ...profile, createdAt: FieldValue.serverTimestamp() }, { merge: true });
  return uid;
}

// /start 처리 (login_코드 / phone / 그 밖)
async function onStart(msg: any, arg: string): Promise<void> {
  const chat = msg.chat.id;
  if (arg.startsWith('login_')) {
    const code = arg.slice(6);
    const uid = await upsertUser(msg.from, chat);
    if (!(await confirmLogin(code, uid))) return send(chat, MSG.loginExpired);
    await send(chat, MSG.loginOk, appButton(MSG.backToApp, `${SITE_URL.value()}/?login=${code}`));
    const has = (await users().doc(uid).get()).get('phone');
    if (!has) await send(chat, MSG.askPhone, phoneKeyboard());
    return;
  }
  if (arg === 'phone') return send(chat, MSG.askPhone, phoneKeyboard());
  await send(chat, MSG.welcome, appButton(MSG.openApp, SITE_URL.value()));
}

// 연락처 메시지 처리: 본인 번호만 저장한다
async function onContact(msg: any): Promise<void> {
  const c = msg.contact;
  if (c.user_id !== msg.from.id) return send(msg.chat.id, MSG.phoneNotYours, phoneKeyboard());
  await upsertUser(msg.from, msg.chat.id);
  const phone = String(c.phone_number).replace(/[^\d+]/g, '');
  await users().doc(uidOf(msg.from.id)).set({ phone, phoneSharedAt: FieldValue.serverTimestamp() }, { merge: true });
  await send(msg.chat.id, MSG.phoneThanks, { reply_markup: { remove_keyboard: true } });
}

// 계정과 데이터를 지운다 (/deleteconfirm)
async function deleteAccount(msg: any): Promise<void> {
  const uid = uidOf(msg.from.id);
  await users().doc(uid).delete();
  await getAuth().deleteUser(uid).catch(() => {});
  await send(msg.chat.id, MSG.deleted, { reply_markup: { remove_keyboard: true } });
}

// 메시지 하나를 처리한다
async function handle(msg: any): Promise<void> {
  if (!msg?.from || msg.chat?.type !== 'private') return;
  if (msg.contact) return onContact(msg);
  const text: string = msg.text ?? '';
  const [cmd, arg = ''] = text.trim().split(/\s+/, 2);
  if (cmd === '/start') return onStart(msg, arg);
  if (cmd === '/id') return send(msg.chat.id, `chat id: <code>${msg.chat.id}</code>`);
  if (cmd === '/delete') return send(msg.chat.id, MSG.deleteAsk);
  if (cmd === '/deleteconfirm') return deleteAccount(msg);
  await send(msg.chat.id, MSG.welcome, appButton(MSG.openApp, SITE_URL.value()));
}

// 텔레그램이 보내는 업데이트를 받는다
export const tgWebhook = onRequest({ secrets: [BOT_TOKEN], invoker: 'public' }, async (req, res) => {
  if (req.get('X-Telegram-Bot-Api-Secret-Token') !== webhookSecret()) {
    res.status(403).send('forbidden');
    return;
  }
  try {
    await handle(req.body?.message);
  } catch (e) {
    console.error('웹훅 처리 실패', e);
  }
  res.status(200).send('ok'); // 실패해도 200: 텔레그램이 같은 업데이트를 계속 다시 보내지 않게
});

// 웹훅 등록·명령 목록 설정 (배포 후 한 번 열기)
export const tgSetup = onRequest({ secrets: [BOT_TOKEN], invoker: 'public' }, async (_req, res) => {
  const url = `https://${REGION}-${process.env.GCLOUD_PROJECT}.cloudfunctions.net/tgWebhook`;
  await tg('setWebhook', { url, secret_token: webhookSecret(), allowed_updates: ['message'] });
  await tg('setMyCommands', {
    commands: [
      { command: 'start', description: 'Start / ចាប់ផ្ដើម' },
      { command: 'delete', description: 'Delete my account / លុបគណនី' },
    ],
  });
  res.json({ ok: true, bot: await botUsername(), webhook: url });
});
