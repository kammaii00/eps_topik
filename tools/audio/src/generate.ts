// 단어 오디오 일괄 생성: Storage 에 아직 없는 오디오만 Gemini TTS 로 만들어 올린다.
//   npm run generate                 # 없는 것만
//   npm run generate -- --force      # 전부 다시 (목소리·스타일을 바꾼 뒤)
//   npm run generate -- --units 1-10 # 일부 과만
//   npm run generate:dry             # 무엇을 만들지 개수만 확인
import { config } from './config.js';
import { RateLimiter, isDailyQuotaError, pMap, withRetry } from './concurrency.js';
import { listAudioMeta, uploadAudio } from './storage.js';
import { synthesizeM4a } from './tts.js';
import { loadClips } from './words.js';

// CLI 인자를 읽는다
function parseArgs() {
  const a = process.argv.slice(2);
  const units = a.includes('--units') ? a[a.indexOf('--units') + 1] : '';
  const [from, to] = units ? units.split('-').map(Number) : [1, 99];
  return { force: a.includes('--force'), dry: a.includes('--dry-run'), from, to: to ?? from };
}

async function main() {
  const args = parseArgs();
  const clips = loadClips().filter((c) => c.unit >= args.from && c.unit <= args.to);
  const existing = await listAudioMeta();
  const todo = args.force ? clips : clips.filter((c) => !existing.has(c.key));
  console.log(`🎙️ 오디오 ${clips.length}개 중 만들 것 ${todo.length}개 (이미 있음 ${clips.length - todo.length})`);
  console.log(`   TTS: ${config.useVertex ? `Vertex AI(${config.gcpProject})` : 'AI Studio 키'} · ${config.ttsModel} · ${config.ttsVoice}`);
  if (args.dry || !todo.length) return;

  const limiter = new RateLimiter(Math.ceil(60_000 / Math.max(1, config.ttsRpm)));
  let done = 0;
  let failed = 0;
  let stopped = false;
  const started = Date.now();

  await pMap(todo, config.ttsConcurrency, async (c) => {
    if (stopped) return;
    try {
      const buf = await withRetry(async () => {
        await limiter.acquire();
        return synthesizeM4a(c.say);
      }, 5, (w) => console.log(`   ⏳ 한도 대기 ${Math.ceil(w / 1000)}초`));
      if (buf.length < config.minAudioBytes) throw new Error(`오디오가 너무 작음(${buf.length}B)`);
      await uploadAudio(c.key, buf);
      done++;
      if (done % 25 === 0 || done === todo.length) {
        const min = ((Date.now() - started) / 60000).toFixed(1);
        console.log(`   ✅ ${done}/${todo.length} (${min}분)`);
      }
    } catch (e: any) {
      failed++;
      console.error(`   ⚠️ ${c.say}: ${String(e?.message ?? e).slice(0, 160)}`);
      if (isDailyQuotaError(e)) {
        stopped = true;
        console.error('   ⛔ 일일 한도 소진 — 멈춥니다. 다시 실행하면 남은 것만 만듭니다.');
      }
    }
  });
  console.log(`\n완료: 생성 ${done}개, 실패 ${failed}개. 들어 보려면 npm run review`);
}

main().catch((e) => {
  console.error('\n❌ 오디오 생성 실패:', e?.message ?? e);
  process.exit(1);
});
