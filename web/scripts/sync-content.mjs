// ../content 의 모의고사 세트와 그림을 웹 public 폴더로 복사한다.
// 그림 파일 이름은 정답이 드러나지 않도록(예: boxes_on_shelf) 해시 이름으로 바꾼다.
// 주의: answers.json 복사는 시제품 전용이다. 운영 단계에서는 서버(Cloud Functions)에서만 채점한다.
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('../../content/', import.meta.url).pathname;
const OUT = new URL('../public/content/', import.meta.url).pathname;

// 세트 ID와 그림 ID로 추측하기 어려운 파일 이름을 만든다
function hashName(setId, imageId) {
  return createHash('sha1').update(`${setId}:${imageId}`).digest('hex').slice(0, 12);
}

// 문항의 그림 ID를 해시 이름으로 바꾸고, 그림 파일을 복사한다
function rewriteImages(setId, exam) {
  const copy = (id) => {
    if (!id) return id;
    const name = hashName(setId, id);
    copyFileSync(join(ROOT, 'images', `${id}.svg`), join(OUT, 'img', `${name}.svg`));
    return name;
  };
  for (const item of exam.items) {
    item.image = copy(item.image);
    item.options = item.options.map((o) => (o.image ? { ...o, image: copy(o.image) } : o));
  }
  return exam;
}

// 모든 세트를 복사하고 세트 목록(index.json)을 만든다
function main() {
  mkdirSync(join(OUT, 'img'), { recursive: true });
  const sets = [];
  for (const id of readdirSync(join(ROOT, 'exams'))) {
    const src = join(ROOT, 'exams', id);
    if (!existsSync(join(src, 'exam.json'))) continue;
    const exam = rewriteImages(id, JSON.parse(readFileSync(join(src, 'exam.json'), 'utf8')));
    mkdirSync(join(OUT, 'exams', id), { recursive: true });
    writeFileSync(join(OUT, 'exams', id, 'exam.json'), JSON.stringify(exam));
    copyFileSync(join(src, 'answers.json'), join(OUT, 'exams', id, 'answers.json'));
    sets.push({ id, title: exam.title, status: exam.status });
  }
  writeFileSync(join(OUT, 'exams', 'index.json'), JSON.stringify(sets));
  console.log(`세트 ${sets.length}개 복사 완료`);
}

main();
