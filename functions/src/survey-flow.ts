// 봇 설문 진행: 질문 보내기, 버튼 답·글/음성 답 받기, 다음 질문으로 넘기기.
// 상태는 users/{uid}.followup 에 둔다 — cur(지금 기다리는 질문), awaitText(글·음성을 기다리는 칸), stage.{B,C,D}
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { CODES, type ButtonConcern, type Lang, type StageId, type SurveyText } from './survey-defs.js';
import { EN } from './survey-en.js';
import { KM } from './survey-km.js';
import { KO } from './survey-ko.js';
import { ADMIN_CHAT_ID, ack, edit, esc, send, tg, uidOf } from './telegram.js';

type QId = 'B0' | 'B1' | 'B2' | 'B3' | 'D' | 'D2';
type User = Record<string, any>;

const TEXTS: Record<Lang, SurveyText> = { km: KM, en: EN, ko: KO };
const users = () => getFirestore().collection('users');

// 사용자의 화면 언어 문구 (앱에서 설문 낼 때 저장한 ui, 없으면 크메르어)
export function textOf(u: User): SurveyText {
  return TEXTS[u.ui as Lang] ?? KM;
}

// followup 일부를 저장한다 (깊은 병합)
export function saveFollowup(uid: string, patch: Record<string, unknown>): Promise<unknown> {
  return users().doc(uid).set({ followup: patch }, { merge: true });
}

// 단계 상태를 저장한다 (sentAt·retried·doneAt)
export function markStage(uid: string, id: StageId, patch: Record<string, unknown>): Promise<unknown> {
  return saveFollowup(uid, { stage: { [id]: patch } });
}

// 질문 id → 질문 글·선택지·코드
function questionOf(t: SurveyText, qid: QId, concern: ButtonConcern) {
  const map = {
    B0: [t.daily, CODES.daily],
    B1: [t.b1[concern], CODES.b1[concern]],
    B2: [t.b2, CODES.b2],
    B3: [t.b3, CODES.b3],
    D: [t.d, CODES.d],
    D2: [t.d2, CODES.d2],
  } as const;
  const [q, codes] = map[qid];
  return { q: q.q, o: q.o, codes: codes as readonly string[] };
}

// 선택지 버튼. 글이 짧으면 한 줄에 2개, 길면 1개. 여러 개 고르기(B2)는 고른 것에 ✅ 와 '완료' 단추
function keyboard(qid: QId, labels: string[], codes: readonly string[], selected: string[] = [], done?: string) {
  const btn = (i: number) => ({ text: `${selected.includes(codes[i]) ? '✅ ' : ''}${labels[i]}`, callback_data: `q:${qid}:${codes[i]}` });
  const short = labels.every((l) => l.length <= 14);
  const rows: { text: string; callback_data: string }[][] = [];
  for (let i = 0; i < labels.length; i += short ? 2 : 1) rows.push(short && i + 1 < labels.length ? [btn(i), btn(i + 1)] : [btn(i)]);
  if (done) rows.push([{ text: done, callback_data: `q:${qid}:_done` }]);
  return rows;
}

// 버튼 질문 하나를 보낸다
export async function ask(uid: string, u: User, qid: QId, prefix = ''): Promise<void> {
  const t = textOf(u);
  const concern = u.survey?.concern as string;
  if (qid === 'B1' && concern === 'other') {
    const text = t.b1OtherConcern.replace('{text}', esc(String(u.survey?.concernText ?? '')));
    await send(u.chatId, prefix + text);
    await saveFollowup(uid, { cur: 'B1', awaitText: 'b1Text' });
    return;
  }
  const q = questionOf(t, qid, concern as ButtonConcern);
  const sel = qid === 'B2' ? (u.followup?.b2 ?? []) : [];
  await send(u.chatId, prefix + q.q, { reply_markup: { inline_keyboard: keyboard(qid, q.o, q.codes, sel, qid === 'B2' ? t.b2.done : undefined) } });
  await saveFollowup(uid, { cur: qid, awaitText: null });
}

// 글·음성 답을 기다린다고 알리고 표시해 둔다
async function askText(uid: string, u: User, field: string, prompt: string): Promise<void> {
  await send(u.chatId, prompt);
  await saveFollowup(uid, { awaitText: field });
}

// 단계를 시작한다 (retry 면 '다시 여쭤볼게요'와 함께 멈춘 질문부터)
export async function startStage(uid: string, u: User, id: StageId, retry: boolean): Promise<void> {
  const t = textOf(u);
  const pre = retry ? `${t.reminder}\n\n` : '';
  const cur: string = u.followup?.cur ?? '';
  if (id === 'B') {
    if (!retry) await send(u.chatId, `${t.bIntro.replace('{concern}', esc(t.concern[u.survey.concern as keyof typeof t.concern] ?? ''))}\n${t.stopHint}`);
    await ask(uid, u, retry && /^B[0-3]$/.test(cur) ? (cur as QId) : 'B0', pre);
  } else if (id === 'C') {
    await send(u.chatId, pre + t.c);
    await saveFollowup(uid, { cur: 'C', awaitText: 'story' });
  } else {
    await ask(uid, u, retry && cur === 'D2' ? 'D2' : 'D', pre);
  }
  await markStage(uid, id, retry ? { retried: true, retriedAt: FieldValue.serverTimestamp() } : { sentAt: FieldValue.serverTimestamp(), retried: false });
}

// 버튼 답 처리 (callback_data = q:<질문>:<코드>)
export async function onCallback(cb: any): Promise<void> {
  await ack(cb.id);
  const [p, qid, code] = String(cb.data ?? '').split(':') as [string, QId, string];
  if (p !== 'q' || !cb.message) return;
  const uid = uidOf(cb.from.id);
  const snap = await users().doc(uid).get();
  if (!snap.exists) return;
  const u = snap.data()!;
  const t = textOf(u);
  const chat = cb.message.chat.id;
  const mid = cb.message.message_id;
  const q = questionOf(t, qid, u.survey?.concern as ButtonConcern);
  if (!q.codes) return;

  if (qid === 'B2') return onMulti(uid, u, t, q, code, chat, mid);
  const i = q.codes.indexOf(code);
  if (i < 0) return;
  await edit(chat, mid, `${q.q}\n\n✓ <b>${esc(q.o[i])}</b>`);

  if (qid === 'B0') {
    await saveFollowup(uid, { daily: code });
    return ask(uid, u, 'B1');
  }
  if (qid === 'B1') {
    await saveFollowup(uid, { b1: code });
    return code === 'other' ? askText(uid, u, 'b1Other', t.otherPrompt) : ask(uid, u, 'B2');
  }
  if (qid === 'B3') {
    await saveFollowup(uid, { b3: code, cur: null });
    await markStage(uid, 'B', { doneAt: FieldValue.serverTimestamp() });
    await send(chat, t.bThanks);
    return;
  }
  if (qid === 'D') {
    await saveFollowup(uid, { interview: { ok: code === 'yes' } });
    if (code === 'yes') return ask(uid, u, 'D2');
    await saveFollowup(uid, { cur: null });
    await markStage(uid, 'D', { doneAt: FieldValue.serverTimestamp() });
    await send(chat, t.dNo);
    return;
  }
  if (qid === 'D2') {
    await saveFollowup(uid, { interview: { time: code }, cur: null });
    await markStage(uid, 'D', { doneAt: FieldValue.serverTimestamp() });
    await send(chat, t.dYes);
  }
}

// 여러 개 고르기(B2): 누를 때마다 ✅ 를 바꾸고, '완료'를 누르면 다음으로
async function onMulti(uid: string, u: User, t: SurveyText, q: ReturnType<typeof questionOf>, code: string, chat: number, mid: number) {
  const sel: string[] = [...(u.followup?.b2 ?? [])];
  if (code === '_done') {
    if (!sel.length) return;
    const picked = q.codes.map((c, i) => (sel.includes(c) ? q.o[i] : '')).filter(Boolean);
    await edit(chat, mid, `${q.q}\n\n✓ <b>${esc(picked.join(', '))}</b>`);
    return sel.includes('other') ? askText(uid, u, 'b2Other', t.otherPrompt) : ask(uid, u, 'B3');
  }
  if (!q.codes.includes(code)) return;
  const next = sel.includes(code) ? sel.filter((c) => c !== code) : [...sel, code];
  await saveFollowup(uid, { b2: next });
  await edit(chat, mid, q.q, keyboard('B2', q.o, q.codes, next, t.b2.done));
}

// 글·음성 답에서 저장할 값
function answerOf(msg: any): { text?: string; voice?: string } | null {
  if (msg.text) return { text: String(msg.text).slice(0, 2000) };
  const v = msg.voice ?? msg.audio ?? msg.video_note;
  return v?.file_id ? { voice: v.file_id } : null;
}

// 글·음성 답 처리. 설문이 기다리던 답이면 true (아니면 웹훅이 원래대로 처리)
export async function onFreeAnswer(msg: any): Promise<boolean> {
  const uid = uidOf(msg.from.id);
  const snap = await users().doc(uid).get();
  const u = snap.data();
  const field: string | undefined = u?.followup?.awaitText;
  const ans = answerOf(msg);
  if (!u || !field || !ans) return false;
  const t = textOf(u);

  if (field === 'b1Text' || field === 'b1Other') {
    await saveFollowup(uid, { b1Other: ans, awaitText: null, ...(field === 'b1Text' ? { b1: 'other' } : {}) });
    await ask(uid, u, 'B2');
  } else if (field === 'b2Other') {
    await saveFollowup(uid, { b2Other: ans, awaitText: null });
    await ask(uid, u, 'B3');
  } else if (field === 'story') {
    await saveFollowup(uid, { story: ans, awaitText: null, cur: null });
    await markStage(uid, 'C', { doneAt: FieldValue.serverTimestamp() });
    await send(msg.chat.id, t.cThanks);
    await notifyAdminStory(u, msg);
  } else {
    return false;
  }
  return true;
}

// 3일차 이야기가 오면 관리자에게 바로 보여 준다 (음성은 원본을 그대로 전달)
async function notifyAdminStory(u: User, msg: any): Promise<void> {
  const admin = ADMIN_CHAT_ID.value();
  if (!admin) return;
  const who = u.username ? `@${u.username}` : [u.firstName, u.lastName].filter(Boolean).join(' ');
  await send(admin, `🎙️ <b>새 이야기</b> · ${esc(who)} · 걱정: ${esc(KO.concern[u.survey?.concern as keyof typeof KO.concern] ?? '-')}`);
  await tg('forwardMessage', { chat_id: admin, from_chat_id: msg.chat.id, message_id: msg.message_id }).catch((e) => console.error('forward 실패', e));
}
