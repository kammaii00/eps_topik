import type { AnswerKey, Exam, Responses } from '../types/exam';
import { useLang } from '../lib/i18n';
import { circled } from '../lib/format';
import { QuestionView } from '../components/QuestionView';
import { ScriptBox } from '../components/ScriptBox';

interface Props {
  exam: Exam;
  answerKey: AnswerKey;
  responses: Responses;
  onBack: () => void;
}

// 해설 화면: 모든 문항을 내 답·정답·해설·듣기 대본과 함께 보여 준다
export function ReviewScreen({ exam, answerKey, responses, onBack }: Props) {
  const { t, lang } = useLang();
  return (
    <section className="review">
      <div className="review-top">
        <button type="button" className="btn ghost" onClick={onBack}>‹ {t('back')}</button>
      </div>
      {exam.items.map((item) => {
        const info = answerKey[String(item.no)];
        const mine = responses[item.no];
        const ok = mine === info?.answer;
        const text = info ? (lang === 'ko' ? info.explain.ko : info.explain[lang] ?? info.explain.en) : '';
        return (
          <div key={item.no} className={`review-card ${ok ? 'ok' : 'ng'}`}>
            <div className="review-badge">
              {ok ? '○' : '✕'} {t('mine')}: {mine ? circled(mine) : '–'} · {t('correct')}: {info ? circled(info.answer) : '?'}
            </div>
            <QuestionView exam={exam} item={item} selected={mine} correct={info?.answer} />
            {item.audio && <ScriptBox item={item} title={t('script')} />}
            <div className="explain">
              <b>{t('explain')}</b> {text}
              {lang !== 'ko' && info && <div className="muted">{info.explain.ko}</div>}
            </div>
          </div>
        );
      })}
    </section>
  );
}
