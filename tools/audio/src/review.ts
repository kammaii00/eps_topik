// 오디오 검수 서버: npm run review → http://127.0.0.1:5180
// 내 컴퓨터에서만 열리도록 127.0.0.1 에만 묶는다 (Storage 쓰기 권한이 있는 서버라서).
import http from 'node:http';
import { handleApi, warmUp } from './review-api.js';
import { reviewHtml } from './review-page.js';

const PORT = Number(process.env.REVIEW_PORT ?? 5180);

// 서버를 띄운다
async function main() {
  console.log('🎧 Storage 와 오디오 맞추는 중…');
  await warmUp();
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', `http://127.0.0.1:${PORT}`);
    if (url.pathname.startsWith('/api/') && (await handleApi(req, res, url))) return;
    if (url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(reviewHtml());
    }
    res.writeHead(404).end();
  });
  server.listen(PORT, '127.0.0.1', () => console.log(`\n👉 http://127.0.0.1:${PORT} 를 브라우저에서 여세요. (끄려면 Ctrl+C)`));
}

main().catch((e) => {
  console.error('\n❌ 검수 서버 실패:', e?.message ?? e);
  process.exit(1);
});
