import './options.js';
// 매일 저녁 7시(캄보디아 시간)에 설문 단계를 보낸다.
// 설문(가입 질문)에 답한 날을 0일로 → 1일차 B, 3일차 C, 7일차 D. 답이 없으면 다음 날 한 번만 다시 묻는다.
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { STAGES } from './survey-defs.js';
import { startStage } from './survey-flow.js';
import { BOT_TOKEN } from './telegram.js';

const TZ = 'Asia/Phnom_Penh';
const WINDOW_DAYS = 12; // 7일차 + 다시 묻기 + 여유

// 캄보디아 날짜(YYYY-MM-DD)
const dateKey = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);

// 두 날짜 사이 날 수
const daysBetween = (from: Date, to: Date) => Math.round((Date.parse(dateKey(to)) - Date.parse(dateKey(from))) / 86400000);

// 한 사용자에게 오늘 보낼 것이 있으면 하나만 보낸다
async function stepUser(uid: string, u: Record<string, any>, now: Date): Promise<string | null> {
  const fu = u.followup ?? {};
  if (!u.chatId || !u.survey?.concern || !u.surveyAt || fu.stopped) return null;
  const day = daysBetween(u.surveyAt.toDate(), now);
  for (const s of STAGES) {
    const st = fu.stage?.[s.id];
    if (st?.doneAt) continue;
    if (!st?.sentAt) {
      if (day < s.day) return null;
      await startStage(uid, u, s.id, false);
      return `${s.id}`;
    }
    const sentToday = dateKey(st.sentAt.toDate()) === dateKey(now);
    if (!st.retried && !sentToday) {
      await startStage(uid, u, s.id, true);
      return `${s.id}-retry`;
    }
    if (!st.retried) return null; // 오늘 보냈으니 기다린다
    // 다시 물었는데도 답이 없으면 이 단계는 넘어간다
  }
  return null;
}

export const surveyDaily = onSchedule(
  { schedule: '0 19 * * *', timeZone: TZ, secrets: [BOT_TOKEN], timeoutSeconds: 540 },
  async () => {
    const now = new Date();
    const since = Timestamp.fromMillis(now.getTime() - WINDOW_DAYS * 86400000);
    const snap = await getFirestore().collection('users').where('surveyAt', '>=', since).get();
    const sent: string[] = [];
    for (const doc of snap.docs) {
      try {
        const r = await stepUser(doc.id, doc.data(), now);
        if (r) sent.push(`${doc.id}:${r}`);
      } catch (e) {
        console.error('설문 보내기 실패', doc.id, e);
      }
      await new Promise((r) => setTimeout(r, 80)); // 텔레그램 속도 제한 여유
    }
    console.log(`설문 발송 ${sent.length}건`, sent.join(' '));
  },
);
