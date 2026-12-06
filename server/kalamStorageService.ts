import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export type ServerAbilityTier = 'LOW' | 'MIDDLE' | 'HIGH';
export type ServerStudentGender = 'female' | 'male';

export interface StoredKalamRecording {
  questionNumber: 1 | 2 | 3 | 4;
  questionAr: string;
  translationId: string;
  fileName: string;
  audioUrl: string;
  mimeType: string;
  durationSec: number;
  sizeBytes: number;
}

export interface StoredKalamFiveAspects {
  talaqah: number; // الطَّلَاقَةُ (1-20)
  nutq: number; // النُّطْقُ (1-20)
  mufradat: number; // الْمُفْرَدَاتُ (1-20)
  tarkib: number; // التَّرْكِيبُ (1-20)
  fahm: number; // فَهْمُ الْمَعْنَى (1-20)
}

export interface StoredKalamTeacherGrade {
  aspects: StoredKalamFiveAspects;
  totalScore: number; // 1-100
  notes: string;
  gradedAt: string;
  gradedBy: string;
}

export interface StoredKalamSubmission {
  id: string;
  studentId: string;
  fullName: string;
  className: string;
  absenNumber: string;
  gender: ServerStudentGender;
  darsNumber: 1 | 2 | 3;
  tier: ServerAbilityTier;
  context: 'latihan' | 'evaluasi';
  attemptNumber: number;
  submittedAt: string;
  status: 'MENUNGGU_PENILAIAN' | 'SUDAH_DINILAI';
  recordings: StoredKalamRecording[];
  teacherGrade: StoredKalamTeacherGrade | null;
}

export class KalamStorageError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'KalamStorageError';
    this.statusCode = statusCode;
  }
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const RECORDINGS_DIR = path.resolve(DATA_DIR, 'kalam_recordings');
const SUBMISSIONS_FILE = path.resolve(DATA_DIR, 'kalam_submissions.json');
const MAX_AUDIO_BYTES = 8 * 1024 * 1024; // 8 MB per recording
const MIN_AUDIO_BYTES = 200; // Reject empty/corrupt recordings

const ALLOWED_MIME_MAP: Record<string, { ext: string; normalizedMime: string }> = {
  'audio/webm': { ext: '.webm', normalizedMime: 'audio/webm' },
  'audio/mp4': { ext: '.m4a', normalizedMime: 'audio/mp4' },
  'audio/m4a': { ext: '.m4a', normalizedMime: 'audio/mp4' },
  'audio/x-m4a': { ext: '.m4a', normalizedMime: 'audio/mp4' },
  'audio/aac': { ext: '.m4a', normalizedMime: 'audio/mp4' },
  'audio/ogg': { ext: '.ogg', normalizedMime: 'audio/ogg' },
  'audio/wav': { ext: '.wav', normalizedMime: 'audio/wav' },
  'audio/wave': { ext: '.wav', normalizedMime: 'audio/wav' },
  'audio/x-wav': { ext: '.wav', normalizedMime: 'audio/wav' },
  'audio/mpeg': { ext: '.mp3', normalizedMime: 'audio/mpeg' },
};

const EXT_MIME_MAP: Record<string, string> = {
  '.webm': 'audio/webm',
  '.m4a': 'audio/mp4',
  '.mp4': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
};

const SAFE_AUDIO_FILENAME_RE = /^[a-zA-Z0-9_-]{8,96}\.(webm|mp4|m4a|ogg|wav|mp3)$/;

function ensureStorageDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(RECORDINGS_DIR)) {
    fs.mkdirSync(RECORDINGS_DIR, { recursive: true });
  }
}

function readAllSubmissions(): StoredKalamSubmission[] {
  ensureStorageDirs();
  if (!fs.existsSync(SUBMISSIONS_FILE)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(SUBMISSIONS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as StoredKalamSubmission[]) : [];
  } catch {
    return [];
  }
}

function writeAllSubmissions(list: StoredKalamSubmission[]): void {
  ensureStorageDirs();
  const tmpFile = `${SUBMISSIONS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(list, null, 2), 'utf-8');
  fs.renameSync(tmpFile, SUBMISSIONS_FILE);
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function resolveMimeInfo(rawMime: unknown): { ext: string; normalizedMime: string } {
  const baseMime = sanitizeText(rawMime, 80).toLowerCase().split(';')[0].trim();
  const info = ALLOWED_MIME_MAP[baseMime];
  if (info) return info;
  // Some mobile browsers report video/mp4 or empty MIME for audio-only MediaRecorder streams
  if (baseMime === 'video/mp4') return { ext: '.m4a', normalizedMime: 'audio/mp4' };
  if (baseMime === 'video/webm') return { ext: '.webm', normalizedMime: 'audio/webm' };
  throw new KalamStorageError(
    `Format rekaman audio tidak didukung (${baseMime || 'kosong'}). Gunakan browser modern seperti Chrome atau Safari.`,
    400
  );
}

function decodeAudioBase64(raw: unknown): Buffer {
  if (typeof raw !== 'string' || !raw.trim()) {
    throw new KalamStorageError('Data rekaman suara kosong.', 400);
  }
  const stripped = raw.includes(',') ? raw.slice(raw.indexOf(',') + 1) : raw;
  const cleanB64 = stripped.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/=]+$/.test(cleanB64)) {
    throw new KalamStorageError('Format data rekaman suara tidak valid.', 400);
  }
  const buf = Buffer.from(cleanB64, 'base64');
  if (buf.length < MIN_AUDIO_BYTES) {
    throw new KalamStorageError(
      'Rekaman suara terlalu pendek atau kosong. Silakan rekam ulang jawabanmu.',
      400
    );
  }
  if (buf.length > MAX_AUDIO_BYTES) {
    throw new KalamStorageError(
      'Ukuran file rekaman melebihi batas 8 MB per pertanyaan.',
      413
    );
  }
  return buf;
}

export function saveKalamSubmission(payload: Record<string, unknown>): StoredKalamSubmission {
  ensureStorageDirs();

  const studentId = sanitizeText(payload.studentId, 80);
  const fullName = sanitizeText(payload.fullName, 120);
  const className = sanitizeText(payload.className, 32);
  const absenNumber = sanitizeText(payload.absenNumber, 16);
  const gender: ServerStudentGender = payload.gender === 'male' ? 'male' : 'female';
  const darsNumRaw = Number(payload.darsNumber);
  const tierRaw = sanitizeText(payload.tier, 16).toUpperCase();
  const contextRaw = payload.context === 'evaluasi' ? 'evaluasi' : 'latihan';

  if (!studentId || !fullName || !className || !absenNumber) {
    throw new KalamStorageError('Identitas siswa (nama, kelas, nomor absen) tidak lengkap.', 400);
  }
  if (darsNumRaw !== 1 && darsNumRaw !== 2 && darsNumRaw !== 3) {
    throw new KalamStorageError('Nomor Dars harus 1, 2, atau 3.', 400);
  }
  if (tierRaw !== 'LOW' && tierRaw !== 'MIDDLE' && tierRaw !== 'HIGH') {
    throw new KalamStorageError('Level kemampuan harus LOW, MIDDLE, atau HIGH.', 400);
  }

  const recordingsRaw = payload.recordings;
  if (!Array.isArray(recordingsRaw) || recordingsRaw.length !== 4) {
    throw new KalamStorageError(
      'Rekaman harus lengkap sebanyak 4 pertanyaan sebelum disimpan.',
      400
    );
  }

  const submissionId = crypto.randomBytes(8).toString('hex');
  const savedRecordings: StoredKalamRecording[] = [];
  const writtenFiles: string[] = [];

  try {
    const seenQuestions = new Set<number>();

    for (const item of recordingsRaw) {
      const rec = (item || {}) as Record<string, unknown>;
      const qNum = Number(rec.questionNumber);
      if (qNum !== 1 && qNum !== 2 && qNum !== 3 && qNum !== 4) {
        throw new KalamStorageError('Nomor pertanyaan rekaman harus 1 sampai 4.', 400);
      }
      if (seenQuestions.has(qNum)) {
        throw new KalamStorageError(`Nomor pertanyaan ${qNum} terduplikasi.`, 400);
      }
      seenQuestions.add(qNum);

      const questionAr = sanitizeText(rec.questionAr, 300);
      const translationId = sanitizeText(rec.translationId, 300);
      const durationSecRaw = Number(rec.durationSec);
      const durationSec = Number.isFinite(durationSecRaw)
        ? Math.max(0.5, Math.min(600, Math.round(durationSecRaw * 10) / 10))
        : 1;

      const mimeInfo = resolveMimeInfo(rec.mimeType);
      const audioBuf = decodeAudioBase64(rec.audioBase64);

      const fileName = `kalam_${submissionId}_q${qNum}${mimeInfo.ext}`;
      if (!SAFE_AUDIO_FILENAME_RE.test(fileName)) {
        throw new KalamStorageError('Nama file audio tidak valid.', 400);
      }
      const targetPath = path.resolve(RECORDINGS_DIR, fileName);
      if (!targetPath.startsWith(RECORDINGS_DIR + path.sep)) {
        throw new KalamStorageError('Lokasi penyimpanan audio tidak valid.', 400);
      }

      fs.writeFileSync(targetPath, audioBuf);
      writtenFiles.push(targetPath);

      savedRecordings.push({
        questionNumber: qNum,
        questionAr,
        translationId,
        fileName,
        audioUrl: `/api/kalam/audio/${fileName}`,
        mimeType: mimeInfo.normalizedMime,
        durationSec,
        sizeBytes: audioBuf.length,
      });
    }
  } catch (err) {
    // Clean up partially written files on failure
    for (const fp of writtenFiles) {
      try {
        if (fs.existsSync(fp)) fs.unlinkSync(fp);
      } catch {
        // Ignore cleanup failure
      }
    }
    throw err;
  }

  savedRecordings.sort((a, b) => a.questionNumber - b.questionNumber);

  const all = readAllSubmissions();
  // Preserve ALL previous attempts — compute next attempt number without deleting prior records
  const priorCount = all.filter(
    (s) =>
      s.studentId === studentId &&
      s.darsNumber === darsNumRaw &&
      s.context === contextRaw
  ).length;

  const newSubmission: StoredKalamSubmission = {
    id: submissionId,
    studentId,
    fullName,
    className,
    absenNumber,
    gender,
    darsNumber: darsNumRaw,
    tier: tierRaw,
    context: contextRaw,
    attemptNumber: priorCount + 1,
    submittedAt: new Date().toISOString(),
    status: 'MENUNGGU_PENILAIAN',
    recordings: savedRecordings,
    teacherGrade: null,
  };

  all.push(newSubmission);
  writeAllSubmissions(all);
  return newSubmission;
}

export function listStudentKalamSubmissions(studentId: string): StoredKalamSubmission[] {
  const cleanId = sanitizeText(studentId, 80);
  if (!cleanId) return [];
  return readAllSubmissions()
    .filter((s) => s.studentId === cleanId)
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
}

export function listAllKalamSubmissions(): StoredKalamSubmission[] {
  return readAllSubmissions().sort(
    (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
  );
}

export function gradeKalamSubmission(
  submissionId: string,
  payload: Record<string, unknown>,
  gradedBy: string
): StoredKalamSubmission {
  const cleanId = sanitizeText(submissionId, 64);
  if (!/^[a-zA-Z0-9_-]+$/.test(cleanId)) {
    throw new KalamStorageError('ID kiriman Kalam tidak valid.', 400);
  }

  const aspectsRaw = (payload.aspects || {}) as Record<string, unknown>;
  const parseAspect = (val: unknown, label: string): number => {
    const n = Math.round(Number(val));
    if (!Number.isFinite(n) || n < 0 || n > 20) {
      throw new KalamStorageError(`Nilai aspek ${label} harus berupa angka antara 0 dan 20.`, 400);
    }
    return n;
  };

  const aspects: StoredKalamFiveAspects = {
    talaqah: parseAspect(aspectsRaw.talaqah, 'Kelancaran (الطلاقة)'),
    nutq: parseAspect(aspectsRaw.nutq, 'Pengucapan (النطق)'),
    mufradat: parseAspect(aspectsRaw.mufradat, 'Kosakata (المفردات)'),
    tarkib: parseAspect(aspectsRaw.tarkib, 'Susunan Kalimat (التركيب)'),
    fahm: parseAspect(aspectsRaw.fahm, 'Kesesuaian Makna (فهم المعنى)'),
  };

  const rawTotal =
    aspects.talaqah + aspects.nutq + aspects.mufradat + aspects.tarkib + aspects.fahm;
  if (rawTotal < 1 || rawTotal > 100) {
    throw new KalamStorageError('Total nilai Maharah Kalam harus berada pada rentang 1–100.', 400);
  }

  const notes = sanitizeText(payload.notes, 1000);
  const all = readAllSubmissions();
  const idx = all.findIndex((s) => s.id === cleanId);
  if (idx === -1) {
    throw new KalamStorageError('Data rekaman Kalam siswa tidak ditemukan.', 404);
  }

  const updated: StoredKalamSubmission = {
    ...all[idx],
    status: 'SUDAH_DINILAI',
    teacherGrade: {
      aspects,
      totalScore: rawTotal,
      notes,
      gradedAt: new Date().toISOString(),
      gradedBy: sanitizeText(gradedBy, 64) || 'guru',
    },
  };

  all[idx] = updated;
  writeAllSubmissions(all);
  return updated;
}

export function resolveSafeAudioFile(
  fileName: string
): { filePath: string; mimeType: string; sizeBytes: number } | null {
  if (!SAFE_AUDIO_FILENAME_RE.test(fileName)) {
    return null;
  }
  ensureStorageDirs();
  const resolved = path.resolve(RECORDINGS_DIR, fileName);
  if (!resolved.startsWith(RECORDINGS_DIR + path.sep)) {
    return null;
  }
  if (!fs.existsSync(resolved)) {
    return null;
  }
  const stat = fs.statSync(resolved);
  if (!stat.isFile()) {
    return null;
  }
  const ext = path.extname(fileName).toLowerCase();
  const mimeType = EXT_MIME_MAP[ext] || 'application/octet-stream';
  return { filePath: resolved, mimeType, sizeBytes: stat.size };
}
