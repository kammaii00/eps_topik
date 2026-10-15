import type { Exam, Item } from '../types/exam';
import { RichText } from './RichText';
import { Figure } from './Figure';
import { OptionList } from './OptionList';

interface Props {
  exam: Exam;
  item: Item;
  selected?: number;
  onSelect?: (choice: number) => void;
  correct?: number;
}

// 문항이 속한 묶음 지시문(예: [1~4] 다음 그림을 보고…)을 찾는다
function groupHeader(exam: Exam, no: number): string | null {
  const g = exam.groups.find((gr) => no >= gr.range[0] && no <= gr.range[1]);
  if (!g) return null;
  const [a, b] = g.range;
  return `[${a === b ? a : `${a}~${b}`}] ${g.instruction}`;
}

// 문항 하나(지시문, 질문, 지문, 그림, 선택지)를 그린다
export function QuestionView({ exam, item, selected, onSelect, correct }: Props) {
  const header = groupHeader(exam, item.no);
  return (
    <article className="question">
      {header && <h2 className="group-head">{header}</h2>}
      <p className="q-title">
        <span className="q-no">{item.no}.</span> {item.question ?? ''}
      </p>
      {item.passage && (
        <div className={`passage ${item.passageStyle ?? ''}`}>
          <RichText text={item.passage} />
        </div>
      )}
      {item.image && <Figure name={item.image} className="q-img" />}
      <OptionList item={item} selected={selected} onSelect={onSelect} correct={correct} />
    </article>
  );
}
