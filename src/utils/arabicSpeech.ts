// Centralized Mobile-First Cross-Browser Audio Manager for E-LKPD Bahasa Arab
// - Persistent gesture-primed HTML5 Audio (<audio playsinline>) as primary engine
// - Automatic Web Audio API (AudioContext.decodeAudioData) fallback for iOS/Android async gesture preservation
// - RAM + IndexedDB WAV Blob Cache + request deduplication & AbortSignal cancellation
// - Verified native Arabic (ar-*/ar_*) SpeechSynthesis fallback ONLY (never reads Arabic with id/en voice)
// - Consistent audio lifecycle states: idle | loading | playing | paused | finished | error

import { AbilityTier } from '../types/elkpd';

export type AudioPlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'finished' | 'error';
export type AudioPaceMode = 'normal' | 'slow';

const AUDIO_PACE_STORAGE_KEY = 'elkpd_audio_pace_v1';

function readStoredPace(): AudioPaceMode {
  if (typeof window === 'undefined') return 'normal';
  try {
    const val = window.localStorage.getItem(AUDIO_PACE_STORAGE_KEY);
    return val === 'slow' ? 'slow' : 'normal';
  } catch {
    return 'normal';
  }
}

let preferredPace: AudioPaceMode = readStoredPace();
type PaceListener = (pace: AudioPaceMode) => void;
const PACE_LISTENERS = new Set<PaceListener>();

export function getPreferredAudioPace(): AudioPaceMode {
  return preferredPace;
}

export function setPreferredAudioPace(next: AudioPaceMode): void {
  if (preferredPace === next) return;
  preferredPace = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(AUDIO_PACE_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }
  PACE_LISTENERS.forEach((fn) => {
    try {
      fn(next);
    } catch {
      // ignore
    }
  });
}

export function subscribeAudioPace(listener: PaceListener): () => void {
  PACE_LISTENERS.add(listener);
  listener(preferredPace);
  return () => {
    PACE_LISTENERS.delete(listener);
  };
}

/**
 * Beginner-friendly speed curve strictly within 0.75 - 0.85 of normal native speech.
 */
export function resolveBeginnerRate(
  tier: AbilityTier = 'LOW',
  pace: AudioPaceMode = preferredPace
): number {
  if (pace === 'slow') return 0.75;
  if (tier === 'LOW') return 0.8;
  if (tier === 'MIDDLE') return 0.83;
  return 0.85;
}

/**
 * Prepare Arabic text for TTS pronunciation without altering harakat or words.
 */
export function sanitizeArabicForSpeech(rawText: string): string {
  return rawText
    .replace(/\([A-Za-z][^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\s*\/\s*/g, '، ')
    .replace(/\.{2,}|…/g, '، ')
    .replace(/[—–]/g, '، ')
    .replace(/\u0640/g, '')
    .replace(/[*#_~`]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeArabic(input: string, stripHarakat = true): string {
  let out = input;
  if (stripHarakat) {
    out = out.replace(/[\u064B-\u065F\u0670\u0640]/g, '');
  }
  return out
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[؟،؛.!?,;:"'()\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeArabicStrictLetters(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/[؟،؛.!?,;:"'()\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function calculatePredicate(score: number): string {
  if (score >= 90) return 'Sangat Baik';
  if (score >= 80) return 'Baik';
  if (score >= 70) return 'Cukup';
  return 'Perlu Bimbingan';
}

export interface AudioPlayCallbacks {
  onLoading?: () => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

export interface PlayArabicOptions {
  rate?: number;
  pace?: AudioPaceMode;
  tier?: AbilityTier;
  style?: string;
  callbacks?: AudioPlayCallbacks;
}

// ---------- Cache (RAM + IndexedDB) ----------
const RAM_CLIP_CACHE = new Map<string, Blob>();
const MAX_RAM_CLIPS = 120;
const INFLIGHT_TTS_REQUESTS = new Map<string, Promise<Blob>>();

const IDB_NAME = 'elkpd_arabic_tts_v2';
const IDB_STORE = 'clips';
const MAX_IDB_CLIPS = 200;

function setRamClip(key: string, blob: Blob): void {
  if (RAM_CLIP_CACHE.has(key)) {
    RAM_CLIP_CACHE.delete(key);
  } else if (RAM_CLIP_CACHE.size >= MAX_RAM_CLIPS) {
    const oldest = RAM_CLIP_CACHE.keys().next().value;
    if (oldest) RAM_CLIP_CACHE.delete(oldest);
  }
  RAM_CLIP_CACHE.set(key, blob);
}

function openAudioCacheDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          const store = db.createObjectStore(IDB_STORE, { keyPath: 'key' });
          store.createIndex('updatedAt', 'updatedAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function getCachedClipBlob(key: string): Promise<Blob | null> {
  const ramHit = RAM_CLIP_CACHE.get(key);
  if (ramHit) return ramHit;

  const db = await openAudioCacheDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(key);
      req.onsuccess = () => {
        const record = req.result as { key: string; blob?: Blob } | undefined;
        if (record?.blob instanceof Blob && record.blob.size > 44) {
          setRamClip(key, record.blob);
          resolve(record.blob);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function putCachedClipBlob(key: string, blob: Blob): Promise<void> {
  setRamClip(key, blob);
  const db = await openAudioCacheDb();
  if (!db) return;

  try {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);
    store.put({ key, blob, updatedAt: Date.now() });

    const countReq = store.count();
    countReq.onsuccess = () => {
      if (countReq.result > MAX_IDB_CLIPS) {
        const idx = store.index('updatedAt');
        const cursorReq = idx.openCursor();
        let toDelete = countReq.result - MAX_IDB_CLIPS;
        cursorReq.onsuccess = () => {
          const cursor = cursorReq.result;
          if (cursor && toDelete > 0) {
            store.delete(cursor.primaryKey);
            toDelete -= 1;
            cursor.continue();
          }
        };
      }
    };
  } catch {
    // Ignore IDB quota/privacy mode errors
  }
}

export function base64ToBlob(base64: string, mimeType = 'audio/wav'): Blob {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

// ---------- Persistent Mobile-Ready Playback Engines ----------
// Minimal valid 44-byte silent PCM WAV URI used strictly to prime HTMLAudioElement on first user tap
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

let sharedAudioEl: HTMLAudioElement | null = null;
let sharedAudioElPrimed = false;
let sharedAudioCtx: AudioContext | null = null;
let audioUnlocked = false;
let currentStatus: AudioPlaybackStatus = 'idle';

let activeObjectUrl: string | null = null;
let activeAbortController: AbortController | null = null;
let activeOnCancelCallback: (() => void) | null = null;
let activePlaybackToken = 0;

// Web Audio fallback playback state (supports pause/resume/stop cleanly on iOS Safari)
let activeWebSource: AudioBufferSourceNode | null = null;
let activeWebBuffer: AudioBuffer | null = null;
let activeWebPaused = false;
let activeWebStartedAt = 0;
let activeWebOffsetSec = 0;
let activeWebOnComplete: (() => void) | null = null;

type UnlockListener = (unlocked: boolean, status: AudioPlaybackStatus) => void;
const UNLOCK_LISTENERS = new Set<UnlockListener>();

function notifyStateListeners(): void {
  UNLOCK_LISTENERS.forEach((fn) => {
    try {
      fn(audioUnlocked, currentStatus);
    } catch {
      // ignore
    }
  });
}

function setGlobalStatus(next: AudioPlaybackStatus): void {
  currentStatus = next;
  notifyStateListeners();
}

export function getAudioPlaybackStatus(): AudioPlaybackStatus {
  return currentStatus;
}

export function isAudioUnlocked(): boolean {
  return audioUnlocked;
}

export function subscribeAudioManagerState(listener: UnlockListener): () => void {
  UNLOCK_LISTENERS.add(listener);
  listener(audioUnlocked, currentStatus);
  return () => {
    UNLOCK_LISTENERS.delete(listener);
  };
}

function getOrCreateSharedAudioEl(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAudioEl) {
    const el = new Audio();
    el.preload = 'auto';
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');
    (el as HTMLAudioElement & { playsInline?: boolean }).playsInline = true;
    sharedAudioEl = el;
  }
  return sharedAudioEl;
}

function getOrCreateSharedAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

/**
 * Call synchronously inside user click/tap handlers before async fetch() calls
 * so mobile browsers (iPhone Safari, iPadOS, Chrome Android) allow subsequent playback.
 */
export function unlockAudioPlayback(): void {
  if (typeof window === 'undefined') return;

  try {
    const ctx = getOrCreateSharedAudioCtx();
    if (ctx) {
      if (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted') {
        void ctx.resume().catch(() => {});
      }
      // Play 1 silent sample to unlock AudioContext immediately inside gesture
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    }
  } catch {
    // ignore Web Audio unlock failure
  }

  try {
    const el = getOrCreateSharedAudioEl();
    if (el && !sharedAudioElPrimed && !el.src) {
      sharedAudioElPrimed = true;
      el.src = SILENT_WAV_DATA_URI;
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          // Only pause if nothing else started playing into sharedAudioEl since prime
          if (el.src === SILENT_WAV_DATA_URI) {
            el.pause();
            el.currentTime = 0;
          }
        }).catch(() => {
          sharedAudioElPrimed = false;
        });
      }
    }
  } catch {
    sharedAudioElPrimed = false;
  }

  if (!audioUnlocked) {
    audioUnlocked = true;
    notifyStateListeners();
  }
}

// Automatically prime audio on the user's very first touch/click anywhere & handle screen lock recovery
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const autoUnlockOnce = () => {
    unlockAudioPlayback();
  };
  document.addEventListener('pointerdown', autoUnlockOnce, { passive: true, once: true });
  document.addEventListener('touchstart', autoUnlockOnce, { passive: true, once: true });
  document.addEventListener('keydown', autoUnlockOnce, { passive: true, once: true });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      const ctx = sharedAudioCtx;
      if (ctx && (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted')) {
        void ctx.resume().catch(() => {});
      }
    }
  });
}

function stopActiveWebAudioSource(): void {
  if (activeWebSource) {
    try {
      activeWebSource.onended = null;
      activeWebSource.stop();
      activeWebSource.disconnect();
    } catch {
      // ignore
    }
    activeWebSource = null;
  }
  activeWebBuffer = null;
  activeWebPaused = false;
  activeWebStartedAt = 0;
  activeWebOffsetSec = 0;
  activeWebOnComplete = null;
}

export function stopArabicAudio(): void {
  activePlaybackToken += 1;

  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch {
      // ignore
    }
    activeAbortController = null;
  }

  if (sharedAudioEl) {
    try {
      sharedAudioEl.onended = null;
      sharedAudioEl.onerror = null;
      sharedAudioEl.onplaying = null;
      sharedAudioEl.pause();
      if (sharedAudioEl.readyState > 0) {
        sharedAudioEl.currentTime = 0;
      }
      sharedAudioEl.removeAttribute('src');
      sharedAudioEl.load();
    } catch {
      // ignore
    }
  }

  stopActiveWebAudioSource();

  if (activeObjectUrl) {
    try {
      URL.revokeObjectURL(activeObjectUrl);
    } catch {
      // ignore
    }
    activeObjectUrl = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }

  const prevCancel = activeOnCancelCallback;
  activeOnCancelCallback = null;
  setGlobalStatus('idle');
  if (prevCancel) {
    prevCancel();
  }
}

export function pauseArabicAudio(): void {
  if (sharedAudioEl && sharedAudioEl.src && !sharedAudioEl.paused) {
    sharedAudioEl.pause();
    setGlobalStatus('paused');
    return;
  }

  if (activeWebSource && activeWebBuffer && sharedAudioCtx && !activeWebPaused) {
    const elapsed = Math.max(0, sharedAudioCtx.currentTime - activeWebStartedAt);
    activeWebOffsetSec = Math.min(activeWebBuffer.duration, activeWebOffsetSec + elapsed);
    activeWebPaused = true;
    try {
      activeWebSource.onended = null;
      activeWebSource.stop();
      activeWebSource.disconnect();
    } catch {
      // ignore
    }
    activeWebSource = null;
    setGlobalStatus('paused');
    return;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
    window.speechSynthesis.pause();
    setGlobalStatus('paused');
  }
}

export function resumeArabicAudio(): boolean {
  unlockAudioPlayback();

  if (sharedAudioEl && sharedAudioEl.paused && sharedAudioEl.src && sharedAudioEl.src !== SILENT_WAV_DATA_URI) {
    setGlobalStatus('playing');
    void sharedAudioEl.play().catch(() => {
      setGlobalStatus('error');
    });
    return true;
  }

  if (activeWebPaused && activeWebBuffer && sharedAudioCtx && activeWebOnComplete) {
    const ctx = sharedAudioCtx;
    if (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted') {
      void ctx.resume().catch(() => {});
    }
    const source = ctx.createBufferSource();
    source.buffer = activeWebBuffer;
    source.connect(ctx.destination);
    const completionCb = activeWebOnComplete;
    source.onended = () => {
      if (!activeWebPaused && activeWebSource === source) {
        completionCb();
      }
    };
    activeWebPaused = false;
    activeWebSource = source;
    activeWebStartedAt = ctx.currentTime;
    source.start(0, activeWebOffsetSec);
    setGlobalStatus('playing');
    return true;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
    setGlobalStatus('playing');
    return true;
  }
  return false;
}

// ---------- Native Arabic SpeechSynthesis (Strict Fusha ar-001 / ar-SA / generic ar ONLY; exclude local dialects) ----------
const DIALECT_AR_SUBTAGS = new Set([
  'ar-eg',
  'ar-sy',
  'ar-lb',
  'ar-jo',
  'ar-ps',
  'ar-iq',
  'ar-kw',
  'ar-ae',
  'ar-qa',
  'ar-bh',
  'ar-om',
  'ar-ye',
  'ar-ma',
  'ar-dz',
  'ar-tn',
  'ar-ly',
  'ar-sd',
]);

function normalizeLangTag(lang?: string): string {
  return (lang || '').trim().toLowerCase().replace('_', '-');
}

function isArabicLangTag(lang?: string): boolean {
  const norm = normalizeLangTag(lang);
  return /^ar(-|$)/.test(norm);
}

function isStandardFushaLangTag(lang?: string): boolean {
  const norm = normalizeLangTag(lang);
  if (!isArabicLangTag(norm)) return false;
  return !DIALECT_AR_SUBTAGS.has(norm);
}

export async function getVerifiedArabicVoice(): Promise<SpeechSynthesisVoice | null> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }

  const pickVoice = (): SpeechSynthesisVoice | null => {
    const voices = window.speechSynthesis.getVoices().filter((v) => isStandardFushaLangTag(v.lang));
    if (voices.length === 0) return null;
    return (
      voices.find((v) => normalizeLangTag(v.lang) === 'ar-001') ||
      voices.find((v) => normalizeLangTag(v.lang) === 'ar-sa') ||
      voices.find((v) => normalizeLangTag(v.lang) === 'ar') ||
      voices[0] ||
      null
    );
  };

  const immediate = pickVoice();
  if (immediate) return immediate;

  return new Promise((resolve) => {
    let settled = false;
    const finish = (v: SpeechSynthesisVoice | null) => {
      if (settled) return;
      settled = true;
      resolve(v);
    };
    const timer = window.setTimeout(() => finish(pickVoice()), 650);
    const handler = () => {
      const found = pickVoice();
      if (found) {
        window.clearTimeout(timer);
        window.speechSynthesis.removeEventListener?.('voiceschanged', handler);
        finish(found);
      }
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', handler);
  });
}

async function speakSingleUtterance(
  text: string,
  voice: SpeechSynthesisVoice,
  rate: number,
  pitch: number,
  token: number
): Promise<boolean> {
  return new Promise((resolve) => {
    if (token !== activePlaybackToken) {
      resolve(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang || 'ar-SA';
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.onend = () => resolve(token === activePlaybackToken);
    utterance.onerror = () => resolve(false);
    window.speechSynthesis.speak(utterance);
  });
}

async function speakWithVerifiedArabicVoice(
  text: string,
  voice: SpeechSynthesisVoice,
  rate: number,
  pitch: number,
  token: number
): Promise<boolean> {
  if (token !== activePlaybackToken) return false;

  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }

  // Small 50ms tick avoids Chrome/Android WebView dropping speak() right after cancel()
  await new Promise((r) => window.setTimeout(r, 50));
  if (token !== activePlaybackToken) return false;

  const segments = text
    .split(/(?<=[.؟!؛،])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const items = segments.length > 0 ? segments : [text];

  for (let i = 0; i < items.length; i += 1) {
    if (token !== activePlaybackToken) return false;
    const seg = items[i];
    const ok = await speakSingleUtterance(seg, voice, rate, pitch, token);
    if (!ok) return false;

    if (i < items.length - 1) {
      const pauseMs = seg.endsWith('؟') || seg.endsWith('?') ? 850 : seg.endsWith('،') ? 320 : 520;
      await new Promise((r) => window.setTimeout(r, pauseMs));
    }
  }
  return token === activePlaybackToken;
}

// ---------- Server TTS Fetcher with AbortSignal, Timeout & Retry ----------
function combineAbortSignals(external?: AbortSignal, timeoutMs = 15000): {
  signal: AbortSignal;
  cleanup: () => void;
  wasTimedOut: () => boolean;
} {
  const controller = new AbortController();
  let timedOut = false;

  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => {
    controller.abort();
  };

  if (external) {
    if (external.aborted) {
      controller.abort();
    } else {
      external.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    wasTimedOut: () => timedOut,
    cleanup: () => {
      window.clearTimeout(timer);
      external?.removeEventListener('abort', onExternalAbort);
    },
  };
}

async function fetchTtsAudioBlob(
  endpoint: '/api/tts' | '/api/tts/hiwar',
  payload: Record<string, unknown>,
  cacheKey: string,
  timeoutMs: number,
  externalSignal?: AbortSignal
): Promise<Blob> {
  const cached = await getCachedClipBlob(cacheKey);
  if (cached) return cached;

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('Koneksi internet terputus. Periksa Wi-Fi atau data seluler lalu coba lagi.');
  }

  const inflight = INFLIGHT_TTS_REQUESTS.get(cacheKey);
  if (inflight) return inflight;

  const runFetch = async (): Promise<Blob> => {
    let lastError = 'Audio tidak dapat dimuat. Silakan coba kembali.';

    for (let attempt = 0; attempt < 2; attempt += 1) {
      if (externalSignal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }

      const { signal, cleanup, wasTimedOut } = combineAbortSignals(externalSignal, timeoutMs);

      try {
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal,
        });
        cleanup();

        const data = (await resp.json().catch(() => ({}))) as {
          audioBase64?: string;
          mimeType?: string;
          error?: string;
        };

        if (!resp.ok || !data.audioBase64) {
          lastError = data.error || `Server audio merespons status ${resp.status}.`;
          if (resp.status >= 400 && resp.status < 500) {
            break;
          }
          continue;
        }

        const blob = base64ToBlob(data.audioBase64, data.mimeType || 'audio/wav');
        if (blob.size <= 44) {
          lastError = 'File audio dari server kosong.';
          continue;
        }
        await putCachedClipBlob(cacheKey, blob);
        return blob;
      } catch (err) {
        cleanup();
        if (externalSignal?.aborted) {
          throw err;
        }
        if (wasTimedOut() || (err instanceof Error && err.name === 'AbortError')) {
          lastError = 'Waktu pemuatan audio habis karena jaringan lambat. Silakan coba kembali.';
        } else {
          lastError = 'Koneksi ke server audio gagal. Periksa internet lalu coba kembali.';
        }
      }
    }

    throw new Error(lastError);
  };

  const promise = runFetch().finally(() => {
    INFLIGHT_TTS_REQUESTS.delete(cacheKey);
  });
  INFLIGHT_TTS_REQUESTS.set(cacheKey, promise);
  return promise;
}

// ---------- Web Audio API Buffer Fallback Player ----------
async function playBlobViaWebAudio(
  blob: Blob,
  token: number,
  callbacks?: AudioPlayCallbacks
): Promise<boolean> {
  const ctx = getOrCreateSharedAudioCtx();
  if (!ctx || token !== activePlaybackToken) return false;

  try {
    if (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted') {
      await ctx.resume();
    }
    if (ctx.state !== 'running') {
      return false;
    }

    const arrayBuf = await blob.arrayBuffer();
    if (token !== activePlaybackToken) return true;

    const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
    if (token !== activePlaybackToken) return true;

    return await new Promise<boolean>((resolve) => {
      let finished = false;
      const finish = (notifyEnd: boolean) => {
        if (finished) return;
        finished = true;
        stopActiveWebAudioSource();
        activeOnCancelCallback = null;
        if (notifyEnd && token === activePlaybackToken) {
          setGlobalStatus('finished');
          callbacks?.onEnd?.();
        }
        resolve(true);
      };

      const source = ctx.createBufferSource();
      source.buffer = decoded;
      source.connect(ctx.destination);
      activeWebBuffer = decoded;
      activeWebSource = source;
      activeWebPaused = false;
      activeWebOffsetSec = 0;
      activeWebStartedAt = ctx.currentTime;
      activeWebOnComplete = () => finish(true);

      activeOnCancelCallback = () => {
        finish(false);
        callbacks?.onEnd?.();
      };

      source.onended = () => {
        if (!activeWebPaused && activeWebSource === source) {
          finish(true);
        }
      };

      setGlobalStatus('playing');
      callbacks?.onStart?.();
      source.start(0, 0);
    });
  } catch {
    return false;
  }
}

// ---------- Primary HTML5 Audio API Player (with Web Audio fallback) ----------
async function playBlobThroughAudioElement(
  blob: Blob,
  token: number,
  callbacks?: AudioPlayCallbacks
): Promise<void> {
  if (token !== activePlaybackToken) return;

  const audio = getOrCreateSharedAudioEl();
  if (!audio) {
    const okWebAudio = await playBlobViaWebAudio(blob, token, callbacks);
    if (!okWebAudio && token === activePlaybackToken) {
      setGlobalStatus('error');
      callbacks?.onError?.('Browser ini tidak mendukung pemutaran audio.');
      callbacks?.onEnd?.();
    }
    return;
  }

  const objectUrl = URL.createObjectURL(blob);
  activeObjectUrl = objectUrl;

  await new Promise<void>((resolve) => {
    let settled = false;
    let started = false;

    const cleanup = (notifyEnd: boolean) => {
      if (settled) return;
      settled = true;
      audio.onended = null;
      audio.onerror = null;
      audio.onplaying = null;
      if (activeObjectUrl === objectUrl) {
        URL.revokeObjectURL(objectUrl);
        activeObjectUrl = null;
      }
      activeOnCancelCallback = null;
      if (notifyEnd && token === activePlaybackToken) {
        setGlobalStatus('finished');
        callbacks?.onEnd?.();
      }
      resolve();
    };

    activeOnCancelCallback = () => {
      cleanup(false);
      callbacks?.onEnd?.();
    };

    audio.onplaying = () => {
      if (!started && token === activePlaybackToken) {
        started = true;
        setGlobalStatus('playing');
        callbacks?.onStart?.();
      }
    };

    audio.onended = () => cleanup(true);

    audio.onerror = async () => {
      if (token !== activePlaybackToken) {
        cleanup(false);
        return;
      }
      // Try Web Audio fallback if HTMLAudioElement hits decode error
      audio.onended = null;
      audio.onerror = null;
      audio.onplaying = null;
      const okWebAudio = await playBlobViaWebAudio(blob, token, callbacks);
      if (okWebAudio) {
        if (activeObjectUrl === objectUrl) {
          URL.revokeObjectURL(objectUrl);
          activeObjectUrl = null;
        }
        settled = true;
        resolve();
        return;
      }
      if (token === activePlaybackToken) {
        setGlobalStatus('error');
        callbacks?.onError?.('Format audio tidak dapat diputar di browser ini. Silakan coba kembali.');
      }
      cleanup(true);
    };

    if (token !== activePlaybackToken) {
      cleanup(false);
      return;
    }

    audio.src = objectUrl;
    audio.load();

    audio
      .play()
      .then(() => {
        if (token !== activePlaybackToken) {
          cleanup(false);
          return;
        }
        if (!started) {
          started = true;
          setGlobalStatus('playing');
          callbacks?.onStart?.();
        }
      })
      .catch(async (err: unknown) => {
        if (token !== activePlaybackToken) {
          cleanup(false);
          return;
        }

        // Seamless iOS Safari / Android Chrome Web Audio fallback when async fetch loses gesture on HTMLAudioElement
        const okWebAudio = await playBlobViaWebAudio(blob, token, callbacks);
        if (okWebAudio) {
          if (activeObjectUrl === objectUrl) {
            URL.revokeObjectURL(objectUrl);
            activeObjectUrl = null;
          }
          settled = true;
          resolve();
          return;
        }

        const isAutoplayBlocked = err instanceof Error && err.name === 'NotAllowedError';
        setGlobalStatus('error');
        callbacks?.onError?.(
          isAutoplayBlocked
            ? 'Browser memblokir pemutaran otomatis. Tekan kembali tombol speaker untuk memutar audio.'
            : 'Audio tidak dapat diputar. Silakan coba kembali.'
        );
        cleanup(true);
      });
  });
}

// ---------- Direct URL Audio Player (Static MP3/M4A/WAV/OGG & Student Recording Blobs) ----------
export async function playAudioUrl(
  url: string,
  callbacks?: AudioPlayCallbacks
): Promise<void> {
  if (!url) {
    callbacks?.onError?.('Sumber audio tidak ditemukan.');
    callbacks?.onEnd?.();
    return;
  }

  unlockAudioPlayback();
  stopArabicAudio();
  const myToken = activePlaybackToken;

  const audio = getOrCreateSharedAudioEl();
  if (!audio) {
    setGlobalStatus('error');
    callbacks?.onError?.('Pemutar audio HTML5 tidak tersedia di browser ini.');
    callbacks?.onEnd?.();
    return;
  }

  setGlobalStatus('loading');
  callbacks?.onLoading?.();

  await new Promise<void>((resolve) => {
    let settled = false;
    let started = false;

    const cleanup = (notifyEnd: boolean) => {
      if (settled) return;
      settled = true;
      audio.onended = null;
      audio.onerror = null;
      audio.onplaying = null;
      activeOnCancelCallback = null;
      if (notifyEnd && myToken === activePlaybackToken) {
        setGlobalStatus('finished');
        callbacks?.onEnd?.();
      }
      resolve();
    };

    activeOnCancelCallback = () => {
      cleanup(false);
      callbacks?.onEnd?.();
    };

    audio.onplaying = () => {
      if (!started && myToken === activePlaybackToken) {
        started = true;
        setGlobalStatus('playing');
        callbacks?.onStart?.();
      }
    };

    audio.onended = () => cleanup(true);

    audio.onerror = () => {
      if (myToken === activePlaybackToken) {
        setGlobalStatus('error');
        callbacks?.onError?.('File audio gagal dimuat atau format tidak didukung browser ini.');
      }
      cleanup(true);
    };

    audio.src = url;
    audio.load();

    audio
      .play()
      .then(() => {
        if (myToken !== activePlaybackToken) {
          cleanup(false);
          return;
        }
        if (!started) {
          started = true;
          setGlobalStatus('playing');
          callbacks?.onStart?.();
        }
      })
      .catch((err: unknown) => {
        if (myToken !== activePlaybackToken) {
          cleanup(false);
          return;
        }
        const isAutoplayBlocked = err instanceof Error && err.name === 'NotAllowedError';
        setGlobalStatus('error');
        callbacks?.onError?.(
          isAutoplayBlocked
            ? 'Tekan kembali tombol untuk memutar audio.'
            : 'Audio tidak dapat diputar. Silakan coba kembali.'
        );
        cleanup(true);
      });
  });
}

// ---------- Public Arabic TTS Audio API ----------
export async function playArabicFusha(
  text: string,
  options?: PlayArabicOptions
): Promise<void> {
  const sanitized = sanitizeArabicForSpeech(text);
  const cb = options?.callbacks;
  if (!sanitized) {
    setGlobalStatus('error');
    cb?.onError?.('Teks audio Bahasa Arab kosong.');
    cb?.onEnd?.();
    return;
  }

  unlockAudioPlayback();
  stopArabicAudio();
  const myToken = activePlaybackToken;

  const tier: AbilityTier = options?.tier || 'LOW';
  const pace: AudioPaceMode = options?.pace || preferredPace;
  const rawRate = options?.rate ?? resolveBeginnerRate(tier, pace);
  // Keep beginner pace strictly inside 0.75 - 0.85 regardless of legacy caller rate
  const rate =
    pace === 'slow' ? 0.75 : Math.min(0.85, Math.max(0.75, rawRate));
  const rateBucket = rate.toFixed(2);
  const cacheKey = `v2:single:${tier}:${pace}:${rateBucket}:${sanitized}`;

  const controller = new AbortController();
  activeAbortController = controller;
  activeOnCancelCallback = () => cb?.onEnd?.();

  setGlobalStatus('loading');
  cb?.onLoading?.();

  try {
    const blob = await fetchTtsAudioBlob(
      '/api/tts',
      { textAr: sanitized, tier, rate, pace },
      cacheKey,
      25000,
      controller.signal
    );
    if (myToken !== activePlaybackToken) return;
    activeAbortController = null;
    await playBlobThroughAudioElement(blob, myToken, cb);
  } catch (err) {
    if (myToken !== activePlaybackToken) return;
    activeAbortController = null;

    // Only fall back to browser Web Speech if a verified standard Fusha (non-dialect ar-*) voice exists
    const arabicVoice = await getVerifiedArabicVoice();
    if (myToken !== activePlaybackToken) return;

    if (arabicVoice) {
      setGlobalStatus('playing');
      cb?.onStart?.();
      activeOnCancelCallback = () => cb?.onEnd?.();
      const ok = await speakWithVerifiedArabicVoice(sanitized, arabicVoice, rate, 1.0, myToken);
      if (myToken === activePlaybackToken) {
        activeOnCancelCallback = null;
        setGlobalStatus(ok ? 'finished' : 'error');
        if (!ok) {
          cb?.onError?.('Pemutaran suara TTS Arab terhenti. Tekan kembali tombol speaker.');
        }
        cb?.onEnd?.();
      }
      return;
    }

    const msg =
      err instanceof Error
        ? err.message
        : 'Audio Bahasa Arab Fusha server tidak tersedia dan perangkat belum memiliki suara Arab Fusha terverifikasi.';
    activeOnCancelCallback = null;
    setGlobalStatus('error');
    cb?.onError?.(msg);
    cb?.onEnd?.();
  }
}

export async function playMultiSpeakerArabicHiwar(
  turns: Array<{ speaker: 1 | 2; nameAr: string; textAr: string }>,
  _speaker1Name: string,
  _speaker2Name: string,
  options?: PlayArabicOptions
): Promise<void> {
  const cb = options?.callbacks;
  if (!Array.isArray(turns) || turns.length === 0) {
    setGlobalStatus('error');
    cb?.onError?.('Daftar percakapan hiwar kosong.');
    cb?.onEnd?.();
    return;
  }

  unlockAudioPlayback();
  stopArabicAudio();
  const myToken = activePlaybackToken;

  const tier: AbilityTier = options?.tier || 'HIGH';
  const pace: AudioPaceMode = options?.pace || preferredPace;
  const rawRate = options?.rate ?? resolveBeginnerRate(tier, pace);
  const rate =
    pace === 'slow' ? 0.75 : Math.min(0.85, Math.max(0.75, rawRate));
  const cleanTurns = turns.map((t) => ({
    ...t,
    textAr: sanitizeArabicForSpeech(t.textAr),
  }));
  const cacheKey = `v2:hiwar:${tier}:${pace}:${rate.toFixed(2)}:${JSON.stringify(cleanTurns)}`;

  const controller = new AbortController();
  activeAbortController = controller;
  activeOnCancelCallback = () => cb?.onEnd?.();

  setGlobalStatus('loading');
  cb?.onLoading?.();

  try {
    const blob = await fetchTtsAudioBlob(
      '/api/tts/hiwar',
      { turns: cleanTurns, tier, rate, pace },
      cacheKey,
      35000,
      controller.signal
    );
    if (myToken !== activePlaybackToken) return;
    activeAbortController = null;
    await playBlobThroughAudioElement(blob, myToken, cb);
  } catch (err) {
    if (myToken !== activePlaybackToken) return;
    activeAbortController = null;

    const arabicVoice = await getVerifiedArabicVoice();
    if (myToken !== activePlaybackToken) return;

    if (arabicVoice) {
      setGlobalStatus('playing');
      cb?.onStart?.();
      activeOnCancelCallback = () => cb?.onEnd?.();
      for (const turn of cleanTurns) {
        if (myToken !== activePlaybackToken) break;
        const pitch = turn.speaker === 1 ? 0.94 : 1.08;
        await speakWithVerifiedArabicVoice(turn.textAr, arabicVoice, rate, pitch, myToken);
        if (myToken !== activePlaybackToken) break;
        const turnPause = turn.textAr.endsWith('؟') ? 900 : 600;
        await new Promise((r) => window.setTimeout(r, turnPause));
      }
      if (myToken === activePlaybackToken) {
        activeOnCancelCallback = null;
        setGlobalStatus('finished');
        cb?.onEnd?.();
      }
      return;
    }

    const msg =
      err instanceof Error
        ? err.message
        : 'Audio percakapan dua penutur gagal dimuat. Silakan coba kembali.';
    activeOnCancelCallback = null;
    setGlobalStatus('error');
    cb?.onError?.(msg);
    cb?.onEnd?.();
  }
}

export function playBase64WavAudio(
  base64: string,
  mimeType = 'audio/wav',
  callbacks?: AudioPlayCallbacks
): void {
  unlockAudioPlayback();
  stopArabicAudio();
  const myToken = activePlaybackToken;
  try {
    const blob = base64ToBlob(base64, mimeType);
    void playBlobThroughAudioElement(blob, myToken, callbacks);
  } catch {
    setGlobalStatus('error');
    callbacks?.onError?.('Format audio AI tidak valid.');
    callbacks?.onEnd?.();
  }
}

export function playFeedbackTone(isSuccess: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    const ctx = getOrCreateSharedAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted') {
      void ctx.resume().catch(() => {});
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = isSuccess ? 'sine' : 'triangle';
    const now = ctx.currentTime;
    if (isSuccess) {
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else {
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.setValueAtTime(220, now + 0.1);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  } catch {
    // Ignore
  }
}

// ---------- Cross-Browser Diagnostics Snapshot (for Teacher Audio Test Page) ----------
export interface AudioEnvironmentReport {
  browserName: string;
  osName: string;
  isMobile: boolean;
  userAgent: string;
  html5AudioSupported: boolean;
  webAudioSupported: boolean;
  audioContextState: string;
  audioUnlocked: boolean;
  speechSynthesisSupported: boolean;
  arabicVoicesCount: number;
  arabicVoiceLabels: string[];
  mediaRecorderSupported: boolean;
  supportedPlayFormats: Array<{ label: string; mime: string; support: string }>;
  supportedRecordFormats: Array<{ mime: string; supported: boolean }>;
  micPermissionState: 'granted' | 'denied' | 'prompt' | 'unknown';
}

export async function getAudioEnvironmentReport(): Promise<AudioEnvironmentReport> {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const platform = typeof navigator !== 'undefined' ? navigator.platform : '';

  let osName = 'Tidak Diketahui';
  if (/Android/i.test(ua)) osName = 'Android';
  else if (/iPhone|iPad|iPod/i.test(ua) || (/Mac/i.test(platform) && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1)) {
    osName = /iPad/i.test(ua) ? 'iPadOS (iOS)' : 'iPhone / iOS';
  } else if (/CrOS/i.test(ua)) osName = 'ChromeOS (Chromebook)';
  else if (/Windows/i.test(ua)) osName = 'Windows';
  else if (/Mac/i.test(ua)) osName = 'macOS';
  else if (/Linux/i.test(ua)) osName = 'Linux';

  let browserName = 'Browser Lainnya';
  if (/Edg\//i.test(ua) || /EdgiOS/i.test(ua) || /EdgA/i.test(ua)) browserName = 'Microsoft Edge';
  else if (/SamsungBrowser/i.test(ua)) browserName = 'Samsung Internet (Android)';
  else if (/Firefox|FxiOS/i.test(ua)) browserName = 'Mozilla Firefox';
  else if (/CriOS/i.test(ua)) browserName = 'Google Chrome (iOS)';
  else if (/Chrome/i.test(ua) && !/Edg/i.test(ua)) browserName = 'Google Chrome';
  else if (/Safari/i.test(ua) && !/Chrome|CriOS|Android/i.test(ua)) browserName = 'Safari';
  else if (/Android/i.test(ua)) browserName = 'Browser Bawaan Android';

  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || osName.includes('iOS');

  const testEl = typeof Audio !== 'undefined' ? new Audio() : null;
  const playChecks = [
    { label: 'MP3', mime: 'audio/mpeg' },
    { label: 'M4A / AAC', mime: 'audio/mp4; codecs="mp4a.40.2"' },
    { label: 'WAV', mime: 'audio/wav; codecs="1"' },
    { label: 'OGG Vorbis', mime: 'audio/ogg; codecs="vorbis"' },
  ].map((item) => ({
    ...item,
    support: testEl ? testEl.canPlayType(item.mime) || 'tidak' : 'tidak didukung',
  }));

  const recordCandidates = [
    'audio/mp4',
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
  ];
  const mrSupported = typeof MediaRecorder !== 'undefined';
  const supportedRecordFormats = recordCandidates.map((mime) => ({
    mime,
    supported:
      mrSupported &&
      (typeof MediaRecorder.isTypeSupported === 'function'
        ? MediaRecorder.isTypeSupported(mime)
        : false),
  }));

  const allArabicVoices =
    typeof window !== 'undefined' && 'speechSynthesis' in window
      ? window.speechSynthesis.getVoices().filter((v) => isArabicLangTag(v.lang))
      : [];
  const fushaVoices = allArabicVoices.filter((v) => isStandardFushaLangTag(v.lang));

  let micPermissionState: AudioEnvironmentReport['micPermissionState'] = 'unknown';
  try {
    if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
      const perm = await navigator.permissions.query({ name: 'microphone' as PermissionName });
      if (perm.state === 'granted' || perm.state === 'denied' || perm.state === 'prompt') {
        micPermissionState = perm.state;
      }
    }
  } catch {
    micPermissionState = 'unknown';
  }

  return {
    browserName,
    osName,
    isMobile,
    userAgent: ua,
    html5AudioSupported: Boolean(testEl),
    webAudioSupported: Boolean(
      typeof window !== 'undefined' &&
        (window.AudioContext || (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext)
    ),
    audioContextState: sharedAudioCtx?.state || 'belum aktif',
    audioUnlocked,
    speechSynthesisSupported: typeof window !== 'undefined' && 'speechSynthesis' in window,
    arabicVoicesCount: fushaVoices.length,
    arabicVoiceLabels: allArabicVoices.map((v) =>
      `${v.name} (${v.lang}${isStandardFushaLangTag(v.lang) ? ' · Fusha' : ' · Dialek Lokal, dilewati'})`
    ),
    mediaRecorderSupported: mrSupported,
    supportedPlayFormats: playChecks,
    supportedRecordFormats,
    micPermissionState,
  };
}
