import { Fragment } from 'react';

// 지문 표기를 화면에 그린다: {blank} = 빈칸, [u]…[/u] = 밑줄, 줄바꿈(\n) 유지
export function RichText({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <>
      {lines.map((line, li) => (
        <Fragment key={li}>
          {li > 0 && <br />}
          {renderLine(line)}
        </Fragment>
      ))}
    </>
  );
}

// 한 줄 안의 빈칸·밑줄 표시를 찾아 알맞은 요소로 바꾼다
function renderLine(line: string) {
  const parts = line.split(/(\{blank\}|\[u\].*?\[\/u\])/g).filter(Boolean);
  return parts.map((p, i) => {
    if (p === '{blank}') return <span key={i} className="blank" aria-label="빈칸" />;
    const u = p.match(/^\[u\](.*)\[\/u\]$/);
    if (u) return <u key={i}>{u[1]}</u>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}
