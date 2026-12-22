// 봇이 보내는 문구 (크메르어 먼저, 영어 함께). ※ 크메르어는 원어민 검수 전
export const MSG = {
  loginOk: '✅ <b>ចូលគណនីបានជោគជ័យ!</b>\nសូមត្រឡប់ទៅកម្មវិធីវិញ ដើម្បីរៀនបន្ត។\n🛡️ យើងមិនមែនជាឈ្មួញកណ្ដាលទេ។ យើងមិនសន្យាផ្ដល់ការងារ ហើយមិនដែលសុំលុយពីអ្នកទេ។\n\n✅ <b>Logged in!</b> Go back to the app to continue.\n🛡️ We are not a broker. We never promise jobs and never ask you for money.',
  loginExpired: '⏰ តំណនេះផុតកំណត់ហើយ។ សូមចុច "ចូលតាម Telegram" ម្ដងទៀតនៅក្នុងកម្មវិធី។\n\n⏰ This login link has expired. Please tap "Log in with Telegram" in the app again.',
  backToApp: '↩️ ត្រឡប់ទៅកម្មវិធី / Back to the app',
  askPhone:
    '📱 ចែករំលែកលេខទូរស័ព្ទ ដើម្បីទទួលព័ត៌មានថ្មីៗ និងការរំលឹករៀន (មិនបង្ខំ)។\n👇 ចុចប៊ូតុង «📱 ចែករំលែកលេខទូរស័ព្ទ» ខាងក្រោម។ បើមិនឃើញប៊ូតុង សូមចុចរូប ⌨️ នៅខាងស្ដាំប្រអប់សរសេរសារ។' +
    '\n\n📱 Share your phone number to get study reminders and news (optional).\n👇 Tap the "📱 Share phone" button below. If you can\'t see it, tap the ⌨️ icon next to the message box.',
  phoneButton: '📱 ចែករំលែកលេខទូរស័ព្ទ / Share phone',
  laterButton: '⏭️ ពេលក្រោយ / Later',
  phoneLater: 'យល់ហើយ 🙂 អ្នកអាចចែករំលែកពេលក្រោយ ពីការកំណត់ (Settings) ក្នុងកម្មវិធី។\n\nOK 🙂 You can share it later from Settings in the app.',
  phoneThanks: '🙏 អរគុណ! យើងបានទទួលលេខរបស់អ្នកហើយ។\n\n🙏 Thank you! We saved your number.',
  phoneNotYours: '⚠️ សូមចែករំលែកលេខរបស់អ្នកផ្ទាល់ ដោយចុចប៊ូតុងខាងក្រោម។\n\n⚠️ Please share your own number with the button below.',
  welcome:
    '👋 សួស្ដី! រៀនពាក្យ EPS-TOPIK ២,២០២ ពាក្យ ឥតគិតថ្លៃ ដូចលេងហ្គេម។\n🛡️ យើងមិនមែនជាឈ្មួញកណ្ដាលទេ។ យើងមិនសន្យាផ្ដល់ការងារ ហើយមិនដែលសុំលុយពីអ្នកទេ។\n\n👋 Hi! Learn 2,202 EPS-TOPIK words for free, like a game.\n🛡️ We are not a broker. We never promise jobs and never ask you for money.',
  openApp: '🎮 ចាប់ផ្ដើមរៀន / Start learning',
  deleteAsk: 'ដើម្បីលុបគណនី និងទិន្នន័យទាំងអស់ សូមផ្ញើ /deleteconfirm\n\nTo delete your account and all data, send /deleteconfirm',
  deleted: '🗑️ គណនី និងទិន្នន័យរបស់អ្នកត្រូវបានលុបហើយ។\n\n🗑️ Your account and data have been deleted.',
} as const;
