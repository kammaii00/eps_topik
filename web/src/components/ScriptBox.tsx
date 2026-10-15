import type { Item } from '../types/exam';

// 듣기 대본을 보여 준다 (해설 화면, 또는 한국어 음성이 없는 기기의 검수용)
export function ScriptBox({ item, title }: { item: Item; title: string }) {
  if (!item.audio) return null;
  return (
    <div className="script-box">
      <div className="script-title">{title}</div>
      {item.audio.script.map((l, i) => (
        <p key={i}>
          <b>{l.speaker}:</b> {l.text}
        </p>
      ))}
      {item.audio.speakOptions && (
        <p className="muted">
          <b>{item.audio.optionsSpeaker ?? '여'}:</b> ①~④ 선택지를 읽음
        </p>
      )}
    </div>
  );
}
