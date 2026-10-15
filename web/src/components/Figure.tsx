import { imageUrl } from '../data/loadExam';

// 문제 그림이나 선택지 그림을 보여 준다 (그림 이름이 정답 힌트가 되지 않도록 alt 는 비워 둔다)
export function Figure({ name, className = '' }: { name: string; className?: string }) {
  return <img className={`figure ${className}`} src={imageUrl(name)} alt="" draggable={false} />;
}
