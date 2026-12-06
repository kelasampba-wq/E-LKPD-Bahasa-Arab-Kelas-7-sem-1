import { GoogleGenAI, Type } from '@google/genai';

export type AbilityTier = 'LOW' | 'MIDDLE' | 'HIGH';

export interface HiwarTurnInput {
  speaker: 1 | 2;
  nameAr?: string;
  textAr: string;
}

// Module-scope Gemini clients (never instantiate per-request)
let cachedMainAi: GoogleGenAI | null = null;
let cachedTtsAi: GoogleGenAI | null = null;

function getApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi pada server.');
  }
  return apiKey;
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = getApiKey();
  if (!cachedMainAi) {
    cachedMainAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedMainAi;
}

export function getTtsClient(): GoogleGenAI {
  const apiKey = getApiKey();
  if (!cachedTtsAi) {
    // speechMetadata & speechConfig require v1beta on @google/genai >= 3.0.0
    cachedTtsAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsAi;
}

// Server-side in-memory LRU audio cache (reduces latency & API calls for repeated phrases)
const MAX_AUDIO_CACHE = 250;
const serverAudioCache = new Map<string, { audioBase64: string; mimeType: string }>();

function getCachedAudio(key: string): { audioBase64: string; mimeType: string } | undefined {
  const hit = serverAudioCache.get(key);
  if (hit) {
    // Refresh LRU order
    serverAudioCache.delete(key);
    serverAudioCache.set(key, hit);
  }
  return hit;
}

function setCachedAudio(key: string, val: { audioBase64: string; mimeType: string }): void {
  if (serverAudioCache.has(key)) {
    serverAudioCache.delete(key);
  } else if (serverAudioCache.size >= MAX_AUDIO_CACHE) {
    const oldestKey = serverAudioCache.keys().next().value;
    if (oldestKey) serverAudioCache.delete(oldestKey);
  }
  serverAudioCache.set(key, val);
}

export type AudioPaceMode = 'slow' | 'normal';

interface WavFormatInfo {
  audioFormat: number;
  channels: number;
  sampleRate: number;
  byteRate: number;
  blockAlign: number;
  bitsPerSample: number;
  header: Buffer;
  pcm: Buffer;
}

function extractWavPcmData(wav: Buffer): WavFormatInfo | null {
  if (wav.length < 44) return null;
  if (wav.toString('ascii', 0, 4) !== 'RIFF' || wav.toString('ascii', 8, 12) !== 'WAVE') {
    return null;
  }

  const audioFormat = wav.readUInt16LE(20);
  const channels = wav.readUInt16LE(22) || 1;
  const sampleRate = wav.readUInt32LE(24) || 24000;
  const byteRate = wav.readUInt32LE(28) || sampleRate * channels * 2;
  const blockAlign = wav.readUInt16LE(32) || channels * 2;
  const bitsPerSample = wav.readUInt16LE(34) || 16;

  let offset = 12;
  while (offset + 8 <= wav.length) {
    const chunkId = wav.toString('ascii', offset, offset + 4);
    const chunkSize = wav.readUInt32LE(offset + 4);
    if (chunkId === 'data') {
      const pcmStart = offset + 8;
      const pcmEnd = Math.min(wav.length, pcmStart + chunkSize);
      return {
        audioFormat,
        channels,
        sampleRate,
        byteRate,
        blockAlign,
        bitsPerSample,
        header: wav.subarray(0, pcmStart),
        pcm: wav.subarray(pcmStart, pcmEnd),
      };
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }
  return {
    audioFormat,
    channels,
    sampleRate,
    byteRate,
    blockAlign,
    bitsPerSample,
    header: wav.subarray(0, 44),
    pcm: wav.subarray(44),
  };
}

function createSilencePcm(fmt: WavFormatInfo, durationMs: number): Buffer {
  if (durationMs <= 0) return Buffer.alloc(0);
  const frameBytes = Math.max(1, fmt.blockAlign);
  const totalFrames = Math.round((fmt.sampleRate * durationMs) / 1000);
  return Buffer.alloc(totalFrames * frameBytes);
}

function mergeWavSegmentsWithPauses(
  segments: Array<{ buffer: Buffer; pauseAfterMs: number }>
): Buffer {
  if (segments.length === 0) return Buffer.alloc(0);
  if (segments.length === 1) return segments[0].buffer;

  const parsed = segments
    .map((seg) => ({
      info: extractWavPcmData(seg.buffer),
      pauseAfterMs: seg.pauseAfterMs,
    }))
    .filter((item): item is { info: WavFormatInfo; pauseAfterMs: number } => Boolean(item.info));

  if (parsed.length === 0) return segments[0].buffer;

  const baseFmt = parsed[0].info;
  const firstHeader = Buffer.from(baseFmt.header);
  const parts: Buffer[] = [];

  for (let i = 0; i < parsed.length; i += 1) {
    const item = parsed[i];
    parts.push(item.info.pcm);
    if (i < parsed.length - 1 && item.pauseAfterMs > 0) {
      parts.push(createSilencePcm(baseFmt, item.pauseAfterMs));
    }
  }

  const totalPcmLen = parts.reduce((acc, b) => acc + b.length, 0);
  const headerLen = firstHeader.length;
  const out = Buffer.alloc(headerLen + totalPcmLen);

  firstHeader.copy(out, 0);
  let writePos = headerLen;
  for (const part of parts) {
    part.copy(out, writePos);
    writePos += part.length;
  }

  out.writeUInt32LE(out.length - 8, 4);
  if (headerLen >= 44) {
    out.writeUInt32LE(totalPcmLen, headerLen - 4);
  }
  return out;
}

/**
 * Clean Arabic text for spoken synthesis without ever altering words, harakat, or meaning.
 * Converts slashes (masculine/feminine vocab pairs), ellipses, and dashes into natural Arabic pauses.
 */
export function sanitizeArabicForSpeech(rawText: string): string {
  return rawText
    .replace(/\([A-Za-z][^)]*\)/g, ' ') // never speak parenthetical Latin translations
    .replace(/\[[^\]]*\]/g, ' ') // never speak bracketed technical tags
    .replace(/\s*\/\s*/g, '، ') // masculine/feminine or word-pair slashes become natural pause
    .replace(/\.{2,}|…/g, '، ') // ellipses become pause
    .replace(/[—–]/g, '، ')
    .replace(/\u0640/g, '') // strip decorative tatweel so prefixes like بِـ pronounce cleanly
    .replace(/[*#_~`]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

interface SpeechChunk {
  text: string;
  pauseAfterMs: number;
}

function resolvePaceMode(tier: AbilityTier, pace?: AudioPaceMode, rate?: number): AudioPaceMode {
  if (pace === 'slow' || pace === 'normal') return pace;
  if (typeof rate === 'number') return rate <= 0.79 ? 'slow' : 'normal';
  return tier === 'LOW' ? 'slow' : 'normal';
}

/**
 * Break multi-sentence texts, questions, and slash-separated vocab lists into meaningful chunks
 * with calibrated silence pauses (extra pause after question marks '؟' so beginners can absorb questions).
 */
function splitArabicIntoSpeechChunks(
  cleanedText: string,
  paceMode: AudioPaceMode
): SpeechChunk[] {
  const isSlow = paceMode === 'slow';
  const pauseQuestion = isSlow ? 950 : 720;
  const pauseSentence = isSlow ? 620 : 460;
  const pauseClause = isSlow ? 420 : 300;

  // Split by sentence-ending punctuation while keeping delimiter
  const rawSentences = cleanedText
    .split(/(?<=[.؟!؛])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: SpeechChunk[] = [];

  for (const sentence of rawSentences) {
    const endsWithQuestion = sentence.endsWith('؟') || sentence.endsWith('?');
    const defaultPause = endsWithQuestion ? pauseQuestion : pauseSentence;

    // Split comma-separated vocab variants (e.g., "نَظِيفٌ، نَظِيفَةٌ") OR very long sentences (>115 chars)
    const commaParts = sentence
      .split(/(?<=،)\s+/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (commaParts.length > 1 && (sentence.length > 95 || commaParts.every((p) => p.length <= 28))) {
      for (let i = 0; i < commaParts.length; i += 1) {
        const isLast = i === commaParts.length - 1;
        chunks.push({
          text: commaParts[i],
          pauseAfterMs: isLast ? defaultPause : pauseClause,
        });
      }
    } else {
      chunks.push({
        text: sentence,
        pauseAfterMs: defaultPause,
      });
    }
  }

  // Cap total chunk count at 7 to keep API latency snappy while still protecting long Qira'ah passages
  if (chunks.length > 7) {
    const merged: SpeechChunk[] = [];
    const groupSize = Math.ceil(chunks.length / 6);
    for (let i = 0; i < chunks.length; i += groupSize) {
      const slice = chunks.slice(i, i + groupSize);
      merged.push({
        text: slice.map((c) => c.text).join(' '),
        pauseAfterMs: slice[slice.length - 1].pauseAfterMs,
      });
    }
    return merged;
  }

  return chunks.length > 0 ? chunks : [{ text: cleanedText, pauseAfterMs: pauseSentence }];
}

function buildArabicFushaStyle(
  tier: AbilityTier,
  paceMode: AudioPaceMode,
  rate?: number,
  speakerRole?: 'female_teacher' | 'male_teacher'
): string {
  const effectiveSlow = paceMode === 'slow' || (typeof rate === 'number' && rate <= 0.79);
  const roleDesc =
    speakerRole === 'male_teacher'
      ? 'Warm, gentle, calm male Modern Standard Arabic (Al-Fusha) teacher voice, clear and not overly heavy'
      : 'Warm, gentle, calm female Modern Standard Arabic (Al-Fusha) teacher voice, soft and reassuring';

  const paceInstruction = effectiveSlow
    ? 'Speak very slowly and deliberately at about 0.75x normal speed so 7th-grade Indonesian beginners can follow and repeat every word easily. Leave brief natural pauses between words and phrases, and a clear longer pause after questions.'
    : tier === 'HIGH'
      ? 'Speak at a measured, calm educational pace of about 0.85x normal speed—never rushed, with clear phrasing and a longer pause after questions.'
      : 'Speak at a gentle, unhurried beginner teaching pace of about 0.80x–0.83x normal speed, with clear word separation and natural pauses after sentences and questions.';

  return (
    `${roleDesc}. ` +
    'Strict neutral Classical/Modern Standard Arabic (العربية الفصحى) ONLY—strictly avoid Egyptian, Levantine, or Gulf dialect pronunciation (always pronounce ج as standard Fusha [dʒ], ق as deep uvular [q], ث as [θ], ذ as [ð], ظ as emphatic [ðˤ]). ' +
    'Articulate every Arabic makhraj distinctly: distinguish ع from أ/ء, ح from ه, خ from غ, ث from س, ذ from ز, ص from س, ض from د, ط from ت, ظ from ز, and ق from ك. ' +
    'Follow the written harakat strictly: pronounce every fathah, kasrah, dammah, sukun, syaddah/tasydid gemination, tanwin, and exact mad length (2 counts vs short vowel) accurately according to Arabic grammar. ' +
    `${paceInstruction} ` +
    'Natural human teaching intonation—neither robotic nor overly dramatic. Read ONLY the Arabic text provided; never read punctuation symbols aloud, never translate, and never add extra words.'
  );
}

async function callSingleSpeakerTtsWithRetry(
  textAr: string,
  style: string,
  voiceName: 'Kore' | 'Puck' = 'Kore'
): Promise<{ audioBase64: string; mimeType: string } | null> {
  const ttsAi = getTtsClient();
  // Prioritize flagship Voice Design model (gemini-3.8-flash-tts) for superior Arabic makhraj & harakat accuracy
  const models: Array<'gemini-3.8-flash-tts' | 'gemini-3.8-flash-lite-tts'> = [
    'gemini-3.8-flash-tts',
    'gemini-3.8-flash-lite-tts',
  ];

  for (let attempt = 0; attempt < models.length; attempt += 1) {
    try {
      const response = await ttsAi.models.generateContent({
        model: models[attempt],
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: textAr,
                speechMetadata: { style },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const part = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      const base64Audio = part?.data;
      if (base64Audio && base64Audio.length > 100) {
        return {
          audioBase64: base64Audio,
          mimeType: part?.mimeType || 'audio/wav',
        };
      }
    } catch {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 220));
      }
    }
  }
  return null;
}

export async function generateArabicTtsBase64(
  textAr: string,
  tier: AbilityTier = 'LOW',
  rate?: number,
  pace?: AudioPaceMode
): Promise<{ audioBase64: string; mimeType: string } | null> {
  const sanitized = sanitizeArabicForSpeech(textAr);
  if (!sanitized) return null;

  const paceMode = resolvePaceMode(tier, pace, rate);
  const rateBucket = typeof rate === 'number' ? rate.toFixed(2) : paceMode;
  const cacheKey = `v2:single:${tier}:${paceMode}:${rateBucket}:${sanitized}`;
  const cached = getCachedAudio(cacheKey);
  if (cached) return cached;

  const style = buildArabicFushaStyle(tier, paceMode, rate, 'female_teacher');
  const chunks = splitArabicIntoSpeechChunks(sanitized, paceMode);

  if (chunks.length <= 1) {
    const res = await callSingleSpeakerTtsWithRetry(chunks[0].text, style, 'Kore');
    if (res) {
      setCachedAudio(cacheKey, res);
    }
    return res;
  }

  const synthesizedSegments: Array<{ buffer: Buffer; pauseAfterMs: number }> = [];
  for (const chunk of chunks) {
    const single = await callSingleSpeakerTtsWithRetry(chunk.text, style, 'Kore');
    if (!single) {
      // Fallback: try full text in one request if chunking failed mid-way
      const fullRes = await callSingleSpeakerTtsWithRetry(sanitized, style, 'Kore');
      if (fullRes) setCachedAudio(cacheKey, fullRes);
      return fullRes;
    }
    synthesizedSegments.push({
      buffer: Buffer.from(single.audioBase64, 'base64'),
      pauseAfterMs: chunk.pauseAfterMs,
    });
  }

  const merged = mergeWavSegmentsWithPauses(synthesizedSegments);
  if (merged.length < 44) return null;
  const result = { audioBase64: merged.toString('base64'), mimeType: 'audio/wav' };
  setCachedAudio(cacheKey, result);
  return result;
}

export async function generateArabicHiwarTtsBase64(
  turns: HiwarTurnInput[],
  tier: AbilityTier = 'HIGH',
  rate?: number,
  pace?: AudioPaceMode
): Promise<{ audioBase64: string; mimeType: string } | null> {
  if (!Array.isArray(turns) || turns.length === 0) return null;

  const paceMode = resolvePaceMode(tier, pace, rate);
  const cacheKey = `v2:hiwar:${tier}:${paceMode}:${typeof rate === 'number' ? rate.toFixed(2) : 'std'}:${JSON.stringify(turns)}`;
  const cached = getCachedAudio(cacheKey);
  if (cached) return cached;

  const isSlow = paceMode === 'slow';
  const styleMale = buildArabicFushaStyle(tier, paceMode, rate, 'male_teacher');
  const styleFemale = buildArabicFushaStyle(tier, paceMode, rate, 'female_teacher');

  // Synthesize each Hiwar turn separately with distinct voices & guaranteed inter-turn pauses
  // so speakers never rush across turns and beginners have clear time after questions.
  const turnSegments: Array<{ buffer: Buffer; pauseAfterMs: number }> = [];
  for (const t of turns) {
    const cleanTurn = sanitizeArabicForSpeech(t.textAr);
    if (!cleanTurn) continue;
    const isSpeaker1 = t.speaker === 1;
    const voice: 'Puck' | 'Kore' = isSpeaker1 ? 'Puck' : 'Kore';
    const turnStyle = isSpeaker1 ? styleMale : styleFemale;
    const single = await callSingleSpeakerTtsWithRetry(cleanTurn, turnStyle, voice);
    if (!single) {
      return null;
    }
    const endsWithQuestion = cleanTurn.endsWith('؟') || cleanTurn.endsWith('?');
    const pauseAfterMs = endsWithQuestion
      ? isSlow
        ? 1000
        : 820
      : isSlow
        ? 720
        : 560;
    turnSegments.push({
      buffer: Buffer.from(single.audioBase64, 'base64'),
      pauseAfterMs,
    });
  }

  const merged = mergeWavSegmentsWithPauses(turnSegments);
  if (merged.length < 44) return null;
  const result = { audioBase64: merged.toString('base64'), mimeType: 'audio/wav' };
  setCachedAudio(cacheKey, result);
  return result;
}

function normalizeMimeType(mime?: string): string {
  if (!mime) return 'audio/webm';
  const base = mime.split(';')[0].trim().toLowerCase();
  if (
    base === 'audio/webm' ||
    base === 'audio/mp4' ||
    base === 'audio/mpeg' ||
    base === 'audio/mp3' ||
    base === 'audio/wav' ||
    base === 'audio/ogg'
  ) {
    return base;
  }
  return 'audio/webm';
}

function getDarsFocusGuide(darsNumber: number, darsTopic: string): string {
  if (darsNumber === 1) {
    return 'Fokus Dars 1 (التَّعَارُفُ / Perkenalan): menyapa, menyebut nama, asal daerah/rumah, kelas/madrasah, hobi/keluarga.';
  }
  if (darsNumber === 2) {
    return 'Fokus Dars 2 (الْمَرَافِقُ الْمَدْرَسِيَّةُ / Fasilitas Sekolah): ruang kelas, perpustakaan, mushalla, kantin, laboratorium, lapangan, letak (أَمَامَ/وَرَاءَ/بِجَانِبِ), dan aktivitas siswa di fasilitas tersebut.';
  }
  if (darsNumber === 3) {
    return 'Fokus Dars 3 (الأَدَوَاتُ الْمَدْرَسِيَّةُ / Peralatan Sekolah): tas, buku, pulpen, pensil, penggaris, penghapus, buku tulis, warna/kondisi alat belajar, dan kegunaannya.';
  }
  return `Fokus materi Dars ${darsNumber}: ${darsTopic}.`;
}

function buildTierDialogueRules(
  tier: AbilityTier,
  darsNumber: number,
  darsTopic: string,
  maxTurns: number,
  mode: 'latihan' | 'evaluasi'
): string {
  const darsFocus = getDarsFocusGuide(darsNumber, darsTopic);
  const modeNote =
    mode === 'evaluasi'
      ? 'Konteks mode EVALUASI AKHIR: ajukan pertanyaan yang menguji penguasaan materi Dars dengan variasi sudut pandang segar (jangan kaku atau menyalin persis kalimat latihan sebelumnya).'
      : 'Konteks mode LATIHAN INTERAKTIF: bimbing siswa dengan hangat agar berani berbicara Bahasa Arab Fusha secara alami.';

  if (tier === 'LOW') {
    return `Tingkat kemampuan siswa: LOW (مستوى منخفض) — pemula kelas 7 MTs.
${darsFocus}
${modeNote}
Aturan ketat untuk LOW:
- Gunakan bahasa Arab Fusha yang SANGAT sederhana, kalimat pendek (3–7 kata), berharakat lengkap (tasykil penuh).
- Selalu mulai dari salam/sapaan singkat lalu 1 pertanyaan sangat sederhana yang berkaitan dengan tema Dars ${darsNumber} (misal nama, kelas, tempat tinggal, benda sekolah di tas, atau ruangan sekolah sederhana).
- Pada putaran berikutnya (putaran 2 s.d. ${maxTurns}), WAJIB menanggapi jawaban siswa secara hangat lalu mengajukan 1 pertanyaan lanjutan yang sangat mudah dipahami.
- JANGAN langsung memberikan jawaban penuh untuk siswa!
- Sediakan 3–4 kosakata bantuan berharakat pada helperVocabAr dan 2 contoh ungkapan pendek (2–4 kata, berharakat lengkap) pada samplePhrasesAr.`;
  }
  if (tier === 'MIDDLE') {
    return `Tingkat kemampuan siswa: MIDDLE (مستوى متوسط) — menengah kelas 7 MTs.
${darsFocus}
${modeNote}
Aturan ketat untuk MIDDLE:
- Gunakan bahasa Arab Fusha berharakat lengkap yang variatif, mendorong siswa menjawab 1–2 kalimat utuh (bukan hanya 1 kata).
- Putaran 1: Sapa siswa hangat dan ajukan 1 pertanyaan kontekstual sesuai Dars ${darsNumber}.
- Putaran 2 s.d. ${maxTurns}: WAJIB merujuk dan menanggapi isi jawaban siswa pada putaran sebelumnya, lalu ajukan pertanyaan lanjutan yang bervariasi (misalnya kegiatan, letak fasilitas, warna/ciri benda, atau alasan sederhana وَمَاذَا / لِمَاذَا).
- Sediakan 2–3 kosakata bantuan berharakat pada helperVocabAr dan kosongkan samplePhrasesAr ([]).`;
  }
  return `Tingkat kemampuan siswa: HIGH (مستوى مرتفع) — mahir kelas 7 MTs.
${darsFocus}
${modeNote}
Aturan ketat untuk HIGH:
- Gunakan bahasa Arab Fusha berharakat yang elegan, terbuka, dan menantang (menanyakan rutinitas harian, pengalaman, deskripsi detail, atau pendapat sederhana siswa terkait tema Dars ${darsNumber}).
- Dorong siswa menjawab secara spontan sebanyak 2–3 kalimat.
- DILARANG mengajukan pertanyaan terlalu dangkal seperti hanya menanyakan nama saja!
- Putaran 2 s.d. ${maxTurns}: WAJIB merujuk langsung pada ucapan siswa sebelumnya dan menggali cerita, alasan, atau pendapat lebih lanjut.
- Kosongkan helperVocabAr ([]) dan samplePhrasesAr ([]) karena tingkat HIGH berbicara mandiri tanpa panduan.`;
}

export class KalamServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'KalamServiceError';
    this.statusCode = statusCode;
  }
}

export async function handleKalamTurn(body: Record<string, unknown>) {
  const ai = getGeminiClient();
  const tier = ((body.tier as AbilityTier) || 'LOW');
  const darsNumber = Number(body.darsNumber) || 1;
  const darsTopic = String(body.darsTopic || 'At-Taaruf');
  const studentName = String(body.studentName || 'Siswa');
  const turnNumber = Number(body.turnNumber) || 1;
  const maxTurns = Math.min(5, Math.max(4, Number(body.maxTurns) || 4));
  const mode: 'latihan' | 'evaluasi' = body.mode === 'evaluasi' ? 'evaluasi' : 'latihan';
  const action = (body.action as 'start' | 'reply') || 'start';
  const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64 : undefined;
  const audioMimeType = typeof body.audioMimeType === 'string' ? body.audioMimeType : undefined;
  const pace: AudioPaceMode =
    body.pace === 'slow' ? 'slow' : body.pace === 'normal' ? 'normal' : tier === 'LOW' ? 'slow' : 'normal';
  const beginnerRate =
    pace === 'slow' ? 0.75 : tier === 'LOW' ? 0.8 : tier === 'MIDDLE' ? 0.83 : 0.85;
  const browserTranscript = typeof body.browserTranscript === 'string' ? body.browserTranscript.trim() : '';
  const history = Array.isArray(body.history)
    ? (body.history as Array<{ turnNumber: number; aiPromptAr: string; studentTranscriptAr: string }>)
    : [];

  const tierRules = buildTierDialogueRules(tier, darsNumber, darsTopic, maxTurns, mode);

  if (action === 'start') {
    const startPrompt = `Kamu adalah guru sekaligus teman berbicara bahasa Arab Fusha yang ramah untuk siswa kelas 7 MTs bernama "${studentName}".
${tierRules}

Tugasmu sekarang: MEMULAI PERCAKAPAN PUTARAN 1 dari ${maxTurns} putaran.
Hasilkan ucapan pembuka + 1 pertanyaan putaran 1 dalam bahasa Arab Fusha berharakat lengkap, terjemahan singkat bahasa Indonesia, helperVocabAr, dan samplePhrasesAr (sesuai aturan tier).`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: startPrompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            aiReplyAr: {
              type: Type.STRING,
              description: 'Ucapan pembuka dan pertanyaan putaran 1 berbahasa Arab Fusha berharakat lengkap.',
            },
            aiReplyId: {
              type: Type.STRING,
              description: 'Terjemahan singkat bahasa Indonesia dari pertanyaan putaran 1.',
            },
            helperVocabAr: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Kosakata bantu berharakat untuk LOW/MIDDLE, atau [] untuk HIGH.',
            },
            samplePhrasesAr: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2 ungkapan bantu singkat untuk LOW, atau [] untuk MIDDLE/HIGH.',
            },
          },
          required: ['aiReplyAr', 'aiReplyId', 'helperVocabAr', 'samplePhrasesAr'],
        },
      },
    });

    const parsed = JSON.parse((response.text || '{}').trim()) as {
      aiReplyAr: string;
      aiReplyId: string;
      helperVocabAr: string[];
      samplePhrasesAr: string[];
    };

    if (!parsed.aiReplyAr?.trim()) {
      throw new KalamServiceError('AI tidak menghasilkan kalimat pembuka. Silakan coba lagi.', 502);
    }

    const tts = await generateArabicTtsBase64(parsed.aiReplyAr, tier, beginnerRate, pace);

    return {
      turnNumber: 1,
      aiReplyAr: parsed.aiReplyAr,
      aiReplyId: parsed.aiReplyId,
      helperVocabAr: tier === 'HIGH' ? [] : Array.isArray(parsed.helperVocabAr) ? parsed.helperVocabAr : [],
      samplePhrasesAr:
        tier === 'LOW' && Array.isArray(parsed.samplePhrasesAr) ? parsed.samplePhrasesAr : [],
      aiAudioBase64: tts?.audioBase64 || null,
      aiAudioMimeType: tts?.mimeType || null,
      conversationFinished: false,
    };
  }

  // action === 'reply' — require real voice recording payload
  const hasRealAudio = Boolean(audioBase64 && audioBase64.length > 60);
  if (!hasRealAudio && !browserTranscript) {
    throw new KalamServiceError(
      'Rekaman suara tidak diterima. Silakan tekan Rekam Suara dan ucapkan jawabanmu terlebih dahulu.',
      400
    );
  }

  const isFinalTurn = turnNumber >= maxTurns;
  const historyText =
    history.length > 0
      ? history
          .map(
            (h) =>
              `Putaran ${h.turnNumber}:\n- AI: ${h.aiPromptAr}\n- Siswa: ${h.studentTranscriptAr}`
          )
          .join('\n')
      : '(Belum ada putaran sebelumnya)';

  const replyInstruction = `Kamu adalah teman berbicara & pembimbing bahasa Arab Fusha yang ramah untuk siswa kelas 7 MTs bernama "${studentName}".
${tierRules}

Riwayat percakapan sejauh ini:
${historyText}

Siswa baru saja merekam jawaban suara untuk PUTARAN ${turnNumber} (dari total ${maxTurns} putaran).
${browserTranscript ? `Catatan transkrip sementara dari browser (JANGAN dipercaya mentah-mentah; verifikasi terhadap audio asli siswa): "${browserTranscript}"` : ''}

ATURAN KEJUJURAN AUDIO (WAJIB):
- Dengarkan audio siswa secara sungguh-sungguh.
- Jika audio hening, kosong, hanya suara bising/ketukan tanpa ucapan manusia yang bermakna, atau tidak dapat dikenali sama sekali, WAJIB isi "voiceRecognized": false, kosongkan "studentTranscriptAr", dan JANGAN mengarang ucapan siswa atau berpura-pura mengerti!
- Hanya isi "voiceRecognized": true apabila kamu benar-benar mendengar siswa berbicara menjawab pertanyaan.

Tugasmu (jika voiceRecognized === true):
1. Tulis transkrip ucapan siswa yang sebenarnya dalam huruf Arab berharakat pada "studentTranscriptAr" (jika siswa sempat menyelipkan kata Indonesia, tetap catat apa adanya dan arahkan dengan lembut ke bahasa Arab Fusha).
2. Berikan umpan balik / koreksi singkat & membangun dalam bahasa Indonesia (maksimal 2 kalimat, boleh menyertakan contoh pelafalan/susunan Arab yang benar) pada "aiCorrectionId".
3. ${
    isFinalTurn
      ? `Ini adalah PUTARAN KE-${maxTurns} (TERAKHIR). Berikan respons hangat dalam bahasa Arab Fusha yang menanggapi jawaban terakhir siswa DAN kalimat penutup apresiatif (misalnya: مُمْتَازٌ! شُكْرًا عَلَى هَذِهِ الْمُحَادَثَةِ الرَّائِعَةِ، إِلَى اللِّقَاءِ!). Jangan ajukan pertanyaan baru.`
      : `Berikan respons alami dalam bahasa Arab Fusha yang secara spesifik MENANGGAPI isi jawaban siswa pada putaran ${turnNumber}, lalu ajukan PERTANYAAN PUTARAN ${turnNumber + 1} sesuai tingkat ${tier} dan nyambung dengan jawaban siswa barusan.`
  }
4. Berikan terjemahan bahasa Indonesia dari ucapan AI tersebut pada "aiReplyId".
5. ${isFinalTurn || tier === 'HIGH' ? 'Kosongkan "helperVocabAr" ([]) dan "samplePhrasesAr" ([]).' : tier === 'LOW' ? `Berikan 3-4 kosakata bantu pada "helperVocabAr" dan 2 ungkapan pendek pada "samplePhrasesAr" untuk putaran ${turnNumber + 1}.` : `Berikan 2-3 kosakata bantu pada "helperVocabAr" dan kosongkan "samplePhrasesAr" ([]).`}`;

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
  if (hasRealAudio && audioBase64) {
    parts.push({
      inlineData: {
        mimeType: normalizeMimeType(audioMimeType),
        data: audioBase64,
      },
    });
  }
  parts.push({ text: replyInstruction });

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: { parts },
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          voiceRecognized: {
            type: Type.BOOLEAN,
            description:
              'True jika ucapan suara siswa benar-benar terdengar dan dapat dikenali; false jika rekaman hening/bising/tidak terdengar ucapan.',
          },
          studentTranscriptAr: {
            type: Type.STRING,
            description: 'Transkrip ucapan siswa yang benar-benar terdengar.',
          },
          aiCorrectionId: {
            type: Type.STRING,
            description: 'Koreksi ringan dan apresiasi singkat dalam bahasa Indonesia.',
          },
          aiReplyAr: {
            type: Type.STRING,
            description: 'Respons AI berbahasa Arab Fusha berharakat lengkap.',
          },
          aiReplyId: {
            type: Type.STRING,
            description: 'Terjemahan bahasa Indonesia dari aiReplyAr.',
          },
          helperVocabAr: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Kosakata bantu untuk pertanyaan berikutnya (kosong jika selesai atau HIGH).',
          },
          samplePhrasesAr: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Ungkapan bantu singkat untuk LOW (kosong jika selesai atau MIDDLE/HIGH).',
          },
        },
        required: [
          'voiceRecognized',
          'studentTranscriptAr',
          'aiCorrectionId',
          'aiReplyAr',
          'aiReplyId',
          'helperVocabAr',
          'samplePhrasesAr',
        ],
      },
    },
  });

  const parsed = JSON.parse((response.text || '{}').trim()) as {
    voiceRecognized: boolean;
    studentTranscriptAr: string;
    aiCorrectionId: string;
    aiReplyAr: string;
    aiReplyId: string;
    helperVocabAr: string[];
    samplePhrasesAr: string[];
  };

  if (!parsed.voiceRecognized || !parsed.studentTranscriptAr?.trim()) {
    throw new KalamServiceError(
      'Suara tidak terdengar jelas atau belum ada ucapan yang tertangkap pada rekaman. Silakan tekan Rekam Ulang dan berbicara lebih dekat ke mikrofon.',
      422
    );
  }

  if (!parsed.aiReplyAr?.trim()) {
    throw new KalamServiceError(
      'AI belum dapat menyusun balasan untuk rekamanmu. Silakan tekan Coba Lagi.',
      502
    );
  }

  const tts = await generateArabicTtsBase64(parsed.aiReplyAr, tier, beginnerRate, pace);

  return {
    turnNumber,
    nextTurnNumber: isFinalTurn ? maxTurns : turnNumber + 1,
    conversationFinished: isFinalTurn,
    studentTranscriptAr: parsed.studentTranscriptAr.trim(),
    aiCorrectionId: parsed.aiCorrectionId,
    aiReplyAr: parsed.aiReplyAr,
    aiReplyId: parsed.aiReplyId,
    helperVocabAr:
      isFinalTurn || tier === 'HIGH'
        ? []
        : Array.isArray(parsed.helperVocabAr)
          ? parsed.helperVocabAr
          : [],
    samplePhrasesAr:
      !isFinalTurn && tier === 'LOW' && Array.isArray(parsed.samplePhrasesAr)
        ? parsed.samplePhrasesAr
        : [],
    aiAudioBase64: tts?.audioBase64 || null,
    aiAudioMimeType: tts?.mimeType || null,
  };
}

export async function handleKalamEvaluate(body: Record<string, unknown>) {
  const ai = getGeminiClient();
  const tier = ((body.tier as AbilityTier) || 'LOW');
  const darsNumber = Number(body.darsNumber) || 1;
  const darsTopic = String(body.darsTopic || 'At-Taaruf');
  const maxTurns = Math.min(5, Math.max(4, Number(body.maxTurns) || 4));
  const mode: 'latihan' | 'evaluasi' = body.mode === 'evaluasi' ? 'evaluasi' : 'latihan';
  const exchanges = Array.isArray(body.exchanges)
    ? (body.exchanges as Array<{
        turnNumber: number;
        aiPromptAr: string;
        studentTranscriptAr: string;
        aiCorrectionId?: string;
      }>).filter((ex) => Boolean(ex.studentTranscriptAr && ex.studentTranscriptAr.trim()))
    : [];

  if (exchanges.length === 0) {
    throw new KalamServiceError(
      'Belum ada jawaban suara dalam percakapan untuk dinilai. Lakukan minimal 1 putaran percakapan bersama AI terlebih dahulu.',
      400
    );
  }

  const dialogueSummary = exchanges
    .map(
      (ex) =>
        `Putaran ${ex.turnNumber}:\n- Pertanyaan AI: ${ex.aiPromptAr}\n- Jawaban Siswa: ${ex.studentTranscriptAr}${ex.aiCorrectionId ? `\n- Catatan putaran: ${ex.aiCorrectionId}` : ''}`
    )
    .join('\n');

  const evalPrompt = `Kamu adalah penilai ahli Maharah Kalam (مهارة الكلام) bahasa Arab kelas 7 MTs.
Mode: ${mode === 'evaluasi' ? 'Evaluasi Akhir Dars' : 'Latihan Percakapan Interaktif'} | Kelompok: ${tier} | Dars ${darsNumber}: ${darsTopic}.

Data Percakapan Interaktif dengan AI (الْمُحَادَثَةُ التَّفَاعُلِيَّةُ):
- Jumlah putaran selesai: ${exchanges.length} dari ${maxTurns} putaran
${dialogueSummary}

Berikan penilaian komprehensif berbahasa Indonesia (dengan contoh Arab berharakat bila relevan) berdasarkan 5 aspek resmi berikut (masing-masing skor integer 0–20, total keseluruhan 1–100):
1. دِقَّةُ الْإِجَابَةِ (Ketepatan Jawaban)
2. الطَّلَاقَةُ (Kelancaran Berbicara)
3. النُّطْقُ (Ketepatan Pengucapan)
4. الْمُفْرَدَاتُ (Penggunaan Kosakata)
5. التَّرْكِيبُ (Susunan Kalimat)

Catatan penilaian:
- Jika siswa baru menyelesaikan sebagian putaran (misal 1–3 putaran), nilai secara adil dan proporsional sesuai kualitas ucapan nyata siswa.
- Pastikan overallScore antara 1–100 dan sama dengan jumlah 5 skor aspek.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: evalPrompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallScore: { type: Type.INTEGER },
          aspects: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                score: { type: Type.INTEGER },
                maxScore: { type: Type.INTEGER },
                feedback: { type: Type.STRING },
              },
              required: ['name', 'score', 'maxScore', 'feedback'],
            },
          },
          strengthsId: {
            type: Type.STRING,
            description: 'Kelebihan siswa dalam percakapan bahasa Arab.',
          },
          improvementsId: {
            type: Type.STRING,
            description: 'Hal yang perlu diperbaiki atau dilatih lagi.',
          },
        },
        required: ['overallScore', 'aspects', 'strengthsId', 'improvementsId'],
      },
    },
  });

  const parsed = JSON.parse((response.text || '{}').trim()) as {
    overallScore?: number;
    aspects?: Array<{ name: string; score: number; maxScore: number; feedback: string }>;
    strengthsId?: string;
    improvementsId?: string;
  };

  if (typeof parsed.overallScore !== 'number' || !Array.isArray(parsed.aspects) || parsed.aspects.length === 0) {
    throw new KalamServiceError('AI gagal menghasilkan rincian nilai Kalam. Silakan coba lagi.', 502);
  }

  return {
    ...parsed,
    overallScore: Math.max(1, Math.min(100, Math.round(parsed.overallScore))),
  };
}
