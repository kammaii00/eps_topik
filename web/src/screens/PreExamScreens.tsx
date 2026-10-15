import { useEffect, useState, type ReactNode } from 'react';
import { useLang } from '../lib/i18n';
import { speak, type VoicePair } from '../audio/tts';

// 시험 시작 전 단계 화면들 (공식 CBT 순서: 정보 확인 → 유의사항 → 소리 확인 → 대기)

interface StepProps {
  title: string;
  guide: string;
  children: ReactNode;
  action?: ReactNode;
}

// 단계 화면의 공통 틀: 파란 제목 띠 + 어두운 안내 줄 + 내용 + 버튼
function Step({ title, guide, children, action }: StepProps) {
  return (
    <section className="panel step">
      <div className="step-title">{title}</div>
      <div className="step-guide">
        <span aria-hidden="true">🔈</span> {guide}
      </div>
      <div className="step-body">{children}</div>
      {action && <div className="step-action">{action}</div>}
    </section>
  );
}

// 1단계: 응시자 정보 확인 (이름은 선택 입력)
export function InfoScreen(props: { seat: string; name: string; onName: (v: string) => void; onNext: () => void }) {
  const { t } = useLang();
  return (
    <Step title={t('infoTitle')} guide={t('infoGuide')}
      action={<button type="button" className="btn primary big" onClick={props.onNext}>{t('confirm')}</button>}>
      <div className="info-card">
        <div className="seat-big">
          <small>Seat Number</small>
          <b>{props.seat}</b>
        </div>
        <div className="info-fields">
          <label className="field">
            <span className="pill">{t('name')}</span>
            <input value={props.name} onChange={(e) => props.onName(e.target.value)} placeholder="HONG GIL DONG" maxLength={30} />
          </label>
          <div className="field"><span className="pill">{t('seat')}</span> {props.seat}</div>
        </div>
      </div>
    </Step>
  );
}

// 2단계: 유의 사항
export function NoticeScreen({ onNext }: { onNext: () => void }) {
  const { t } = useLang();
  const notes = [
    '시험은 쉬는 시간 없이 50분 동안 진행됩니다. 읽기 1~20번(25분) 다음에 듣기 21~40번(25분)을 봅니다.',
    '듣기 문제는 모두 두 번씩 들려 드립니다. 듣기는 자동으로 다음 문제로 넘어갑니다.',
    '읽기를 마치고 듣기로 넘어가면 읽기로 다시 돌아갈 수 없습니다.',
    '답을 고르면 오른쪽(휴대폰은 [답안표]) 답안표에 표시됩니다.',
    '시간이 끝나면 답안이 자동으로 제출됩니다.',
  ];
  return (
    <Step title={t('noticeTitle')} guide={t('infoGuide')}
      action={<button type="button" className="btn primary big" onClick={onNext}>{t('confirm')}</button>}>
      <ul className="notice-list">
        {notes.map((n) => <li key={n}>{n}</li>)}
      </ul>
    </Step>
  );
}

// 3단계: 소리 확인 (한국어 음성이 없으면 검수용 대본 보기를 켠다)
export function SoundScreen(props: { voices: VoicePair; volume: number; showScript: boolean; onScript: (on: boolean) => void; onNext: () => void }) {
  const { t } = useLang();
  const noVoice = props.voices.count === 0;
  useEffect(() => {
    if (noVoice) props.onScript(true);
  }, [noVoice]); // eslint-disable-line react-hooks/exhaustive-deps
  // 남녀 목소리로 예시 문장을 읽는다
  const test = async () => {
    await speak('안녕하세요. 지금부터 듣기 시험을 시작하겠습니다.', '여', props.voices, props.volume);
    await speak('네, 잘 들립니다.', '남', props.voices, props.volume);
  };
  return (
    <Step title={t('soundTitle')} guide={t('soundGuide')}
      action={<button type="button" className="btn primary big" onClick={props.onNext}>{t('ready')}</button>}>
      <div className="sound-check">
        <button type="button" className="btn big" onClick={test}>▶ {t('play')}</button>
        {noVoice && <p className="warn">{t('noVoice')}</p>}
        <label className="check-line">
          <input type="checkbox" checked={props.showScript} onChange={(e) => props.onScript(e.target.checked)} />
          {t('showScript')}
        </label>
      </div>
    </Step>
  );
}

// 4단계: 시작 대기 (5초 뒤 자동으로 시험 시작)
export function WaitingScreen({ onStart }: { onStart: () => void }) {
  const { t } = useLang();
  const [left, setLeft] = useState(5);
  useEffect(() => {
    if (left <= 0) {
      onStart();
      return undefined;
    }
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left, onStart]);
  return (
    <Step title="Identification check" guide={t('waiting')}>
      <div className="countdown">{left}</div>
    </Step>
  );
}

// 읽기와 듣기 사이 안내 화면: "듣기 (20문항)"
export function BreakScreen({ count, onStart }: { count: number; onStart: () => void }) {
  const { t, lang } = useLang();
  return (
    <section className="panel break">
      <h2>듣기 ({count}문항)</h2>
      <p>*모든 듣기 문제는 두 번씩 들려 드립니다.</p>
      {lang !== 'ko' && <p className="muted">{t('listeningIntro')}</p>}
      <button type="button" className="btn primary big" onClick={onStart}>▶ {t('startListening')}</button>
    </section>
  );
}
