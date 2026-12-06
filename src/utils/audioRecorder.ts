export interface RecordedAudioResult {
  blob: Blob;
  objectUrl: string;
  mimeType: string;
  durationSec: number;
  sizeBytes: number;
}

export interface MicErrorInfo {
  code: 'PERMISSION_DENIED' | 'NO_DEVICE' | 'UNSUPPORTED' | 'EMPTY_RECORDING' | 'UNKNOWN';
  title: string;
  message: string;
  steps?: string[];
}

export function formatDurationClock(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function isVoiceRecordingSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof window.MediaRecorder !== 'undefined'
  );
}

function isSafariOrIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /^((?!chrome|android|crios|fxios).)*safari/i.test(ua);
  return isIOS || isSafari;
}

export function pickSupportedAudioMimeType(): string {
  if (typeof window === 'undefined' || typeof window.MediaRecorder === 'undefined') {
    return '';
  }
  const safariCandidates = [
    'audio/mp4',
    'audio/mp4;codecs=mp4a.40.2',
    'audio/aac',
    'audio/webm;codecs=opus',
    'audio/webm',
  ];
  const standardCandidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/ogg',
    'audio/mp4',
  ];
  const candidates = isSafariOrIOS() ? safariCandidates : standardCandidates;
  if (typeof window.MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  for (const mime of candidates) {
    try {
      if (window.MediaRecorder.isTypeSupported(mime)) {
        return mime;
      }
    } catch {
      // Try next MIME
    }
  }
  return '';
}

export function normalizeRecorderMime(rawMime: string | undefined): string {
  const clean = (rawMime || '').toLowerCase().split(';')[0].trim();
  if (clean === 'audio/mp4' || clean === 'video/mp4' || clean === 'audio/aac' || clean === 'audio/x-m4a') {
    return 'audio/mp4';
  }
  if (clean === 'audio/ogg') return 'audio/ogg';
  if (clean === 'audio/wav' || clean === 'audio/wave' || clean === 'audio/x-wav') return 'audio/wav';
  if (clean === 'audio/mpeg') return 'audio/mpeg';
  if (clean === 'audio/webm' || clean === 'video/webm') return 'audio/webm';
  return isSafariOrIOS() ? 'audio/mp4' : 'audio/webm';
}

export function mapMicError(err: unknown): MicErrorInfo {
  const name = err instanceof Error ? err.name : '';
  const msg = err instanceof Error ? err.message : '';

  if (
    name === 'NotAllowedError' ||
    name === 'PermissionDeniedError' ||
    name === 'SecurityError' ||
    /permission|denied|not allowed/i.test(msg)
  ) {
    return {
      code: 'PERMISSION_DENIED',
      title: 'Izin Mikrofon Ditolak',
      message:
        'Browser belum diberi izin mengakses mikrofon. Aktifkan izin mikrofon terlebih dahulu agar kamu bisa merekam jawaban.',
      steps: [
        'Chrome Android / Laptop: Ketuk ikon gembok atau pengatur situs di bilah alamat atas → pilih "Izin" / "Permissions" → aktifkan "Mikrofon" → muat ulang halaman.',
        'Safari iPhone / iPad: Ketuk ikon "aA" atau ikon pengaturan di bilah alamat → "Pengaturan Situs Web" → ubah Mikrofon menjadi "Izinkan".',
        'Pastikan tidak ada aplikasi lain yang sedang memakai mikrofon secara bersamaan.',
      ],
    };
  }

  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return {
      code: 'NO_DEVICE',
      title: 'Mikrofon Tidak Terdeteksi',
      message:
        'Perangkat tidak menemukan mikrofon aktif. Pastikan mikrofon HP atau headset/laptop sudah terpasang dengan baik.',
    };
  }

  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return {
      code: 'UNKNOWN',
      title: 'Mikrofon Sedang Digunakan Aplikasi Lain',
      message:
        'Tutup aplikasi lain yang menggunakan mikrofon (seperti panggilan video/rekam suara lain), lalu coba tekan Mulai Merekam kembali.',
    };
  }

  return {
    code: 'UNKNOWN',
    title: 'Gagal Memulai Perekaman',
    message: msg || 'Terjadi kendala saat mengakses mikrofon. Silakan coba lagi.',
  };
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Gagal membaca data rekaman suara.'));
        return;
      }
      const commaIdx = reader.result.indexOf(',');
      resolve(commaIdx >= 0 ? reader.result.slice(commaIdx + 1) : reader.result);
    };
    reader.onerror = () => reject(new Error('Gagal mengonversi rekaman audio.'));
    reader.readAsDataURL(blob);
  });
}

export interface ActiveRecordingSession {
  stop: () => Promise<RecordedAudioResult>;
  cancel: () => void;
}

export async function startVoiceRecording(
  onTick?: (elapsedSec: number) => void
): Promise<ActiveRecordingSession> {
  if (!isVoiceRecordingSupported()) {
    throw new Error('Browser ini belum mendukung perekaman suara (MediaRecorder). Gunakan Chrome atau Safari versi terbaru.');
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  });

  const chosenMime = pickSupportedAudioMimeType();
  let recorder: MediaRecorder;
  try {
    recorder = chosenMime
      ? new MediaRecorder(stream, { mimeType: chosenMime })
      : new MediaRecorder(stream);
  } catch {
    recorder = new MediaRecorder(stream);
  }

  const chunks: Blob[] = [];
  const startedAt = Date.now();
  let timerId: number | null = null;
  let stopped = false;

  const releaseTracks = () => {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
    stream.getTracks().forEach((track) => {
      try {
        track.stop();
      } catch {
        // Ignore stop errors
      }
    });
  };

  recorder.ondataavailable = (event: BlobEvent) => {
    if (event.data && event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  if (onTick) {
    onTick(0);
    timerId = window.setInterval(() => {
      onTick((Date.now() - startedAt) / 1000);
    }, 200);
  }

  // Use 250ms timeslice so mobile browsers flush audio buffers incrementally
  try {
    recorder.start(250);
  } catch {
    recorder.start();
  }

  return {
    stop: () =>
      new Promise<RecordedAudioResult>((resolve, reject) => {
        if (stopped) {
          reject(new Error('Perekaman sudah dihentikan.'));
          return;
        }
        stopped = true;

        recorder.onerror = () => {
          releaseTracks();
          reject(new Error('Terjadi gangguan saat menyimpan hasil rekaman suara.'));
        };

        recorder.onstop = () => {
          const durationSec = Math.max(0.1, Math.round(((Date.now() - startedAt) / 1000) * 10) / 10);
          releaseTracks();

          const rawMime = recorder.mimeType || chosenMime || chunks[0]?.type;
          const safeMime = normalizeRecorderMime(rawMime);
          const blob = new Blob(chunks, { type: safeMime });

          if (blob.size < 400 || durationSec < 0.5) {
            reject(
              new Error(
                'Rekaman suara terlalu singkat atau kosong. Ucapkan jawabanmu dengan jelas lalu tekan Berhenti Merekam.'
              )
            );
            return;
          }

          const objectUrl = URL.createObjectURL(blob);
          resolve({
            blob,
            objectUrl,
            mimeType: safeMime,
            durationSec,
            sizeBytes: blob.size,
          });
        };

        try {
          if (recorder.state !== 'inactive') {
            recorder.requestData?.();
            recorder.stop();
          } else {
            releaseTracks();
            reject(new Error('Perekaman belum berjalan.'));
          }
        } catch {
          releaseTracks();
          reject(new Error('Gagal menghentikan perekaman suara.'));
        }
      }),

    cancel: () => {
      if (stopped) return;
      stopped = true;
      recorder.onstop = null;
      recorder.onerror = null;
      try {
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
      } catch {
        // Ignore
      }
      releaseTracks();
    },
  };
}
