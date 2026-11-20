// 검수 화면 HTML·스크립트. 과별로 단어 오디오를 듣고, 마음에 안 들면 재생성/되돌리기, 좋으면 확인 표시.
import { reviewCss } from './review-style.js';

const VOICES = ['Aoede', 'Kore', 'Leda', 'Zephyr', 'Callirrhoe', 'Autonoe', 'Despina', 'Erinome', 'Laomedeia', 'Achernar', 'Sulafat', 'Puck', 'Charon', 'Fenrir', 'Orus', 'Iapetus', 'Algenib', 'Schedar'];

// 브라우저에서 도는 스크립트 (문자열로 넣는다)
const script = `
const $ = (s) => document.querySelector(s);
let data, rows = [], cur = 0, onlyTodo = false;
const audio = new Audio();

// 토스트 알림
function toast(msg, err) { const t = $('#toast'); t.textContent = msg; t.className = 'show' + (err ? ' err' : ''); clearTimeout(t._h); t._h = setTimeout(() => (t.className = ''), err ? 4000 : 1600); }

// API 호출 (실패 시 서버 오류 메시지를 띄운다)
async function api(path, body) {
  const r = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || r.statusText);
  return j;
}

// 화면에 보일 줄 목록 (확인 안 된 것만 보기 필터 적용)
function visible() { return data.clips.filter((c) => !onlyTodo || !c.ok); }

// 상단 개수·사이드바 진행률 갱신
function renderCounts() {
  const all = data.clips, ok = all.filter((c) => c.ok).length, has = all.filter((c) => c.has).length;
  $('#count').innerHTML = '확인 <b>' + ok + '</b> / 있음 ' + has + ' / 전체 ' + all.length;
  $('nav').innerHTML = data.topics.map((t) => {
    const cs = all.filter((c) => c.unit === t.unit), n = cs.filter((c) => c.ok).length;
    return '<a href="#u' + t.unit + '" class="' + (n === cs.length && cs.length ? 'done' : '') + '"><span>' + t.emoji + ' ' + t.unit + '. ' + t.ko + '</span><small>' + n + '/' + cs.length + '</small></a>';
  }).join('');
}

// 한 줄 HTML
function rowHtml(c, i) {
  return '<div class="row ' + (c.ok ? 'ok ' : '') + (c.has ? '' : 'missing ') + (i === cur ? 'cur' : '') + '" data-i="' + i + '">' +
    '<input type="checkbox" class="chk" ' + (c.ok ? 'checked' : '') + (c.has ? '' : ' disabled') + ' data-act="ok">' +
    '<div class="emo">' + (c.emoji || '·') + '</div>' +
    '<div><div class="ko">' + c.ko + '</div>' + (c.say !== c.ko ? '<div class="say">🔊 ' + c.say + '</div>' : '') + '</div>' +
    '<div class="km">' + c.km + '</div><div class="en">' + c.en + '</div>' +
    '<div class="acts">' + (c.has
      ? '<button class="play" data-act="play">▶</button><button data-act="regen">재생성</button><button data-act="undo"' + (c.undo ? '' : ' disabled') + '>되돌리기</button>'
      : '<span class="tag">오디오 없음</span><button class="primary" data-act="regen">만들기</button>') +
    (c.regen ? '<span class="regen-n">×' + c.regen + '</span>' : '') + '</div></div>';
}

// 목록 전체 그리기 (과별 묶음)
function render() {
  rows = visible();
  if (cur >= rows.length) cur = Math.max(0, rows.length - 1);
  let html = '', last = 0;
  rows.forEach((c, i) => {
    if (c.unit !== last) {
      last = c.unit;
      const t = data.topics.find((x) => x.unit === c.unit) || { ko: '', km: '', emoji: '' };
      html += '<div class="unit-head" id="u' + c.unit + '"><h2>' + t.emoji + ' ' + c.unit + '과 · ' + t.ko + '</h2><small>' + t.km + '</small><button data-ok-unit="' + c.unit + '">이 과 전체 확인</button></div>';
    }
    html += rowHtml(c, i);
  });
  $('main').innerHTML = html || '<p>모두 확인했습니다 🎉</p>';
  renderCounts();
}

// 한 줄만 다시 그리기
function update(newRow) {
  const i = data.clips.findIndex((c) => c.key === newRow.key);
  if (i >= 0) data.clips[i] = newRow;
  render();
}

// 오디오 재생 (캐시 무시용 시각값을 붙인다)
function play(c) { if (!c || !c.has) return; audio.src = '/api/audio/' + c.key + '?t=' + Date.now(); audio.play().catch(() => {}); }

// 현재 줄로 이동하고 자동재생
function go(i, autoplay) {
  if (!rows.length) return;
  cur = Math.max(0, Math.min(rows.length - 1, i));
  document.querySelectorAll('.row').forEach((el) => el.classList.toggle('cur', +el.dataset.i === cur));
  const el = document.querySelector('.row[data-i="' + cur + '"]');
  if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  if (autoplay && $('#auto').checked) play(rows[cur]);
}

// 줄 하나에 대한 동작 (재생/재생성/되돌리기/확인)
async function act(kind, c) {
  if (!c) return;
  const el = document.querySelector('.row[data-i="' + rows.indexOf(c) + '"]');
  try {
    if (kind === 'play') return play(c);
    el && el.classList.add('busy');
    if (kind === 'regen') { toast('🎙️ 만드는 중… ' + c.say); const r = await api('/api/regen', { key: c.key, voice: $('#voice').value, style: $('#style').value }); update(r); play(r); toast('새 오디오 ✓'); }
    if (kind === 'undo') { const r = await api('/api/undo', { key: c.key }); update(r); play(r); toast('되돌렸습니다'); }
    if (kind === 'ok') { const r = await api('/api/ok', { key: c.key, ok: !c.ok }); r.rows.forEach(update); }
  } catch (e) { toast(e.message, true); render(); }
}

// 클릭 처리
document.addEventListener('click', async (e) => {
  const unit = e.target.dataset.okUnit;
  if (unit) {
    const keys = data.clips.filter((c) => c.unit === +unit && c.has).map((c) => c.key);
    const r = await api('/api/ok', { keys, ok: true }); r.rows.forEach((x) => { const i = data.clips.findIndex((c) => c.key === x.key); data.clips[i] = x; });
    render(); return toast(unit + '과 ' + keys.length + '개 확인');
  }
  const kind = e.target.dataset.act, rowEl = e.target.closest('.row');
  if (!rowEl) return;
  const i = +rowEl.dataset.i;
  if (kind) { if (kind !== 'ok') e.preventDefault(); cur = i; act(kind, rows[i]); } else go(i, true);
});

// 키보드 단축키
document.addEventListener('keydown', (e) => {
  if (e.target.matches('input[type=text], select')) return;
  const c = rows[cur];
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); play(c); }
  else if (k === 'j' || e.key === 'ArrowDown') { e.preventDefault(); go(cur + 1, true); }
  else if (k === 'k' || e.key === 'ArrowUp') { e.preventDefault(); go(cur - 1, true); }
  else if (k === 'r') act('regen', c);
  else if (k === 'u') act('undo', c);
  else if (k === 'c') act('ok', c);
  else if (e.key === 'Enter') { e.preventDefault(); if (c && c.has && !c.ok) api('/api/ok', { key: c.key, ok: true }).then((r) => { r.rows.forEach(update); go(cur + (onlyTodo ? 0 : 1), true); }); else go(cur + 1, true); }
});

$('#todo').addEventListener('change', (e) => { onlyTodo = e.target.checked; cur = 0; render(); });

// 처음 불러오기
api('/api/list').then((d) => { data = d; $('#voice').value = d.voice; $('#style').value = d.style; render(); });
`;

// 검수 화면 전체 HTML 을 만든다
export function reviewHtml(): string {
  const opts = VOICES.map((v) => `<option>${v}</option>`).join('');
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>EPS 단어 오디오 검수</title><style>${reviewCss}</style></head><body>
<header>
  <h1>🎧 EPS 단어 오디오 검수</h1><span class="count" id="count"></span>
  <label><input type="checkbox" id="auto" checked> 자동재생</label>
  <label><input type="checkbox" id="todo"> 확인 안 된 것만</label>
  <label>목소리 <select id="voice">${opts}</select></label>
  <label>스타일 <input type="text" id="style"></label>
  <div class="keys">Space 재생 · J/K(↓/↑) 이동 · Enter 확인 후 다음 · R 재생성 · U 되돌리기 · C 확인 토글</div>
</header>
<div class="wrap"><nav></nav><main>불러오는 중…</main></div>
<div id="toast"></div>
<script>${script}</script></body></html>`;
}
