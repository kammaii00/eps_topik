// 관리자가 봇에 /report 를 보내면 설문 결과 전체를 CSV(엑셀로 열림) 파일로 보내 준다.
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { ADMIN_CHAT_ID, send, sendFile } from './telegram.js';

const TZ = 'Asia/Phnom_Penh';
const COLUMNS = [
  'uid', 'username', 'name', 'phone', 'ui', 'surveyAt', 'lessons_words',
  'sector', 'examWhen', 'status', 'concern', 'concernText',
  'daily', 'b1', 'b1Other', 'b2', 'b2Other', 'b3', 'story', 'interview_ok', 'interview_time', 'stopped',
];

// 날짜를 캄보디아 시간 문자열로
const fmt = (ts?: Timestamp) => (ts ? new Intl.DateTimeFormat('sv-SE', { timeZone: TZ, dateStyle: 'short', timeStyle: 'short' }).format(ts.toDate()) : '');

// 글·음성 답을 한 칸 글로
const ansText = (a?: { text?: string; voice?: string }) => (a?.text ?? (a?.voice ? '[음성]' : ''));

// 진도 JSON 에서 배운 단어 수
function learned(json?: string): number | '' {
  try {
    return json ? Object.keys(JSON.parse(json).words ?? {}).length : '';
  } catch {
    return '';
  }
}

// CSV 한 칸 (쉼표·따옴표·줄바꿈 처리)
const cell = (v: unknown) => {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

// 관리자 대화인지 확인하고 결과 파일을 보낸다. 처리했으면 true
export async function exportReport(chatId: number): Promise<boolean> {
  if (!ADMIN_CHAT_ID.value() || String(chatId) !== ADMIN_CHAT_ID.value()) return false;
  const snap = await getFirestore().collection('users').where('surveyAt', '>', Timestamp.fromMillis(0)).get();
  const rows = snap.docs.map((d) => {
    const u = d.data();
    const s = u.survey ?? {};
    const f = u.followup ?? {};
    return [
      d.id, u.username, [u.firstName, u.lastName].filter(Boolean).join(' '), u.phone, u.ui, fmt(u.surveyAt), learned(u.progress),
      s.sector, s.examWhen, s.status, s.concern, s.concernText,
      f.daily, f.b1, ansText(f.b1Other), (f.b2 ?? []).join('|'), ansText(f.b2Other), f.b3, ansText(f.story), f.interview?.ok, f.interview?.time, f.stopped,
    ];
  });
  if (!rows.length) {
    await send(chatId, '아직 설문 답이 없어요.');
    return true;
  }
  const csv = '\uFEFF' + [COLUMNS, ...rows].map((r) => r.map(cell).join(',')).join('\n');
  const name = `survey_${new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date())}.csv`;
  await sendFile(chatId, name, csv, `설문 응답 ${rows.length}명 · 음성 답은 [음성]으로 표시 (원본은 이 대화에 전달된 메시지)`);
  return true;
}
