// 텔레그램 봇 API 호출 도우미. 토큰은 Firebase 비밀값 TELEGRAM_BOT_TOKEN 에서 읽는다.
import { createHash } from 'node:crypto';
import { defineSecret, defineString } from 'firebase-functions/params';

export const BOT_TOKEN = defineSecret('TELEGRAM_BOT_TOKEN');
export const ADMIN_CHAT_ID = defineString('ADMIN_CHAT_ID', { default: '' });
export const SITE_URL = defineString('SITE_URL', { default: 'https://angkorean.com' });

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

// 메시지를 보낸다 (실패해도 함수 전체는 멈추지 않게 오류를 기록만 한다)
export async function send(chatId: number | string, text: string, extra: Record<string, unknown> = {}): Promise<void> {
  try {
    await tg('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true, ...extra });
  } catch (e) {
    console.error('sendMessage 실패', e);
  }
}

// HTML 모드 메시지에 넣을 글자를 안전하게 바꾼다
export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
