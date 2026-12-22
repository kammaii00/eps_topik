// 개인정보 처리방침 (/privacy). 크메르어·영어·한국어. ※ 법률 검토 전 초안, 크메르어는 원어민 검수 전
import { useState } from 'react';
import type { UiLang } from '../lib/i18n';

type Doc = { title: string; updated: string; sections: [string, string][] };

const DOCS: Record<UiLang, Doc> = {
  km: {
    title: 'គោលការណ៍ឯកជនភាព',
    updated: 'ធ្វើបច្ចុប្បន្នភាព៖ ២២ ធ្នូ ២០២៦',
    sections: [
      ['អ្នកណាជាអ្នកប្រើប្រាស់ទិន្នន័យ', 'Angkorea (angkorea.com) ជាសេវារៀនពាក្យ EPS-TOPIK ឥតគិតថ្លៃ។ មិនមែនជាសេវាផ្លូវការរបស់ HRD Korea ឬ EPS-TOPIK ទេ។ យើងមិនមែនជាឈ្មួញកណ្ដាល មិនសន្យាផ្ដល់ការងារ ហើយមិនដែលសុំលុយទេ។'],
      ['ទិន្នន័យដែលយើងរក្សាទុក', '• ឈ្មោះ ឈ្មោះអ្នកប្រើ និងលេខសម្គាល់ Telegram (ពេលអ្នកចូលគណនី)\n• លេខទូរស័ព្ទ (តែពេលអ្នកចុចចែករំលែកប៉ុណ្ណោះ)\n• ចម្លើយស្ទង់មតិ (រួមទាំងសារជាសំឡេងដែលអ្នកផ្ញើទៅ bot)\n• ការរៀន (ពាក្យដែលបានរៀន ពេលវេលារៀន)\n• របាយការណ៍កំហុសដែលអ្នកផ្ញើ\n• ស្ថិតិប្រើប្រាស់ទូទៅ (Google Analytics)'],
      ['គោលបំណង', 'រក្សាទុកការរៀនរបស់អ្នក កែលម្អមេរៀន និងផ្ញើព័ត៌មាន ឬការរំលឹករៀនតាម Telegram។ យើងមិនលក់ទិន្នន័យរបស់អ្នកទេ។'],
      ['កន្លែងរក្សាទុក', 'ទិន្នន័យត្រូវបានរក្សាទុកនៅលើ Google Firebase (ម៉ាស៊ីនមេនៅសិង្ហបុរី និងប្រទេសផ្សេងទៀត)។'],
      ['លុបទិន្នន័យ', 'ផ្ញើ /delete ទៅកាន់ bot Telegram របស់យើង ដើម្បីលុបគណនី និងទិន្នន័យទាំងអស់។'],
    ],
  },
  en: {
    title: 'Privacy Policy',
    updated: 'Updated: 22 Dec 2026',
    sections: [
      ['Who we are', 'Angkorea (angkorea.com) is a free EPS-TOPIK vocabulary service. It is not an official service of HRD Korea or EPS-TOPIK. We are not a broker, do not promise jobs, and never ask for money.'],
      ['What we store', '• Your Telegram name, username and ID (when you log in)\n• Your phone number (only if you tap "Share phone")\n• Your survey answers (including voice messages you send to our bot)\n• Your learning progress (words learned, study time)\n• Problem reports you send\n• General usage statistics (Google Analytics)'],
      ['Why', 'To save your progress, improve the lessons, and send you news or study reminders on Telegram. We do not sell your data.'],
      ['Where', 'Data is stored on Google Firebase (servers in Singapore and other countries).'],
      ['Delete your data', 'Send /delete to our Telegram bot to delete your account and all your data.'],
    ],
  },
  ko: {
    title: '개인정보 처리방침',
    updated: '최종 수정: 2026년 12월 22일',
    sections: [
      ['운영자', 'Angkorea(angkorea.com)은 무료 EPS-TOPIK 단어 학습 서비스입니다. HRD Korea 또는 EPS-TOPIK의 공식 서비스가 아닙니다. 브로커가 아니며, 취업을 약속하거나 돈을 요구하지 않습니다.'],
      ['저장하는 정보', '• 텔레그램 이름·사용자명·ID (로그인 시)\n• 전화번호 (직접 공유한 경우만)\n• 설문 답변 (봇에 보낸 음성 메시지 포함)\n• 학습 기록 (배운 단어, 학습 시간)\n• 보낸 오류 신고\n• 일반 이용 통계 (Google Analytics)'],
      ['이용 목적', '학습 진도 저장, 학습 내용 개선, 텔레그램으로 소식·학습 알림 발송. 개인정보를 판매하지 않습니다.'],
      ['보관 장소', 'Google Firebase (싱가포르 및 기타 국가의 서버)'],
      ['삭제 요청', '텔레그램 봇에 /delete 를 보내면 계정과 모든 데이터가 삭제됩니다.'],
    ],
  },
};

export default function PrivacyPage({ initial }: { initial: UiLang }) {
  const [lang, setLang] = useState<UiLang>(initial);
  const d = DOCS[lang];
  return (
    <div className="privacy">
      <div className="seg">
        {(['km', 'en', 'ko'] as UiLang[]).map((l) => (
          <button key={l} type="button" className={l === lang ? 'on' : ''} onClick={() => setLang(l)}>{{ km: 'ខ្មែរ', en: 'English', ko: '한국어' }[l]}</button>
        ))}
      </div>
      <h1>{d.title}</h1>
      <small>{d.updated}</small>
      {d.sections.map(([h, body]) => (
        <section key={h}>
          <h2>{h}</h2>
          <p>{body}</p>
        </section>
      ))}
      <a className="cta dark" href="/">🎮 EPS 단어</a>
    </div>
  );
}
