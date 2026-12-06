import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock,
  Headphones,
  Loader2,
  Mic,
  RefreshCw,
  Save,
  Search,
} from 'lucide-react';
import {
  KalamFiveAspectScores,
  KalamSubmissionRecord,
} from '../types/elkpd';
import { CLASS_OPTIONS } from '../data/curriculum';
import { KALAM_RUBRIC_ASPECTS } from '../data/kalamStructured';
import { calculatePredicate } from '../utils/arabicSpeech';
import { formatDurationClock } from '../utils/audioRecorder';
import { gradeKalamSubmissionApi } from '../utils/kalamApi';

interface TeacherKalamGradingPanelProps {
  token: string;
  submissions: KalamSubmissionRecord[];
  loading: boolean;
  error: string;
  onRefresh: () => void;
  onSubmissionGraded: (updated: KalamSubmissionRecord) => void;
  onUnauthorized: () => void;
}

const DEFAULT_ASPECTS: KalamFiveAspectScores = {
  talaqah: 16,
  nutq: 16,
  mufradat: 16,
  tarkib: 16,
  fahm: 16,
};

export const TeacherKalamGradingPanel: React.FC<TeacherKalamGradingPanelProps> = ({
  token,
  submissions,
  loading,
  error,
  onRefresh,
  onSubmissionGraded,
  onUnauthorized,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterClass, setFilterClass] = useState('ALL');
  const [filterTier, setFilterTier] = useState('ALL');
  const [filterDars, setFilterDars] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'MENUNGGU_PENILAIAN' | 'SUDAH_DINILAI'>(
    'ALL'
  );

  const [selectedId, setSelectedId] = useState<string>('');
  const [aspects, setAspects] = useState<KalamFiveAspectScores>(DEFAULT_ASPECTS);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const filteredSubmissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return submissions.filter((s) => {
      if (filterClass !== 'ALL' && s.className !== filterClass) return false;
      if (filterTier !== 'ALL' && s.tier !== filterTier) return false;
      if (filterDars !== 'ALL' && String(s.darsNumber) !== filterDars) return false;
      if (filterStatus !== 'ALL' && s.status !== filterStatus) return false;
      if (
        q &&
        !s.fullName.toLowerCase().includes(q) &&
        !s.studentId.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [submissions, searchQuery, filterClass, filterTier, filterDars, filterStatus]);

  const selectedSubmission = useMemo(
    () =>
      filteredSubmissions.find((s) => s.id === selectedId) ||
      submissions.find((s) => s.id === selectedId) ||
      filteredSubmissions[0] ||
      null,
    [filteredSubmissions, submissions, selectedId]
  );

  useEffect(() => {
    if (!selectedSubmission) return;
    setSelectedId(selectedSubmission.id);
    if (selectedSubmission.teacherGrade) {
      setAspects({ ...selectedSubmission.teacherGrade.aspects });
      setNotes(selectedSubmission.teacherGrade.notes || '');
    } else {
      setAspects({ ...DEFAULT_ASPECTS });
      setNotes('');
    }
    setSaveFeedback(null);
  }, [selectedSubmission?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const totalScore =
    aspects.talaqah + aspects.nutq + aspects.mufradat + aspects.tarkib + aspects.fahm;
  const predicate = calculatePredicate(totalScore);

  const pendingCount = submissions.filter((s) => s.status === 'MENUNGGU_PENILAIAN').length;
  const gradedCount = submissions.filter((s) => s.status === 'SUDAH_DINILAI').length;

  const handleAspectChange = (key: keyof KalamFiveAspectScores, rawVal: number) => {
    const clamped = Math.max(0, Math.min(20, Math.round(rawVal)));
    setAspects((prev) => ({ ...prev, [key]: clamped }));
  };

  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmission || saving) return;
    if (totalScore < 1 || totalScore > 100) {
      setSaveFeedback({
        type: 'error',
        text: 'Total nilai Maharah Kalam harus berada pada rentang 1–100.',
      });
      return;
    }

    setSaving(true);
    setSaveFeedback(null);
    const res = await gradeKalamSubmissionApi(token, selectedSubmission.id, aspects, notes);
    setSaving(false);

    if (res.unauthorized) {
      onUnauthorized();
      return;
    }

    if (!res.ok || !res.submission) {
      setSaveFeedback({ type: 'error', text: res.message });
      return;
    }

    setSaveFeedback({ type: 'success', text: res.message });
    onSubmissionGraded(res.submission);
  };

  return (
    <div className="space-y-5">
      {/* Top Summary Strip */}
      <div className="bg-white border border-sky-100 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Penilaian Rekaman Maharah Kalam (5 Aspek · 1–100)
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            Dengarkan 4 rekaman suara percakapan lisan siswa secara langsung dari server, tinjau
            riwayat percobaan, dan berikan nilai pada 5 aspek resmi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="px-3.5 py-2 bg-amber-50 border border-amber-200 rounded-xl text-xs font-bold text-amber-900 tabular-nums">
            Menunggu: {pendingCount}
          </div>
          <div className="px-3.5 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-900 tabular-nums">
            Sudah Dinilai: {gradedCount}
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-xl text-xs font-bold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Segarkan</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-sky-100 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama atau ID siswa..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <select
          value={filterClass}
          onChange={(e) => setFilterClass(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
        >
          <option value="ALL">Semua Kelas</option>
          {CLASS_OPTIONS.map((cls) => (
            <option key={cls} value={cls}>
              Kelas {cls}
            </option>
          ))}
        </select>

        <select
          value={filterTier}
          onChange={(e) => setFilterTier(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
        >
          <option value="ALL">Semua Level</option>
          <option value="LOW">LOW</option>
          <option value="MIDDLE">MIDDLE</option>
          <option value="HIGH">HIGH</option>
        </select>

        <select
          value={filterDars}
          onChange={(e) => setFilterDars(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
        >
          <option value="ALL">Semua Dars</option>
          <option value="1">Dars 1: At-Ta&apos;aruf</option>
          <option value="2">Dars 2: Marafiq &amp; Adawat</option>
          <option value="3">Dars 3: Yaumiyyatuna</option>
        </select>

        <select
          value={filterStatus}
          onChange={(e) =>
            setFilterStatus(
              e.target.value as 'ALL' | 'MENUNGGU_PENILAIAN' | 'SUDAH_DINILAI'
            )
          }
          className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
        >
          <option value="ALL">Semua Status</option>
          <option value="MENUNGGU_PENILAIAN">Menunggu Penilaian</option>
          <option value="SUDAH_DINILAI">Sudah Dinilai</option>
        </select>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-900 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Master-Detail Grading Workspace */}
      {loading && submissions.length === 0 ? (
        <div className="bg-white border border-sky-100 rounded-3xl p-12 text-center text-slate-600 flex flex-col items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-sky-600" />
          <span className="text-sm font-medium">Memuat daftar rekaman Maharah Kalam...</span>
        </div>
      ) : filteredSubmissions.length === 0 ? (
        <div className="bg-white border border-sky-100 rounded-3xl p-12 text-center space-y-2">
          <Headphones className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-base font-bold text-slate-800">
            Belum Ada Rekaman Maharah Kalam yang Sesuai Filter
          </p>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Rekaman suara 4 pertanyaan dari siswa akan muncul otomatis di sini setelah siswa
            menekan tombol Simpan &amp; Selesai pada halaman Maharah Kalam.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Submissions & Attempt History List */}
          <div className="lg:col-span-4 bg-white border border-sky-100 rounded-3xl p-4 space-y-2.5 max-h-[760px] overflow-y-auto">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 px-2 pb-1">
              Daftar Kiriman Rekaman ({filteredSubmissions.length})
            </p>
            {filteredSubmissions.map((sub) => {
              const active = selectedSubmission?.id === sub.id;
              const isGraded = sub.status === 'SUDAH_DINILAI' && sub.teacherGrade;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedId(sub.id)}
                  className={`w-full text-left rounded-2xl border p-3.5 transition-all cursor-pointer space-y-2 ${
                    active
                      ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-100'
                      : 'bg-slate-50/50 border-slate-200 hover:border-sky-300 hover:bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{sub.fullName}</p>
                      <p className="text-xs text-slate-600 tabular-nums">
                        {sub.className} · Absen {sub.absenNumber} · {sub.tier}
                      </p>
                    </div>
                    {isGraded ? (
                      <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-900 text-xs font-extrabold tabular-nums shrink-0">
                        {sub.teacherGrade!.totalScore}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-bold shrink-0">
                        Belum Dinilai
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-500 pt-1 border-t border-slate-200/70">
                    <span className="font-semibold text-slate-700">
                      Dars {sub.darsNumber} · {sub.context === 'evaluasi' ? 'Evaluasi' : 'Latihan'} ·
                      Percobaan {sub.attemptNumber}
                    </span>
                    <span className="tabular-nums">
                      {new Date(sub.submittedAt).toLocaleDateString('id-ID')}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: 4 Audio Players + 5-Aspect Rubric Form */}
          {selectedSubmission && (
            <div className="lg:col-span-8 space-y-5">
              {/* Student Submission Metadata & 4 Audio Recordings */}
              <div className="bg-white border border-sky-100 rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xs">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-sky-700">
                      Dars {selectedSubmission.darsNumber} · Kelompok {selectedSubmission.tier} ·{' '}
                      {selectedSubmission.context === 'evaluasi' ? 'Evaluasi Kalam' : 'Latihan Kalam'}{' '}
                      · Percobaan ke-{selectedSubmission.attemptNumber}
                    </p>
                    <h3 className="text-xl font-extrabold text-slate-900">
                      {selectedSubmission.fullName}
                    </h3>
                    <p className="text-xs text-slate-600 tabular-nums">
                      Kelas {selectedSubmission.className} · Absen {selectedSubmission.absenNumber} ·
                      ID {selectedSubmission.studentId} ·{' '}
                      {selectedSubmission.gender === 'male' ? 'Laki-laki' : 'Perempuan'}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 pt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        Dikirim:{' '}
                        {new Date(selectedSubmission.submittedAt).toLocaleString('id-ID')}
                      </span>
                    </p>
                  </div>

                  {selectedSubmission.teacherGrade ? (
                    <div className="bg-emerald-600 text-white rounded-2xl px-5 py-3 text-center shrink-0">
                      <span className="block text-[10px] font-semibold uppercase text-emerald-100">
                        Sudah Dinilai
                      </span>
                      <span className="text-2xl font-extrabold tabular-nums">
                        {selectedSubmission.teacherGrade.totalScore}/100
                      </span>
                    </div>
                  ) : (
                    <span className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold shrink-0">
                      Menunggu Penilaian Guru
                    </span>
                  )}
                </div>

                {/* All 4 Playable Recordings */}
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <Headphones className="w-4 h-4 text-sky-600" />
                    <span>Rekaman 4 Jawaban Siswa</span>
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {selectedSubmission.recordings.map((rec) => (
                      <div
                        key={`${selectedSubmission.id}-q${rec.questionNumber}`}
                        className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="w-7 h-7 rounded-lg bg-sky-100 text-sky-800 text-xs font-extrabold flex items-center justify-center tabular-nums shrink-0">
                            {rec.questionNumber}
                          </span>
                          <div className="flex-1 text-right">
                            <p
                              className="font-arabic text-xl font-bold text-slate-900 leading-relaxed"
                              dir="rtl"
                              lang="ar"
                            >
                              {rec.questionAr}
                            </p>
                            <p className="text-[11px] text-slate-500 text-left mt-0.5">
                              {rec.translationId}
                            </p>
                          </div>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-xl p-2.5 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                            <span>Durasi: {formatDurationClock(rec.durationSec)}</span>
                            <span>{rec.mimeType}</span>
                          </div>
                          <audio
                            key={rec.audioUrl}
                            controls
                            playsInline
                            preload="metadata"
                            src={rec.audioUrl}
                            className="w-full h-10"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 5-Aspect Teacher Grading Form */}
              <form
                onSubmit={handleSaveGrade}
                className="bg-white border-2 border-emerald-200 rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
                      <Award className="w-5 h-5" />
                      <span>Rubrik Penilaian Guru (5 Aspek · Skala 1–100)</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Atur skor tiap aspek (0–20 poin). Jumlah kelima aspek menjadi nilai resmi
                      Maharah Kalam siswa.
                    </p>
                  </div>

                  <div className="bg-sky-50 border border-sky-200 rounded-2xl px-5 py-2.5 text-center shrink-0">
                    <span className="block text-[11px] font-semibold text-sky-700">
                      Total Nilai · {predicate}
                    </span>
                    <span className="text-2xl font-extrabold text-sky-950 tabular-nums">
                      {totalScore} / 100
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  {KALAM_RUBRIC_ASPECTS.map((asp, idx) => {
                    const val = aspects[asp.key];
                    return (
                      <div
                        key={asp.key}
                        className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-slate-900 flex flex-wrap items-center gap-2">
                              <span className="text-xs font-extrabold text-sky-700 tabular-nums">
                                {idx + 1}.
                              </span>
                              <span
                                className="font-arabic text-lg font-bold text-sky-950"
                                dir="rtl"
                                lang="ar"
                              >
                                {asp.ar}
                              </span>
                              <span>— {asp.id}</span>
                            </p>
                            <p className="text-xs text-slate-600 mt-0.5">{asp.description}</p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <input
                              type="number"
                              min={0}
                              max={20}
                              value={val}
                              onChange={(e) =>
                                handleAspectChange(asp.key, Number(e.target.value))
                              }
                              aria-label={`Nilai ${asp.id}`}
                              className="w-16 px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-center text-sm font-extrabold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                            <span className="text-xs font-bold text-slate-500 tabular-nums">
                              / 20
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-[11px] text-slate-400 tabular-nums">0</span>
                          <input
                            type="range"
                            min={0}
                            max={20}
                            step={1}
                            value={val}
                            onChange={(e) =>
                              handleAspectChange(asp.key, Number(e.target.value))
                            }
                            aria-label={`Slider ${asp.id}`}
                            className="flex-1 accent-emerald-600 cursor-pointer"
                          />
                          <span className="text-[11px] text-slate-500 font-bold tabular-nums">
                            20
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div>
                  <label
                    htmlFor="teacherKalamNotes"
                    className="block text-xs font-bold text-slate-700 mb-1.5"
                  >
                    Catatan / Masukan Guru (Opsional)
                  </label>
                  <textarea
                    id="teacherKalamNotes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Pelafalan makhraj sudah jelas, tingkatkan kelancaran saat menjawab pertanyaan ketiga."
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-slate-900"
                  />
                </div>

                {saveFeedback && (
                  <div
                    className={`p-3.5 rounded-2xl border text-xs sm:text-sm font-medium flex items-center gap-2.5 ${
                      saveFeedback.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    {saveFeedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                    <span>{saveFeedback.text}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="submit"
                    disabled={saving || totalScore < 1}
                    className="inline-flex items-center gap-2 min-h-[48px] px-7 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-extrabold text-sm rounded-2xl shadow-xs transition-colors cursor-pointer"
                  >
                    {saving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>
                      {saving
                        ? 'Menyimpan Penilaian...'
                        : `Simpan Nilai Kalam (${totalScore}/100)`}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
