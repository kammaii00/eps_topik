import type { AnswerKey, Exam } from '../types/exam';

const BASE = import.meta.env.BASE_URL;

// 그림 이름으로 그림 파일 주소를 만든다
export function imageUrl(name: string): string {
  return `${BASE}content/img/${name}.svg`;
}

// JSON 파일을 받아 온다 (실패하면 오류를 던진다)
async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${path} (${res.status})`);
  return (await res.json()) as T;
}

// 시험 문제(정답 없음)를 받아 온다
export function loadExam(setId: string): Promise<Exam> {
  return getJson<Exam>(`content/exams/${setId}/exam.json`);
}

// 정답·해설을 받아 온다. 시제품에서는 제출한 뒤에만 부른다 (운영에서는 서버 채점)
export async function loadAnswers(setId: string): Promise<AnswerKey> {
  const data = await getJson<{ items: AnswerKey }>(`content/exams/${setId}/answers.json`);
  return data.items;
}

// 시험에 쓰이는 그림을 미리 받아 둔다 (시험 중 인터넷이 느려도 끊기지 않게)
export async function preloadImages(exam: Exam): Promise<void> {
  const names = new Set<string>();
  exam.items.forEach((it) => {
    if (it.image) names.add(it.image);
    it.options.forEach((o) => o.image && names.add(o.image));
  });
  await Promise.all(
    [...names].map(
      (n) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = img.onerror = () => resolve();
          img.src = imageUrl(n);
        }),
    ),
  );
}
