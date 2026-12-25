// 봇 설문 진행: 질문 보내기, 버튼 답·글/음성 답 받기, 다음 질문으로 넘기기.
// 상태는 users/{uid}.followup 에 둔다 — cur(지금 기다리는 질문), awaitText(글·음성을 기다리는 칸), stage.{B,C,D},
//   msgId(버튼이 살아 있는 단 하나의 메시지), mids(질문별로 답이 적힌 메시지)
// msgId 가 아닌 예전 메시지의 버튼은 무시한다. 잘못 누른 답은 '◀ 이전 질문'(q:<돌아갈 질문>:_back)으로 고친다.
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { CODES, type ButtonConcern, type Lang, type StageId, type SurveyText } from './survey-defs.js';
import { EN } from './survey-en.js';
import { KM } from './survey-km.js';
import { KO } from './survey-ko.js';
import { ADMIN_CHAT_ID, ack, clearButtons, edit, esc, remove, send, tg, uidOf } from './telegram.js';

type QId = 'B0' | 'B1' | 'B2' | 'B3' | 'D' | 'D2';
type User = Record<string, any>;

// '◀ 이전 질문'을 누르면 돌아갈 질문
const PREV: Partial<Record<QId, QId>> = { B1: 'B0', B2: 'B1', B3: 'B2', D2: 'D' };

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

// '이전 질문'·'마지막 답 고치기' 버튼 한 줄
const backRow = (target: QId, label: string) => [{ text: label, callback_data: `q:${target}:_back` }];

// 버튼 달린 메시지를 보내고(mid 가 있으면 그 메시지를 바꾸고) 살아 있는 메시지로 기록한다
async function show(uid: string, u: User, text: string, rows: unknown[][], patch: Record<string, unknown>, mid?: number): Promise<void> {
  if (mid) await edit(u.chatId, mid, text, rows);
  const msgId = mid ?? (await send(u.chatId, text, rows.length ? { reply_markup: { inline_keyboard: rows } } : {}));
  await saveFollowup(uid, { ...patch, msgId });
}

// 질문 하나를 보낸다. mid 가 있으면 새로 보내지 않고 그 메시지를 질문으로 바꾼다
export async function ask(uid: string, u: User, qid: QId, prefix = '', mid?: number): Promise<void> {
  const t = textOf(u);
  const concern = u.survey?.concern as string;
  const prev = PREV[qid];
  const back = prev ? [backRow(prev, t.back)] : [];
  if (qid === 'B1' && concern === 'other') {
    const text = t.b1OtherConcern.replace('{text}', esc(String(u.survey?.concernText ?? '')));
    return show(uid, u, prefix + text, back, { cur: 'B1', awaitText: 'b1Text' }, mid);
  }
  const q = questionOf(t, qid, concern as ButtonConcern);
  const multi = qid === 'B2';
  const rows = keyboard(qid, q.o, q.codes, multi ? (u.followup?.b2 ?? []) : [], multi ? t.b2.done : undefined);
  await show(uid, u, prefix + q.q, [...rows, ...back], { cur: qid, awaitText: null }, mid);
}

// '기타'를 골랐을 때 글·음성을 기다린다 (잘못 골랐으면 같은 질문으로 돌아갈 수 있게)
function askText(uid: string, u: User, qid: QId, field: string): Promise<void> {
  const t = textOf(u);
  return show(uid, u, t.otherPrompt, [backRow(qid, t.back)], { awaitText: field });
}

// 단계를 마치고 '마지막 답 고치기' 버튼이 달린 끝인사를 보낸다
async function finish(uid: string, u: User, id: StageId, last: QId, text: string): Promise<void> {
  await markStage(uid, id, { doneAt: FieldValue.serverTimestamp() });
  await show(uid, u, text, [backRow(last, textOf(u).fixLast)], { cur: null, awaitText: null });
}

// 단계를 시작한다 (retry 면 '다시 여쭤볼게요'와 함께 멈춘 질문부터)
export async function startStage(uid: string, u: User, id: StageId, retry: boolean): Promise<void> {
  const t = textOf(u);
  const pre = retry ? `${t.reminder}\n\n` : '';
  const cur: string = u.followup?.cur ?? '';
  if (u.followup?.msgId) await clearButtons(u.chatId, u.followup.msgId); // 전에 보낸 메시지의 버튼은 닫는다
  if (id === 'B') {
    if (!retry) await send(u.chatId, `${t.bIntro.replace('{concern}', esc(t.concern[u.survey.concern as keyof typeof t.concern] ?? ''))}\n${t.stopHint}`);
    await ask(uid, u, retry && /^B[0-3]$/.test(cur) ? (cur as QId) : 'B0', pre);
  } else if (id === 'C') {
    await send(u.chatId, pre + t.c);
    await saveFollowup(uid, { cur: 'C', awaitText: 'story', msgId: null });
  } else {
    await ask(uid, u, retry && cur === 'D2' ? 'D2' : 'D', pre);
  }
  await markStage(uid, id, retry ? { retried: true, retriedAt: FieldValue.serverTimestamp() } : { sentAt: FieldValue.serverTimestamp(), retried: false });
}

// 누른 버튼이 지금 유효한지 확인하고 '처리함'으로 바꾼다 (두 번 빠르게 눌러도 한 번만 통하게 트랜잭션으로)
// 유효하면 최신 사용자 정보를, 아니면 stale(예전 메시지인지)을 돌려준다
async function claim(uid: string, mid: number, qid: QId, code: string): Promise<{ u?: User; stale?: User }> {
  const ref = users().doc(uid);
  return getFirestore().runTransaction(async (tx) => {
    const u = (await tx.get(ref)).data() as User | undefined;
    if (!u) return {};
    const fu = u.followup ?? {};
    const live = fu.msgId === undefined ? fu.cur === qid : fu.msgId === mid; // msgId 가 없으면 이 기능 전에 보낸 질문
    if (!live) return Object.values(fu.mids ?? {}).includes(mid) ? {} : { stale: u };
    if (code === '_back') return fu.cur === qid && !fu.awaitText ? {} : { u };
    if (fu.cur !== qid || fu.awaitText) return {};
    if (qid === 'B2' && code !== '_done') {
      if (!(CODES.b2 as readonly string[]).includes(code)) return {};
      const sel: string[] = fu.b2 ?? [];
      const b2 = sel.includes(code) ? sel.filter((c) => c !== code) : [...sel, code];
      tx.set(ref, { followup: { b2, msgId: mid } }, { merge: true });
      return { u: { ...u, followup: { ...fu, b2 } } };
    }
    if (qid === 'B2' && !fu.b2?.length) return {};
    tx.set(ref, { followup: { msgId: null, mids: { [qid]: mid } } }, { merge: true });
    return { u };
  });
}

// 버튼 답 처리 (callback_data = q:<질문>:<코드>)
export async function onCallback(cb: any): Promise<void> {
  await ack(cb.id);
  const [p, qid, code] = String(cb.data ?? '').split(':') as [string, QId, string];
  if (p !== 'q' || !cb.message) return;
  const uid = uidOf(cb.from.id);
  const chat = cb.message.chat.id;
  const mid = cb.message.message_id;
  const { u, stale } = await claim(uid, mid, qid, code);
  if (stale) return edit(chat, mid, textOf(stale).stale);
  if (!u) return;

  if (code === '_back') {
    const old = u.followup?.mids?.[qid];
    if (old && old !== mid) await remove(chat, old); // 고칠 답이 적힌 메시지는 지워 혼동을 막는다
    return ask(uid, u, qid, '', mid);
  }
  const t = textOf(u);
  const q = questionOf(t, qid, u.survey?.concern as ButtonConcern);
  if (qid === 'B2' && code !== '_done') {
    return edit(chat, mid, q.q, [...keyboard('B2', q.o, q.codes, u.followup.b2, t.b2.done), backRow('B1', t.back)]);
  }
  const picked = qid === 'B2' ? (u.followup.b2 as string[]) : [code];
  const labels = q.codes.map((c, i) => (picked.includes(c) ? q.o[i] : '')).filter(Boolean);
  await edit(chat, mid, `${q.q}\n\n✓ <b>${esc(labels.join(', '))}</b>`);
  await saveAnswer(uid, u, qid, code, picked);
}

// 답을 저장하고 다음으로 넘긴다. 답을 고쳐서 필요 없어진 값(기타 글, 시간대)은 지운다
async function saveAnswer(uid: string, u: User, qid: QId, code: string, picked: string[]): Promise<void> {
  const t = textOf(u);
  const other = picked.includes('other');
  if (qid === 'B0') {
    await saveFollowup(uid, { daily: code });
    return ask(uid, u, 'B1');
  }
  if (qid === 'B1') {
    await saveFollowup(uid, { b1: code, ...(other ? {} : { b1Other: FieldValue.delete() }) });
    return other ? askText(uid, u, 'B1', 'b1Other') : ask(uid, u, 'B2');
  }
  if (qid === 'B2') {
    if (!other) await saveFollowup(uid, { b2Other: FieldValue.delete() });
    return other ? askText(uid, u, 'B2', 'b2Other') : ask(uid, u, 'B3');
  }
  if (qid === 'B3') {
    await saveFollowup(uid, { b3: code });
    return finish(uid, u, 'B', 'B3', t.bThanks);
  }
  if (qid === 'D' && code === 'yes') {
    await saveFollowup(uid, { interview: { ok: true } });
    await markStage(uid, 'D', { doneAt: FieldValue.delete() }); // '아니요'에서 바꾼 경우 시간대를 다시 받는다
    return ask(uid, u, 'D2');
  }
  if (qid === 'D') {
    await saveFollowup(uid, { interview: { ok: false, time: FieldValue.delete() } });
    return finish(uid, u, 'D', 'D', t.dNo);
  }
  await saveFollowup(uid, { interview: { time: code } });
  return finish(uid, u, 'D', 'D2', t.dYes);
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
  if (u.followup.msgId) await clearButtons(msg.chat.id, u.followup.msgId); // 안내 메시지의 '이전 질문' 버튼 닫기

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
