import type { AnswerKey, Exam, Responses } from '../types/exam';

export interface SkillStat {
  skill: string;
  correct: number;
  total: number;
}

export interface GradeResult {
  score: number;
  correct: number;
  total: number;
  reading: { correct: number; total: number };
  listening: { correct: number; total: number };
  bySkill: SkillStat[];
}

// 답안을 정답과 비교해 점수와 영역별·유형별 결과를 계산한다
export function grade(exam: Exam, key: AnswerKey, responses: Responses): GradeResult {
  const reading = { correct: 0, total: 0 };
  const listening = { correct: 0, total: 0 };
  const skills = new Map<string, SkillStat>();
  let correct = 0;
  for (const item of exam.items) {
    const info = key[String(item.no)];
    if (!info) continue;
    const ok = responses[item.no] === info.answer;
    const sec = item.section === 'reading' ? reading : listening;
    sec.total += 1;
    if (ok) {
      sec.correct += 1;
      correct += 1;
    }
    const s = skills.get(info.skill) ?? { skill: info.skill, correct: 0, total: 0 };
    s.total += 1;
    if (ok) s.correct += 1;
    skills.set(info.skill, s);
  }
  return {
    score: Math.round(correct * exam.format.pointsPerItem * 10) / 10,
    correct,
    total: exam.items.length,
    reading,
    listening,
    bySkill: [...skills.values()],
  };
}
