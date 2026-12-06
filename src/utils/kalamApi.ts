import {
  AbilityTier,
  KalamFiveAspectScores,
  KalamSubmissionRecord,
  StudentGender,
} from '../types/elkpd';

export interface SubmitKalamRecordingPayload {
  questionNumber: 1 | 2 | 3 | 4;
  questionAr: string;
  translationId: string;
  mimeType: string;
  durationSec: number;
  audioBase64: string;
}

export interface SubmitKalamRequest {
  studentId: string;
  fullName: string;
  className: string;
  absenNumber: string;
  gender: StudentGender;
  darsNumber: 1 | 2 | 3;
  tier: AbilityTier;
  context: 'latihan' | 'evaluasi';
  recordings: SubmitKalamRecordingPayload[];
}

export async function submitKalamRecordingsApi(
  payload: SubmitKalamRequest
): Promise<{ ok: boolean; submission?: KalamSubmissionRecord; message: string }> {
  try {
    const resp = await fetch('/api/kalam/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await resp.json().catch(() => ({}))) as {
      ok?: boolean;
      message?: string;
      error?: string;
      submission?: KalamSubmissionRecord;
    };
    if (!resp.ok || !data.ok || !data.submission) {
      return {
        ok: false,
        message: data.error || 'Gagal menyimpan rekaman suara ke server. Coba lagi.',
      };
    }
    return {
      ok: true,
      submission: data.submission,
      message: data.message || 'Rekaman berhasil disimpan ke server.',
    };
  } catch {
    return {
      ok: false,
      message: 'Tidak dapat terhubung ke server penyimpanan rekaman. Pastikan koneksi aktif lalu coba lagi.',
    };
  }
}

export async function fetchStudentKalamSubmissionsApi(
  studentId: string
): Promise<KalamSubmissionRecord[]> {
  if (!studentId.trim()) return [];
  try {
    const resp = await fetch(
      `/api/kalam/submissions/student/${encodeURIComponent(studentId.trim())}`
    );
    if (!resp.ok) return [];
    const data = (await resp.json().catch(() => ({}))) as {
      ok?: boolean;
      submissions?: KalamSubmissionRecord[];
    };
    return Array.isArray(data.submissions) ? data.submissions : [];
  } catch {
    return [];
  }
}

export async function loginTeacherApi(
  username: string,
  password: string
): Promise<{ ok: boolean; token?: string; username?: string; message?: string }> {
  try {
    const resp = await fetch('/api/teacher/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = (await resp.json().catch(() => ({}))) as {
      ok?: boolean;
      token?: string;
      username?: string;
      error?: string;
    };
    if (!resp.ok || !data.ok || !data.token) {
      return { ok: false, message: data.error || 'Username atau password guru tidak sesuai.' };
    }
    return { ok: true, token: data.token, username: data.username };
  } catch {
    return { ok: false, message: 'Gagal terhubung ke server autentikasi guru.' };
  }
}

export async function logoutTeacherApi(token: string): Promise<void> {
  if (!token) return;
  try {
    await fetch('/api/teacher/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    // Ignore
  }
}

export async function changeTeacherPasswordApi(
  token: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: boolean; message: string }> {
  try {
    const resp = await fetch('/api/teacher/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = (await resp.json().catch(() => ({}))) as {
      ok?: boolean;
      message?: string;
      error?: string;
    };
    if (!resp.ok || !data.ok) {
      return { ok: false, message: data.error || 'Gagal memperbarui password guru.' };
    }
    return { ok: true, message: data.message || 'Password berhasil diperbarui.' };
  } catch {
    return { ok: false, message: 'Gagal menghubungi server saat mengubah password.' };
  }
}

export async function fetchAllKalamSubmissionsApi(
  token: string
): Promise<{ ok: boolean; submissions: KalamSubmissionRecord[]; unauthorized?: boolean; error?: string }> {
  try {
    const resp = await fetch('/api/teacher/kalam/submissions', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (resp.status === 401) {
      return { ok: false, submissions: [], unauthorized: true, error: 'Sesi guru telah berakhir.' };
    }
    const data = (await resp.json().catch(() => ({}))) as {
      ok?: boolean;
      submissions?: KalamSubmissionRecord[];
      error?: string;
    };
    if (!resp.ok || !data.ok) {
      return { ok: false, submissions: [], error: data.error || 'Gagal memuat daftar rekaman Kalam.' };
    }
    return { ok: true, submissions: Array.isArray(data.submissions) ? data.submissions : [] };
  } catch {
    return { ok: false, submissions: [], error: 'Tidak dapat terhubung ke server rekaman Kalam.' };
  }
}

export async function gradeKalamSubmissionApi(
  token: string,
  submissionId: string,
  aspects: KalamFiveAspectScores,
  notes: string
): Promise<{ ok: boolean; submission?: KalamSubmissionRecord; message: string; unauthorized?: boolean }> {
  try {
    const resp = await fetch(
      `/api/teacher/kalam/submissions/${encodeURIComponent(submissionId)}/grade`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ aspects, notes }),
      }
    );
    if (resp.status === 401) {
      return { ok: false, unauthorized: true, message: 'Sesi guru telah berakhir. Silakan login ulang.' };
    }
    const data = (await resp.json().catch(() => ({}))) as {
      ok?: boolean;
      submission?: KalamSubmissionRecord;
      message?: string;
      error?: string;
    };
    if (!resp.ok || !data.ok || !data.submission) {
      return { ok: false, message: data.error || 'Gagal menyimpan penilaian Kalam.' };
    }
    return {
      ok: true,
      submission: data.submission,
      message: data.message || 'Penilaian Maharah Kalam berhasil disimpan.',
    };
  } catch {
    return { ok: false, message: 'Gagal menghubungi server saat menyimpan penilaian.' };
  }
}
