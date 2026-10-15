import type { Item } from '../types/exam';
import { circled } from '../lib/format';
import { RichText } from './RichText';
import { Figure } from './Figure';

interface Props {
  item: Item;
  selected?: number;
  onSelect?: (choice: number) => void;
  correct?: number; // 해설 화면에서 정답 표시
}

// 네 개의 선택지를 그린다 (글자형, 그림형, 음성으로만 듣는 형)
export function OptionList({ item, selected, onSelect, correct }: Props) {
  const review = correct !== undefined;
  const layout = item.optionsDisplay === 'image' ? 'options grid' : 'options';
  return (
    <ol className={layout} role="radiogroup">
      {item.options.map((opt, i) => {
        const n = i + 1;
        const cls = [
          'option',
          selected === n ? 'selected' : '',
          review && n === correct ? 'is-correct' : '',
          review && selected === n && n !== correct ? 'is-wrong' : '',
        ].join(' ');
        return (
          <li key={n}>
            <button
              type="button"
              className={cls}
              role="radio"
              aria-checked={selected === n}
              disabled={!onSelect}
              onClick={() => onSelect?.(n)}
            >
              <span className="mark">{circled(n)}</span>
              {item.optionsDisplay === 'image' && opt.image && <Figure name={opt.image} className="opt-img" />}
              {item.optionsDisplay === 'text' && opt.text && (
                <span className="opt-text">
                  <RichText text={opt.text} />
                </span>
              )}
              {selected === n && <span className="check" aria-hidden="true">✔</span>}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
