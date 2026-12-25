// 봇 설문 문구 — 영어
import type { SurveyText } from './survey-defs.js';

export const EN: SurveyText = {
  concern: {
    study: 'Learning Korean itself',
    score: 'Getting a good test score',
    fitness: 'The physical fitness test',
    interview: 'The Korean interview',
    select: 'Getting picked by an employer after passing',
    money: 'Costs and debt',
    scam: 'Brokers and scams',
    life: 'Work and life in Korea',
    other: 'Other',
  },
  bIntro: 'Yesterday you said "<b>{concern}</b>" worries you most. Your answers decide what we build next — just 4 quick questions (30 seconds).',
  stopHint: '(Send /stop to stop receiving questions)',
  daily: { q: 'How long do you study per day, including outside this app?', o: ['Under 15 min', '15–30 min', '30–60 min', 'Over 1 hour'] },
  b1: {
    study: {
      q: 'What blocks you most when studying?',
      o: ['Listening is too fast', "Words don't stick", 'Grammar', 'Reading long texts', 'No time to study', 'Hard to keep going alone', "Don't know where to start", 'Other'],
    },
    score: {
      q: 'What worries you most about your score?',
      o: ['I scored low before', 'Listening score', 'Reading score', "Can't finish in time", 'Computer test format is unfamiliar', "Don't know my level", 'Other'],
    },
    fitness: { q: 'What worries you about the fitness test?', o: ["Don't know what is tested", "Don't know the passing standard", 'No place or way to practice', 'Not fit enough', 'Other'] },
    interview: {
      q: 'What worries you about the Korean interview?',
      o: ["Don't know what they ask", 'Might not understand the questions', 'Hard to answer in Korean', 'No one to practice with', 'Nervous', 'Other'],
    },
    select: {
      q: 'What is your situation now?',
      o: ['Not tested yet, but worried about later', 'Passed and waiting', 'Not picked before the period ended', "Don't know the selection/contract process", 'Other'],
    },
    money: { q: 'Which cost is the biggest burden?', o: ['School fees', 'Test fee', 'Documents & health check', "Can't work while studying", 'Departure costs', 'Existing debt', 'Other'] },
    scam: {
      q: 'Have you or people around you experienced this?',
      o: ['Offers to pass/get a job for money', 'Fake information', 'Document agent scams', 'Not seen, just worried', 'Other'],
    },
    life: {
      q: 'What worries you most?',
      o: ['Korean at work', 'Hard work', 'Boss & coworkers', 'Wages & contract', 'Loneliness, missing family', 'Food & daily life', 'No one to ask', 'Other'],
    },
  },
  b1OtherConcern: 'You wrote in the app: "{text}"\nPlease tell us a bit more. A voice message is fine too.',
  otherPrompt: 'Please write a short answer. A voice message is fine too.',
  b2: {
    q: 'What have you tried so far to solve this? (choose all that apply, then tap "Done")',
    o: ['Korean school', 'YouTube', 'Apps', 'Asked friends/seniors', 'Facebook/Telegram groups', 'Paid an agent', 'Nothing yet', 'Other'],
    done: '✅ Done',
  },
  b3: { q: 'Since you started preparing, how much have you spent on this in total?', o: ['$0', 'Under $10', '$10–30', '$30–100', '$100–200', '$200–300', '$300+'] },
  bThanks: '🙏 Thank you! Your answers help us make lessons that fit you.',
  c: '🎙️ Tell us about the <b>hardest moment</b> while preparing for EPS.\nWhen, what happened, and what you did — a 1-minute voice message is perfect. Text is fine too.',
  cThanks: '🙏 Thank you for sharing! We will use it to build better study tools.',
  d: {
    q: "📞 Could you share your story in a 15-minute call later?\nWe'll contact selected people. Participants get a 10-minute Korean speaking practice with a Korean teacher.",
    o: ['Yes', 'No'],
  },
  d2: { q: 'What time suits you?', o: ['Weekday daytime', 'Weekday evening', 'Weekend'] },
  dYes: "🙏 Thank you! We'll contact you on this Telegram.",
  dNo: 'Got it 🙂 Thank you! Keep studying a little every day.',
  reminder: '⏰ Asking once more:',
  back: '◀ Previous question',
  fixLast: '◀ Change my last answer',
  stale: 'This question is already closed.',
  stopped: "✅ We won't send more questions. You can keep studying as usual.",
};
