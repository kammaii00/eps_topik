import type { Exam, Responses } from '../types/exam';
import { circled } from '../lib/format';

interface Props {
  exam: Exam;
  responses: Responses;
  currentNo?: number;
  onJump?: (no: number) => void; // 읽기 중에만 번호를 눌러 이동할 수 있다
}

// 공식 CBT 화면처럼 읽기·듣기 두 줄의 답안표를 그린다
export function AnswerGrid({ exam, responses, currentNo, onJump }: Props) {
  const r = exam.format.reading;
  const l = exam.format.listening;
  const rows = Math.max(r.to - r.from + 1, l.to - l.from + 1);
  // 번호 칸 하나를 그린다
  const cell = (no: number, canJump: boolean) => (
    <button
      type="button"
      className={`ag-cell ${no === currentNo ? 'current' : ''}`}
      disabled={!canJump}
      onClick={() => onJump?.(no)}
    >
      <span className="ag-no">{no}</span>
      <span className="ag-mark">{responses[no] ? circled(responses[no]) : ''}</span>
    </button>
  );
  return (
    <div className="answer-grid">
      {Array.from({ length: rows }, (_, i) => (
        <div className="ag-row" key={i}>
          {cell(r.from + i, Boolean(onJump))}
          {cell(l.from + i, false)}
        </div>
      ))}
    </div>
  );
}
