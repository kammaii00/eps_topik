// 텔레그램 봇 API 호출 도우미. 토큰은 Firebase 비밀값 TELEGRAM_BOT_TOKEN 에서 읽는다.
import { createHash } from 'node:crypto';
import { defineSecret, defineString } from 'firebase-functions/params';

export const BOT_TOKEN = defineSecret('TELEGRAM_BOT_TOKEN');
export const ADMIN_CHAT_ID = defineString('ADMIN_CHAT_ID', { default: '' });
export const SITE_URL = defineString('SITE_URL', { default: 'https://angkorea.com' });

let cachedUsername = '';

// 봇 API 메서드를 호출하고 결과(result)를 돌려준다
export async function tg<T = any>(method: string, body: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN.value()}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json: any = await res.json();
  if (!json.ok) throw new Error(`telegram ${method}: ${json.description ?? res.status}`);
  return json.result as T;
}

// 봇 아이디(@ 없이)를 알아낸다 (한 번 물어본 뒤 기억)
export async function botUsername(): Promise<string> {
  if (!cachedUsername) cachedUsername = (await tg<{ username: string }>('getMe')).username;
  return cachedUsername;
}

// 웹훅 요청이 진짜 텔레그램에서 왔는지 확인할 비밀 문자열 (토큰에서 만들어 따로 보관할 필요 없음)
export function webhookSecret(): string {
  return createHash('sha256').update(`webhook:${BOT_TOKEN.value()}`).digest('hex').slice(0, 48);
}

// 텔레그램 사용자 → Firebase 계정 uid
export function uidOf(telegramId: number | string): string {
  return `tg:${telegramId}`;
}

// 메시지를 보낸다 (실패해도 함수 전체는 멈추지 않게 오류를 기록만 한다). 보낸 메시지 id 를 돌려준다
export async function send(chatId: number | string, text: string, extra: Record<string, unknown> = {}): Promise<number | null> {
  try {
    const m = await tg<{ message_id: number }>('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true, ...extra });
    return m.message_id;
  } catch (e) {
    console.error('sendMessage 실패', e);
    return null;
  }
}

// 이미 보낸 메시지의 글과 버튼을 바꾼다 (실패해도 무시)
export async function edit(chatId: number | string, messageId: number, text: string, keyboard?: unknown[][]): Promise<void> {
  try {
    await tg('editMessageText', {
      chat_id: chatId,
      message_id: messageId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      reply_markup: { inline_keyboard: keyboard ?? [] },
    });
  } catch (e) {
    console.error('editMessageText 실패', e);
  }
}

// 메시지의 글은 그대로 두고 버튼만 없앤다 (실패해도 무시)
export async function clearButtons(chatId: number | string, messageId: number): Promise<void> {
  await tg('editMessageReplyMarkup', { chat_id: chatId, message_id: messageId, reply_markup: { inline_keyboard: [] } }).catch(() => {});
}

// 봇이 보낸 메시지를 지운다 (48시간이 지나면 지울 수 없음 — 실패해도 무시)
export async function remove(chatId: number | string, messageId: number): Promise<void> {
  await tg('deleteMessage', { chat_id: chatId, message_id: messageId }).catch(() => {});
}

// 버튼을 누른 뒤 텔레그램의 '로딩 중' 표시를 끈다
export async function ack(callbackId: string): Promise<void> {
  await tg('answerCallbackQuery', { callback_query_id: callbackId }).catch(() => {});
}

// 파일(CSV 등)을 보낸다
export async function sendFile(chatId: number | string, name: string, content: string, caption = ''): Promise<void> {
  const form = new FormData();
  form.append('chat_id', String(chatId));
  form.append('caption', caption);
  form.append('document', new Blob([content], { type: 'text/csv' }), name);
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN.value()}/sendDocument`, { method: 'POST', body: form });
  const json: any = await res.json();
  if (!json.ok) throw new Error(`telegram sendDocument: ${json.description ?? res.status}`);
}

// HTML 모드 메시지에 넣을 글자를 안전하게 바꾼다
export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
