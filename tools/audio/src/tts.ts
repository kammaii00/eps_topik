// Gemini TTS 로 단어 오디오를 만들어 .m4a(AAC)로 돌려준다. (Podo Speak 임포터의 tts.ts 와 같은 방식)
// 무손실 PCM 을 받아 AAC 로 한 번만 인코딩한다.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import ffmpegPath from 'ffmpeg-static';
import { config, ttsKeyPath } from './config.js';

// 번들된 ffmpeg 를 실행하고 종료 코드를 확인한다
function runFfmpeg(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!ffmpegPath) return reject(new Error('ffmpeg-static 바이너리를 찾지 못했습니다.'));
    const p = spawn(ffmpegPath as unknown as string, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => (err += d.toString()));
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg 실패(code ${code}): ${err.slice(-400)}`))));
  });
}

// 16-bit PCM 을 AAC(.m4a)로 한 번 인코딩해 버퍼로 돌려준다
async function pcmToM4a(pcm: Buffer, rate: number): Promise<Buffer> {
  const base = path.join(os.tmpdir(), `eps_tts_${randomUUID()}`);
  await fs.promises.writeFile(`${base}.pcm`, pcm);
  try {
    await runFfmpeg(['-y', '-f', 's16le', '-ar', String(rate), '-ac', '1', '-i', `${base}.pcm`, '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', `${base}.m4a`]);
    return await fs.promises.readFile(`${base}.m4a`);
  } finally {
    fs.promises.rm(`${base}.pcm`, { force: true }).catch(() => {});
    fs.promises.rm(`${base}.m4a`, { force: true }).catch(() => {});
  }
}

let client: any;
// Gemini 클라이언트: 기본은 Podo Speak 서비스 계정으로 Vertex AI, GEMINI_BACKEND=studio 면 API 키
async function genai(): Promise<any> {
  if (client) return client;
  const { GoogleGenAI } = await import('@google/genai');
  client = config.useVertex
    ? new GoogleGenAI({ vertexai: true, project: config.gcpProject, location: config.gcpLocation, googleAuthOptions: { keyFilename: ttsKeyPath() } })
    : new GoogleGenAI({ apiKey: config.geminiApiKey });
  return client;
}

const NO_AUDIO = 'Gemini TTS 응답에 오디오가 없습니다';

// 프롬프트 하나로 TTS 를 호출해 오디오 조각을 돌려준다 (없으면 throw)
async function audioPart(prompt: string, voice: string): Promise<any> {
  const ai = await genai();
  const res = await ai.models.generateContent({
    model: config.ttsModel,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } },
  });
  const part = res?.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData);
  if (!part?.inlineData?.data) {
    const reason = res?.candidates?.[0]?.finishReason ?? res?.promptFeedback?.blockReason;
    throw new Error(`${NO_AUDIO}(${reason ?? '이유 없음'})`);
  }
  return part;
}

// 단어 하나를 읽은 m4a 를 만든다. 짧은 단어는 오디오 없이 답할 때가 있어 지시문을 바꿔 한 번 더 시도한다
export async function synthesizeM4a(text: string, opts?: { voice?: string; style?: string }): Promise<Buffer> {
  const voice = opts?.voice || config.ttsVoice;
  const prompts = [`${opts?.style || config.ttsStyle}\n\n${text}`, `Say this Korean word clearly: ${text}`];
  let last: unknown;
  for (const prompt of prompts) {
    const part = await audioPart(prompt, voice).catch((e) => {
      if (!String(e?.message).startsWith(NO_AUDIO)) throw e;
      last = e;
      return null;
    });
    if (!part) continue;
    const rate = Number(/rate=(\d+)/.exec(part.inlineData.mimeType ?? '')?.[1] ?? 24000);
    return pcmToM4a(Buffer.from(part.inlineData.data, 'base64'), rate);
  }
  throw last;
}
