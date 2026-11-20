// 검수 화면 CSS (review-page.ts 가 <style> 로 넣는다)
export const reviewCss = `
* { box-sizing: border-box; }
body { margin: 0; font: 14px/1.45 -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Noto Sans Khmer', sans-serif; background: #f5f6fa; color: #1d2333; }
header { position: sticky; top: 0; z-index: 5; display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; padding: 12px 18px; background: #1d2333; color: #fff; }
header h1 { margin: 0; font-size: 16px; }
.count { font-size: 13px; opacity: .85; }
.count b { color: #7ee2a8; }
header label { font-size: 12px; display: flex; gap: 6px; align-items: center; opacity: .9; }
header select, header input[type=text] { font: inherit; padding: 4px 8px; border-radius: 6px; border: 0; }
header input[type=text] { width: 320px; }
.keys { font-size: 11px; opacity: .6; width: 100%; }
.wrap { display: grid; grid-template-columns: 220px 1fr; min-height: calc(100vh - 90px); }
nav { border-right: 1px solid #e2e5ee; background: #fff; overflow-y: auto; max-height: calc(100vh - 90px); position: sticky; top: 90px; }
nav a { display: flex; justify-content: space-between; gap: 6px; padding: 7px 12px; color: inherit; text-decoration: none; font-size: 13px; border-bottom: 1px solid #f0f1f5; }
nav a:hover, nav a.on { background: #eef2ff; }
nav a small { color: #8a90a2; white-space: nowrap; }
nav a.done small { color: #1f9d55; font-weight: 600; }
main { padding: 14px 20px 80px; }
.unit-head { display: flex; align-items: center; gap: 10px; margin: 18px 0 8px; }
.unit-head h2 { margin: 0; font-size: 16px; }
.unit-head small { color: #8a90a2; }
button { font: inherit; cursor: pointer; border: 1px solid #d5d9e5; background: #fff; border-radius: 7px; padding: 4px 10px; }
button:hover { background: #f0f2f8; }
button:disabled { opacity: .4; cursor: default; }
button.primary { background: #3b5bfd; border-color: #3b5bfd; color: #fff; }
.row { display: grid; grid-template-columns: 34px 40px 1.1fr 1.3fr 1fr auto; gap: 10px; align-items: center; background: #fff; border: 2px solid transparent; border-radius: 10px; padding: 8px 10px; margin-bottom: 6px; }
.row.cur { border-color: #3b5bfd; box-shadow: 0 2px 10px rgba(59,91,253,.15); }
.row.ok { background: #f0fbf4; }
.row.missing { background: #fff7ec; }
.row .emo { font-size: 24px; text-align: center; }
.row .ko { font-size: 17px; font-weight: 600; }
.row .say { font-size: 12px; color: #3b5bfd; }
.row .km { font-size: 14px; }
.row .en { font-size: 12px; color: #6b7286; }
.row .acts { display: flex; gap: 6px; align-items: center; }
.play { width: 30px; height: 30px; border-radius: 50%; padding: 0; }
.chk { width: 22px; height: 22px; cursor: pointer; }
.tag { font-size: 11px; color: #b06b00; }
.regen-n { font-size: 11px; color: #8a90a2; }
.busy { opacity: .5; pointer-events: none; }
#toast { position: fixed; left: 50%; bottom: 22px; transform: translateX(-50%); background: #1d2333; color: #fff; padding: 9px 16px; border-radius: 9px; font-size: 13px; opacity: 0; transition: opacity .2s; pointer-events: none; }
#toast.show { opacity: 1; }
#toast.err { background: #c62828; }
`;
