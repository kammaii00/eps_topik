// 앱에서 오류 신고가 들어오면 관리자 텔레그램으로 바로 알린다.
import './options.js';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { ADMIN_CHAT_ID, BOT_TOKEN, esc, send } from './telegram.js';

const KIND: Record<string, string> = { translation: '번역', audio: '소리', picture: '그림', other: '기타' };

export const onReport = onDocumentCreated({ document: 'reports/{id}', secrets: [BOT_TOKEN] }, async (event) => {
  const d = event.data?.data();
  const admin = ADMIN_CHAT_ID.value();
  if (!d || !admin) return;
  const lines = [
    `🚩 <b>오류 신고</b> · ${esc(KIND[d.kind] ?? d.kind)}`,
    d.wordKo ? `단어: <b>${esc(d.wordKo)}</b> (${esc(d.wordId ?? '')})` : '',
    d.topicId ? `주제: ${esc(d.topicId)}` : '',
    d.message ? `메모: ${esc(d.message)}` : '',
    `화면언어: ${esc(d.ui ?? '')} · ${d.uid ? `사용자 ${esc(d.uid)}` : '비로그인'}`,
  ];
  await send(admin, lines.filter(Boolean).join('\n'));
});
