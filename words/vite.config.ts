import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 도메인 맨 위(/)에서 서비스한다 (/privacy 같은 하위 주소에서도 파일 경로가 맞도록)
export default defineConfig({
  base: '/',
  plugins: [react()],
  server: { host: true },
});
