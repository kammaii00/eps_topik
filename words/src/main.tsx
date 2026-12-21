import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { warmCloud } from './lib/cloud';
import { loadProgress } from './lib/storage';
import PrivacyPage from './screens/PrivacyPage';
import './styles/base.css';
import './styles/home.css';
import './styles/game.css';
import './styles/account.css';

// 주소에 맞는 화면을 고른다 (/privacy 는 개인정보 처리방침)
const isPrivacy = location.pathname.replace(/\/+$/, '') === '/privacy';

// 앱을 화면에 붙이고, 한가할 때 Firebase(사용 기록·로그인)를 불러온다
createRoot(document.getElementById('root')!).render(
  <StrictMode>{isPrivacy ? <PrivacyPage initial={loadProgress().settings.ui} /> : <App />}</StrictMode>,
);
warmCloud();
