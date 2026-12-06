import {
  AbilityTier,
  DarsProgressRecord,
  EvaluationAttemptSnapshot,
  EvaluationResult,
  KalamSubmissionRecord,
  StudentGender,
  StudentProfile,
} from '../types/elkpd';
import { calculatePredicate } from './arabicSpeech';
import { GOOGLE_APPS_SCRIPT_URL } from './appsScriptTemplate';
import { kalamGradeToRubricArray } from '../data/kalamStructured';

export const STORAGE_STUDENT_KEY = 'elkpd_active_student_v1';
export const STORAGE_IDENTITY_KEY = 'elkpd_student_identity_v1';
export const STORAGE_PROGRESS_PREFIX = 'elkpd_dars_progress_v1_';
const STORAGE_STUDENTS_DB_KEY = 'elkpd_students_db_v1';
const STORAGE_APPS_SCRIPT_KEY = 'elkpd_apps_script_url_v1';

export interface StoredStudentEntry extends StudentProfile {
  darsProgress: Record<number, DarsProgressRecord>;
}

export interface GroupStatItem {
  tier: AbilityTier;
  studentCount: number;
  completedDarsCount: number;
  averageFinal: number;
  avgIstima: number;
  avgKalam: number;
  avgQiraah: number;
  avgKitabah: number;
  avgEvaluasi: number;
}

export interface StudentDetailItem {
  studentId: string;
  fullName: string;
  className: string;
  absenNumber: string;
  tier: string;
  darsProgress: Record<number, DarsProgressRecord>;
}

export function buildStudentId(
  fullName: string,
  className: string,
  absenNumber: string
): string {
  const cleanClass = className.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  const cleanAbsen = String(absenNumber).trim().replace(/^0+(?=\d)/, '');
  const cleanNameSlug = fullName
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 24);
  return `${cleanClass}-${cleanAbsen}-${cleanNameSlug}`;
}

export function getAppsScriptUrl(): string {
  try {
    const custom = localStorage.getItem(STORAGE_APPS_SCRIPT_KEY);
    if (custom && custom.trim()) return custom.trim();
  } catch {
    // Ignore storage read error
  }
  return GOOGLE_APPS_SCRIPT_URL;
}

export function setAppsScriptUrl(url: string): void {
  try {
    localStorage.setItem(STORAGE_APPS_SCRIPT_KEY, url.trim());
  } catch {
    // Ignore storage write error
  }
}

function readStudentsDb(): Record<string, StoredStudentEntry> {
  try {
    const raw = localStorage.getItem(STORAGE_STUDENTS_DB_KEY);
    return raw ? (JSON.parse(raw) as Record<string, StoredStudentEntry>) : {};
  } catch {
    return {};
  }
}

function writeStudentsDb(db: Record<string, StoredStudentEntry>): void {
  try {
    localStorage.setItem(STORAGE_STUDENTS_DB_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

export function getActiveStudentLocal(): StudentProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_STUDENT_KEY);
    return raw ? (JSON.parse(raw) as StudentProfile) : null;
  } catch {
    return null;
  }
}

export function getStudentProgressLocal(
  studentId: string
): Record<number, DarsProgressRecord> {
  const db = readStudentsDb();
  if (db[studentId]?.darsProgress) {
    return db[studentId].darsProgress;
  }
  try {
    const raw = localStorage.getItem(`${STORAGE_PROGRESS_PREFIX}${studentId}`);
    return raw ? (JSON.parse(raw) as Record<number, DarsProgressRecord>) : {};
  } catch {
    return {};
  }
}

export function clearActiveStudentSessionLocal(): void {
  try {
    localStorage.removeItem(STORAGE_STUDENT_KEY);
    localStorage.removeItem(STORAGE_IDENTITY_KEY);
  } catch {
    // Ignore
  }
}

export async function sendIdentityToAppsScript(
  nama: string,
  kelas: string,
  absen: string
): Promise<void> {
  try {
    await fetch(getAppsScriptUrl(), {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        nama,
        kelas,
        absen,
      }),
    });
  } catch {
    // Jangan blokir siswa jika jaringan offline atau Apps Script gagal dijangkau
  }
}

export function loginStudentLocal(
  fullName: string,
  className: string,
  absenNumber: string,
  gender?: StudentGender
): { student: StudentProfile; darsProgress: Record<number, DarsProgressRecord> } {
  const cleanName = fullName.trim();
  const cleanClass = className.trim();
  const cleanAbsen = String(Math.floor(Number(absenNumber.trim())));
  const studentId = buildStudentId(cleanName, cleanClass, cleanAbsen);

  const db = readStudentsDb();
  const existing = db[studentId];

  const restoredProgress: Record<number, DarsProgressRecord> =
    existing?.darsProgress || getStudentProgressLocal(studentId);
  const restoredTier = existing?.tier || null;
  const resolvedGender: StudentGender = gender || existing?.gender || 'female';

  const student: StudentProfile = {
    studentId,
    fullName: cleanName,
    className: cleanClass,
    absenNumber: cleanAbsen,
    gender: resolvedGender,
    tier: restoredTier,
    loginDate: existing?.loginDate || new Date().toISOString(),
  };

  db[studentId] = {
    ...student,
    darsProgress: restoredProgress,
  };
  writeStudentsDb(db);

  try {
    localStorage.setItem(
      STORAGE_IDENTITY_KEY,
      JSON.stringify({ nama: cleanName, kelas: cleanClass, absen: cleanAbsen, gender: resolvedGender })
    );
    localStorage.setItem(STORAGE_STUDENT_KEY, JSON.stringify(student));
    localStorage.setItem(
      `${STORAGE_PROGRESS_PREFIX}${studentId}`,
      JSON.stringify(restoredProgress)
    );
  } catch {
    // Ignore storage error
  }

  return { student, darsProgress: restoredProgress };
}

export function setStudentGenderLocal(
  studentId: string,
  gender: StudentGender
): StudentProfile | null {
  const db = readStudentsDb();
  const active = getActiveStudentLocal();
  const existing = db[studentId];

  const baseStudent: StudentProfile | null = existing
    ? {
        studentId: existing.studentId,
        fullName: existing.fullName,
        className: existing.className,
        absenNumber: existing.absenNumber,
        gender,
        tier: existing.tier,
        loginDate: existing.loginDate,
      }
    : active && active.studentId === studentId
      ? { ...active, gender }
      : null;

  if (!baseStudent) return null;

  db[studentId] = {
    ...baseStudent,
    darsProgress: existing?.darsProgress || getStudentProgressLocal(studentId),
  };
  writeStudentsDb(db);

  try {
    localStorage.setItem(STORAGE_STUDENT_KEY, JSON.stringify(baseStudent));
  } catch {
    // Ignore
  }

  return baseStudent;
}

export function setStudentTierLocal(
  studentId: string,
  tier: AbilityTier
): StudentProfile | null {
  const db = readStudentsDb();
  const active = getActiveStudentLocal();
  const existing = db[studentId];

  const baseStudent: StudentProfile | null = existing
    ? {
        studentId: existing.studentId,
        fullName: existing.fullName,
        className: existing.className,
        absenNumber: existing.absenNumber,
        gender: existing.gender || 'female',
        tier,
        loginDate: existing.loginDate,
      }
    : active && active.studentId === studentId
      ? { ...active, tier }
      : null;

  if (!baseStudent) return null;

  db[studentId] = {
    ...baseStudent,
    darsProgress: existing?.darsProgress || getStudentProgressLocal(studentId),
  };
  writeStudentsDb(db);

  try {
    localStorage.setItem(STORAGE_STUDENT_KEY, JSON.stringify(baseStudent));
  } catch {
    // Ignore
  }

  return baseStudent;
}

export function applyTeacherKalamGradeLocal(
  submission: KalamSubmissionRecord
): DarsProgressRecord | null {
  if (!submission.teacherGrade) return null;
  const db = readStudentsDb();
  const existing = db[submission.studentId];
  const prevProgress = existing?.darsProgress || getStudentProgressLocal(submission.studentId);
  const darsNum = submission.darsNumber;
  const prevRec = prevProgress[darsNum];

  const rubric = kalamGradeToRubricArray(submission.teacherGrade.aspects);
  const score = submission.teacherGrade.totalScore;
  const gradedAt = submission.teacherGrade.gradedAt;
  const notes = submission.teacherGrade.notes || '';

  const baseRec: DarsProgressRecord = prevRec || {
    darsNumber: darsNum,
    darsTitleAr: '',
    darsTitleId: `Dars ${darsNum}`,
    visitedSteps: ['kalam'],
    maharah: {},
    mahfudzatCompleted: false,
    finalScore: 0,
    predicate: 'Belum Lengkap',
    status: 'SEDANG BERLANGSUNG',
    savedToSpreadsheet: false,
  };

  const nextKalamActivity = {
    ...(baseRec.maharah.kalam || {
      completed: true,
      score,
      completedAt: submission.submittedAt,
    }),
    completed: true,
    pendingTeacherGrade: false,
    kalamSubmissionId: submission.id,
    kalamAttemptNumber: submission.attemptNumber,
    score,
    rubric,
    strengthsId: notes || 'Dinilai langsung oleh guru pada 5 aspek Maharah Kalam.',
    details: `Nilai resmi guru (Percobaan ke-${submission.attemptNumber}): ${score}/100`,
    completedAt: gradedAt,
  };

  let nextEval = baseRec.evaluation;
  if (nextEval) {
    const newEvalScore = Math.round(
      (nextEval.istimaScore + nextEval.qiraahScore + score + nextEval.kitabahScore) / 4
    );
    nextEval = {
      ...nextEval,
      kalamScore: score,
      kalamPendingTeacherGrade: false,
      kalamSubmissionId: submission.id,
      score: newEvalScore,
    };
  }

  const sIstima = nextEval?.istimaScore ?? baseRec.maharah.istima?.score ?? 0;
  const sQiraah = nextEval?.qiraahScore ?? baseRec.maharah.qiraah?.score ?? 0;
  const sKitabah = nextEval?.kitabahScore ?? baseRec.maharah.kitabah?.score ?? 0;
  const sEval = nextEval?.score ?? 0;
  const finalScore = nextEval
    ? Math.round(((sIstima + score + sQiraah + sKitabah + sEval) / 5) * 10) / 10
    : baseRec.finalScore;

  const updatedRec: DarsProgressRecord = {
    ...baseRec,
    maharah: {
      ...baseRec.maharah,
      kalam: nextKalamActivity,
    },
    evaluation: nextEval,
    finalScore,
    predicate: nextEval ? calculatePredicate(finalScore) : baseRec.predicate,
  };

  if (!db[submission.studentId]) {
    db[submission.studentId] = {
      studentId: submission.studentId,
      fullName: submission.fullName,
      className: submission.className,
      absenNumber: submission.absenNumber,
      gender: submission.gender,
      tier: submission.tier,
      loginDate: submission.submittedAt,
      darsProgress: {
        ...prevProgress,
        [darsNum]: updatedRec,
      },
    };
    writeStudentsDb(db);
  }

  return saveDarsProgressLocal(submission.studentId, updatedRec);
}

export function saveDarsProgressLocal(
  studentId: string,
  darsRecord: DarsProgressRecord
): DarsProgressRecord {
  const db = readStudentsDb();
  const active = getActiveStudentLocal();
  const prevProgress = db[studentId]?.darsProgress || getStudentProgressLocal(studentId);
  const prevRec = prevProgress[darsRecord.darsNumber];

  const mergedRecord: DarsProgressRecord = {
    ...darsRecord,
    status:
      darsRecord.status === 'SELESAI' || darsRecord.status === 'PARSIAL'
        ? darsRecord.status
        : prevRec?.status === 'SELESAI'
          ? 'SELESAI'
          : darsRecord.status,
    savedToSpreadsheet: darsRecord.savedToSpreadsheet || prevRec?.savedToSpreadsheet || false,
    savedMode: darsRecord.savedMode || prevRec?.savedMode,
    savedAt: darsRecord.savedAt || prevRec?.savedAt,
  };

  const nextProgress = {
    ...prevProgress,
    [darsRecord.darsNumber]: mergedRecord,
  };

  if (db[studentId]) {
    db[studentId].darsProgress = nextProgress;
    writeStudentsDb(db);
  } else if (active && active.studentId === studentId) {
    db[studentId] = { ...active, darsProgress: nextProgress };
    writeStudentsDb(db);
  }

  try {
    localStorage.setItem(
      `${STORAGE_PROGRESS_PREFIX}${studentId}`,
      JSON.stringify(nextProgress)
    );
  } catch {
    // Ignore
  }

  return mergedRecord;
}

export async function syncDarsRecordToAppsScript(
  student: StudentProfile,
  record: DarsProgressRecord
): Promise<boolean> {
  const evalRes = record.evaluation;
  const sIstima = evalRes?.istimaScore ?? record.maharah?.istima?.score ?? 0;
  const sKalam = evalRes?.kalamScore ?? record.maharah?.kalam?.score ?? 0;
  const sQiraah = evalRes?.qiraahScore ?? record.maharah?.qiraah?.score ?? 0;
  const sKitabah = evalRes?.kitabahScore ?? record.maharah?.kitabah?.score ?? 0;
  const sEval = evalRes?.score ?? record.finalScore ?? 0;
  const attemptNumber = evalRes?.attemptNumber ?? record.attemptNumber ?? 1;

  try {
    await fetch(getAppsScriptUrl(), {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        action: 'saveDars',
        timestamp: record.savedAt || new Date().toISOString(),
        student: {
          studentId: student.studentId,
          fullName: student.fullName,
          className: student.className,
          absenNumber: student.absenNumber,
          tier: student.tier || 'LOW',
          loginDate: student.loginDate,
        },
        nama: student.fullName,
        kelas: student.className,
        absen: student.absenNumber,
        kelompok: student.tier || 'LOW',
        studentId: student.studentId,
        fullName: student.fullName,
        className: student.className,
        absenNumber: student.absenNumber,
        tier: student.tier || 'LOW',
        darsNumber: record.darsNumber,
        darsName: `Dars ${record.darsNumber}: ${record.darsTitleId}`,
        istima: sIstima,
        kalam: sKalam,
        qiraah: sQiraah,
        kitabah: sKitabah,
        evaluasi: sEval,
        answeredCount: evalRes?.answeredCount ?? 0,
        correctCount: evalRes?.correctCount ?? 0,
        wrongCount: evalRes?.wrongCount ?? 0,
        unansweredCount: evalRes?.unansweredCount ?? 0,
        totalObjective: evalRes?.totalObjective ?? 0,
        finalScore: record.finalScore,
        predicate: record.predicate,
        status: record.status,
        attemptNumber,
      }),
    });
    return true;
  } catch {
    return false;
  }
}

export async function saveEvaluationAndSyncLocal(
  student: StudentProfile,
  currentRecord: DarsProgressRecord,
  evalResult: EvaluationResult
): Promise<{
  ok: boolean;
  message: string;
  record: DarsProgressRecord;
  syncedRemote: boolean;
}> {
  const prevHistory = currentRecord.evaluation?.attemptHistory || [];
  const nextAttemptNumber = (currentRecord.evaluation?.attemptNumber || 0) + 1;
  const savedAt = new Date().toISOString();

  const snapshot: EvaluationAttemptSnapshot = {
    attemptNumber: nextAttemptNumber,
    savedAt,
    status: evalResult.status,
    istimaScore: evalResult.istimaScore,
    qiraahScore: evalResult.qiraahScore,
    kalamScore: evalResult.kalamScore,
    kitabahScore: evalResult.kitabahScore,
    overallScore: evalResult.score,
    answeredCount: evalResult.answeredCount,
    correctCount: evalResult.correctCount,
    wrongCount: evalResult.wrongCount,
    unansweredCount: evalResult.unansweredCount,
    totalObjective: evalResult.totalObjective,
  };

  const finalizedEval: EvaluationResult = {
    ...evalResult,
    attemptNumber: nextAttemptNumber,
    attemptHistory: [...prevHistory, snapshot],
    completedAt: savedAt,
  };

  // Update maharah scores using evaluation or existing activity scores (use highest/latest evaluated)
  const sIstima = evalResult.istimaScore;
  const sQiraah = evalResult.qiraahScore;
  const sKalam = evalResult.kalamScore || currentRecord.maharah.kalam?.score || 0;
  const sKitabah = evalResult.kitabahScore || currentRecord.maharah.kitabah?.score || 0;

  const finalScore =
    Math.round(((sIstima + sQiraah + sKalam + sKitabah + finalizedEval.score) / 5) * 10) / 10;
  const predicate = calculatePredicate(finalScore);
  const darsStatus: DarsProgressRecord['status'] =
    finalizedEval.unansweredCount === 0 ? 'SELESAI' : 'PARSIAL';

  const updatedRecord: DarsProgressRecord = {
    ...currentRecord,
    visitedSteps: currentRecord.visitedSteps.includes('evaluasi')
      ? currentRecord.visitedSteps
      : [...currentRecord.visitedSteps, 'evaluasi'],
    maharah: {
      istima: currentRecord.maharah.istima || {
        completed: true,
        score: sIstima,
        details: 'Nilai dari Evaluasi Dars',
        completedAt: savedAt,
      },
      qiraah: currentRecord.maharah.qiraah || {
        completed: true,
        score: sQiraah,
        details: 'Nilai dari Evaluasi Dars',
        completedAt: savedAt,
      },
      kalam:
        evalResult.kalamSubmissionId
          ? {
              ...(currentRecord.maharah.kalam || {
                completed: true,
                score: evalResult.kalamScore,
                completedAt: savedAt,
              }),
              completed: true,
              pendingTeacherGrade: Boolean(evalResult.kalamPendingTeacherGrade),
              kalamSubmissionId: evalResult.kalamSubmissionId,
              score: evalResult.kalamScore,
              details: evalResult.kalamPendingTeacherGrade
                ? '4 rekaman suara Kalam tersimpan — menunggu penilaian guru'
                : `Nilai Kalam (dinilai guru): ${evalResult.kalamScore}/100`,
              completedAt: savedAt,
            }
          : currentRecord.maharah.kalam,
      kitabah: currentRecord.maharah.kitabah || {
        completed: sKitabah > 0,
        score: sKitabah,
        details: 'Nilai dari Evaluasi Dars',
        completedAt: savedAt,
      },
    },
    mahfudzatCompleted: true,
    evaluation: finalizedEval,
    finalScore,
    predicate,
    status: darsStatus,
    attemptNumber: nextAttemptNumber,
    savedToSpreadsheet: true,
    savedMode: 'spreadsheet',
    savedAt,
  };

  const persisted = saveDarsProgressLocal(student.studentId, updatedRecord);
  const syncedRemote = await syncDarsRecordToAppsScript(student, persisted);

  return {
    ok: true,
    syncedRemote,
    record: persisted,
    message:
      darsStatus === 'SELESAI'
        ? 'Hasil Evaluasi lengkap berhasil disimpan ke perangkat dan dikirim ke Google Spreadsheet!'
        : `Hasil Evaluasi (${evalResult.answeredCount} dijawab, ${evalResult.unansweredCount} belum dijawab) berhasil disimpan dan dikirim ke Google Spreadsheet.`,
  };
}

export async function completeDarsLocal(
  student: StudentProfile,
  darsRecord: DarsProgressRecord
): Promise<{
  ok: boolean;
  message: string;
  savedMode: 'spreadsheet' | 'local';
  record: DarsProgressRecord;
}> {
  const sIstima =
    darsRecord.evaluation?.istimaScore ?? darsRecord.maharah?.istima?.score ?? 0;
  const sKalam =
    darsRecord.evaluation?.kalamScore ?? darsRecord.maharah?.kalam?.score ?? 0;
  const sQiraah =
    darsRecord.evaluation?.qiraahScore ?? darsRecord.maharah?.qiraah?.score ?? 0;
  const sKitabah =
    darsRecord.evaluation?.kitabahScore ?? darsRecord.maharah?.kitabah?.score ?? 0;
  const sEval = darsRecord.evaluation?.score ?? 0;

  const finalScore =
    Math.round(((sIstima + sKalam + sQiraah + sKitabah + sEval) / 5) * 10) / 10;
  const predicate = calculatePredicate(finalScore);
  const savedAt = new Date().toISOString();
  const nextAttempt = darsRecord.attemptNumber || darsRecord.evaluation?.attemptNumber || 1;
  const nextStatus: DarsProgressRecord['status'] =
    darsRecord.evaluation && darsRecord.evaluation.unansweredCount > 0 ? 'PARSIAL' : 'SELESAI';

  const finalizedRecord: DarsProgressRecord = {
    ...darsRecord,
    mahfudzatCompleted: true,
    finalScore,
    predicate,
    status: nextStatus,
    attemptNumber: nextAttempt,
    savedToSpreadsheet: true,
    savedMode: 'spreadsheet',
    savedAt,
  };

  const persisted = saveDarsProgressLocal(student.studentId, finalizedRecord);
  await syncDarsRecordToAppsScript(student, persisted);

  return {
    ok: true,
    message:
      'Nilai berhasil disimpan di browser dan dikirim ke Google Spreadsheet. Dars berikutnya telah terbuka.',
    savedMode: 'spreadsheet',
    record: persisted,
  };
}


export function computeGroupStatsFromRows(
  students: Array<Record<string, unknown>>,
  scores: Array<Record<string, unknown>>
): GroupStatItem[] {
  const buckets: Record<
    AbilityTier,
    {
      count: number;
      totalScore: number;
      istima: number[];
      kalam: number[];
      qiraah: number[];
      kitabah: number[];
      eval: number[];
    }
  > = {
    LOW: { count: 0, totalScore: 0, istima: [], kalam: [], qiraah: [], kitabah: [], eval: [] },
    MIDDLE: { count: 0, totalScore: 0, istima: [], kalam: [], qiraah: [], kitabah: [], eval: [] },
    HIGH: { count: 0, totalScore: 0, istima: [], kalam: [], qiraah: [], kitabah: [], eval: [] },
  };

  for (const row of scores) {
    const tier = String(row['Kategori'] || '').toUpperCase();
    if (tier !== 'LOW' && tier !== 'MIDDLE' && tier !== 'HIGH') continue;
    const b = buckets[tier];
    b.count += 1;
    b.totalScore += Number(row['Nilai Akhir Dars']) || 0;
    b.istima.push(Number(row["Nilai Istima'"]) || 0);
    b.kalam.push(Number(row['Nilai Kalam']) || 0);
    b.qiraah.push(Number(row["Nilai Qira'ah"]) || 0);
    b.kitabah.push(Number(row['Nilai Kitabah']) || 0);
    b.eval.push(Number(row['Nilai Evaluasi']) || 0);
  }

  const avgArr = (arr: number[]) =>
    arr.length > 0 ? Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10 : 0;

  return (['LOW', 'MIDDLE', 'HIGH'] as const).map((tier) => {
    const b = buckets[tier];
    const studentCountInTier = students.filter(
      (st) => String(st['Kategori Kemampuan'] || '').toUpperCase() === tier
    ).length;
    return {
      tier,
      studentCount: studentCountInTier,
      completedDarsCount: b.count,
      averageFinal: b.count > 0 ? Math.round((b.totalScore / b.count) * 10) / 10 : 0,
      avgIstima: avgArr(b.istima),
      avgKalam: avgArr(b.kalam),
      avgQiraah: avgArr(b.qiraah),
      avgKitabah: avgArr(b.kitabah),
      avgEvaluasi: avgArr(b.eval),
    };
  });
}

export function buildTeacherDashboardDataLocal() {
  const db = readStudentsDb();
  const studentList = Object.values(db);

  const students = studentList.map((s) => ({
    'ID Siswa': s.studentId,
    'Nama Lengkap': s.fullName,
    Kelas: s.className,
    'Nomor Absen': s.absenNumber,
    'Kategori Kemampuan': s.tier || 'Belum Dipilih',
    'Tanggal Login': s.loginDate,
  }));

  const scores: Array<Record<string, unknown>> = [];
  const rekap: Array<Record<string, unknown>> = [];
  const studentDetails: StudentDetailItem[] = [];

  for (const s of studentList) {
    const dMap: Record<number, number> = {};
    let completedCount = 0;
    let sum = 0;

    studentDetails.push({
      studentId: s.studentId,
      fullName: s.fullName,
      className: s.className,
      absenNumber: s.absenNumber,
      tier: s.tier || 'Belum Dipilih',
      darsProgress: s.darsProgress || {},
    });

    for (const dNum of [1, 2, 3]) {
      const rec = s.darsProgress?.[dNum];
      if (rec && (rec.status === 'SELESAI' || rec.status === 'PARSIAL' || rec.evaluation?.completed)) {
        const istima = rec.evaluation?.istimaScore ?? rec.maharah.istima?.score ?? 0;
        const kalam = rec.evaluation?.kalamScore ?? rec.maharah.kalam?.score ?? 0;
        const qiraah = rec.evaluation?.qiraahScore ?? rec.maharah.qiraah?.score ?? 0;
        const kitabah = rec.evaluation?.kitabahScore ?? rec.maharah.kitabah?.score ?? 0;
        const evaluasi = rec.evaluation?.score ?? 0;
        const totalObj = rec.evaluation?.totalObjective ?? 0;
        const answeredCount = rec.evaluation?.answeredCount ?? totalObj;
        const correctCount = rec.evaluation?.correctCount ?? 0;
        const wrongCount = rec.evaluation?.wrongCount ?? 0;
        const unansweredCount =
          rec.evaluation?.unansweredCount ?? Math.max(0, totalObj - answeredCount);
        const attemptNum = rec.attemptNumber ?? rec.evaluation?.attemptNumber ?? 1;
        const finalScore = rec.finalScore;

        scores.push({
          Timestamp: rec.savedAt || new Date().toISOString(),
          'ID Siswa': s.studentId,
          'Nama Siswa': s.fullName,
          Kelas: s.className,
          'Nomor Absen': s.absenNumber,
          Kategori: s.tier || '',
          'Nama Dars': `Dars ${dNum}: ${rec.darsTitleId}`,
          "Nilai Istima'": istima,
          'Nilai Kalam': kalam,
          "Nilai Qira'ah": qiraah,
          'Nilai Kitabah': kitabah,
          'Nilai Evaluasi': evaluasi,
          'Jumlah Dijawab': answeredCount,
          'Jumlah Benar': correctCount,
          'Jumlah Salah': wrongCount,
          'Belum Dijawab': unansweredCount,
          'Nilai Akhir Dars': finalScore,
          Predikat: rec.predicate,
          'Status Dars': rec.status,
          'Percobaan Ke': attemptNum,
        });

        dMap[dNum] = finalScore;
        completedCount += 1;
        sum += finalScore;
      }
    }

    const avg = completedCount > 0 ? Math.round((sum / completedCount) * 10) / 10 : 0;
    const pct = Math.round((completedCount / 3) * 100);

    rekap.push({
      'ID Siswa': s.studentId,
      'Nama Siswa': s.fullName,
      Kelas: s.className,
      Kategori: s.tier || 'Belum Dipilih',
      'Nilai Dars 1': dMap[1] ?? '',
      'Nilai Dars 2': dMap[2] ?? '',
      'Nilai Dars 3': dMap[3] ?? '',
      'Rata-rata Seluruh Dars': avg,
      'Jumlah Dars Selesai': completedCount,
      'Persentase Penyelesaian': `${pct}%`,
    });
  }

  const groupStats = computeGroupStatsFromRows(students, scores);
  return { students, scores, rekap, studentDetails, groupStats };
}
