import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  Mic,
  Play,
  RotateCcw,
  Save,
  Square,
  Volume2,
} from 'lucide-react';
import {
  AbilityTier,
  KalamSubmissionRecord,
  StudentGender,
  StudentProfile,
} from '../../types/elkpd';
import {
  KALAM_RUBRIC_ASPECTS,
  TIER_KALAM_GUIDE,
  getGenderedQuestionText,
  getGenderedSampleAnswer,
  getStructuredKalamSet,
} from '../../data/kalamStructured';
import {
  playArabicFusha,
  playFeedbackTone,
  stopArabicAudio,
  unlockAudioPlayback,
} from '../../utils/arabicSpeech';
import {
  ActiveRecordingSession,
  MicErrorInfo,
  RecordedAudioResult,
  blobToBase64,
  formatDurationClock,
  isVoiceRecordingSupported,
  mapMicError,
  startVoiceRecording,
} from '../../utils/audioRecorder';
import {
  fetchStudentKalamSubmissionsApi,
  submitKalamRecordingsApi,
} from '../../utils/kalamApi';
import { setStudentGenderLocal } from '../../utils/clientStorage';
import { AudioPaceToggle } from '../AudioPaceToggle';

interface StructuredKalamPanelProps {
  student: StudentProfile;
  darsNumber: number;
  tier: AbilityTier;
  context: 'latihan' | 'evaluasi';
  onSubmissionSaved?: (submission: KalamSubmissionRecord) => void;
  onGenderChanged?: (gender: StudentGender) => void;
}

type LocalDraftMap = Partial<Record<1 | 2 | 3 | 4, RecordedAudioResult>>;

export const StructuredKalamPanel: React.FC<StructuredKalamPanelProps> = ({
  student,
  darsNumber,
  tier,
  context,
  onSubmissionSaved,
  onGenderChanged,
}) => {
  const kalamSet = getStructuredKalamSet(darsNumber);
  const tierMeta = TIER_KALAM_GUIDE[tier];
  const tone = tierMeta.cardTone;

  const [gender, setGender] = useState<StudentGender>(student.gender || 'female');
  const [stepIndex, setStepIndex] = useState<number>(0); // 0..3 = Q1..Q4, 4 = Summary & Save
  const [drafts, setDrafts] = useState<LocalDraftMap>({});

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingElapsed, setRecordingElapsed] = useState(0);
  const [micError, setMicError] = useState<MicErrorInfo | null>(null);
  const recorderRef = useRef<ActiveRecordingSession | null>(null);
  const draftsRef = useRef<LocalDraftMap>({});

  // Question TTS audio state
  const [loadingAudioKey, setLoadingAudioKey] = useState<string | null>(null);
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [ttsError, setTtsError] = useState<string>('');

  // Upload & history state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [historyLoading, setHistoryLoading] = useState(false);
  const [attempts, setAttempts] = useState<KalamSubmissionRecord[]>([]);
  const [showNewAttemptForm, setShowNewAttemptForm] = useState(true);

  const recordingSupported = isVoiceRecordingSupported();

  // Keep ref synced for unmount cleanup
  useEffect(() => {
    draftsRef.current = drafts;
  }, [drafts]);

  const cleanupAllDraftUrls = useCallback(() => {
    Object.values(draftsRef.current).forEach((d) => {
      if (d?.objectUrl) {
        try {
          URL.revokeObjectURL(d.objectUrl);
        } catch {
          // Ignore
        }
      }
    });
  }, []);

  // Load saved server attempts for this student + dars + context
  const loadStudentHistory = useCallback(async () => {
    if (!student.studentId) return;
    setHistoryLoading(true);
    const all = await fetchStudentKalamSubmissionsApi(student.studentId);
    const filtered = all.filter(
      (s) => s.darsNumber === kalamSet.darsNumber && s.context === context
    );
    setAttempts(filtered);
    setHistoryLoading(false);
  }, [student.studentId, kalamSet.darsNumber, context]);

  useEffect(() => {
    setGender(student.gender || 'female');
  }, [student.gender]);

  useEffect(() => {
    void loadStudentHistory();
  }, [loadStudentHistory]);

  // Reset active drafts when switching Dars or tier
  useEffect(() => {
    recorderRef.current?.cancel();
    recorderRef.current = null;
    cleanupAllDraftUrls();
    setDrafts({});
    setStepIndex(0);
    setIsRecording(false);
    setRecordingElapsed(0);
    setMicError(null);
    setSubmitError('');
    setSubmitSuccess('');
    setShowNewAttemptForm(true);
    return () => {
      recorderRef.current?.cancel();
      stopArabicAudio();
      cleanupAllDraftUrls();
    };
  }, [darsNumber, tier, context, cleanupAllDraftUrls]);

  const handleToggleGender = (nextGender: StudentGender) => {
    if (isRecording) return;
    setGender(nextGender);
    if (student.studentId) {
      setStudentGenderLocal(student.studentId, nextGender);
    }
    onGenderChanged?.(nextGender);
  };

  const handlePlayArabicPrompt = (key: string, textAr: string) => {
    if (isRecording) return;
    unlockAudioPlayback();
    setTtsError('');
    void playArabicFusha(textAr, {
      tier,
      callbacks: {
        onLoading: () => {
          setLoadingAudioKey(key);
          setPlayingAudioKey(null);
        },
        onStart: () => {
          setLoadingAudioKey((cur) => (cur === key ? null : cur));
          setPlayingAudioKey(key);
        },
        onEnd: () => {
          setLoadingAudioKey((cur) => (cur === key ? null : cur));
          setPlayingAudioKey((cur) => (cur === key ? null : cur));
        },
        onError: (msg) => {
          setLoadingAudioKey((cur) => (cur === key ? null : cur));
          setPlayingAudioKey((cur) => (cur === key ? null : cur));
          setTtsError(msg);
        },
      },
    });
  };

  const handleStopPromptAudio = () => {
    stopArabicAudio();
    setLoadingAudioKey(null);
    setPlayingAudioKey(null);
  };

  const currentQuestion = stepIndex < 4 ? kalamSet.questions[stepIndex] : null;
  const currentQNum = currentQuestion ? currentQuestion.number : null;
  const currentDraft = currentQNum ? drafts[currentQNum] : undefined;

  const handleStartRecord = async () => {
    if (!currentQNum || isRecording) return;
    handleStopPromptAudio();
    setMicError(null);
    setSubmitError('');

    try {
      const session = await startVoiceRecording((elapsed) => {
        setRecordingElapsed(elapsed);
      });
      recorderRef.current = session;
      setIsRecording(true);
    } catch (err) {
      setMicError(mapMicError(err));
      setIsRecording(false);
    }
  };

  const handleStopRecord = async () => {
    if (!currentQNum || !recorderRef.current) return;
    const activeSession = recorderRef.current;
    recorderRef.current = null;
    setIsRecording(false);

    try {
      const result = await activeSession.stop();
      setDrafts((prev) => {
        const old = prev[currentQNum];
        if (old?.objectUrl) {
          try {
            URL.revokeObjectURL(old.objectUrl);
          } catch {
            // Ignore
          }
        }
        return { ...prev, [currentQNum]: result };
      });
      setRecordingElapsed(result.durationSec);
      playFeedbackTone(true);
    } catch (err) {
      setMicError({
        code: 'EMPTY_RECORDING',
        title: 'Rekaman Belum Tersimpan',
        message:
          err instanceof Error
            ? err.message
            : 'Rekaman kosong atau terlalu singkat. Silakan rekam ulang jawabanmu.',
      });
      setRecordingElapsed(0);
    }
  };

  const handleClearCurrentRecording = (qNum: 1 | 2 | 3 | 4) => {
    if (isRecording) return;
    setMicError(null);
    setDrafts((prev) => {
      const old = prev[qNum];
      if (old?.objectUrl) {
        try {
          URL.revokeObjectURL(old.objectUrl);
        } catch {
          // Ignore
        }
      }
      const next = { ...prev };
      delete next[qNum];
      return next;
    });
    setRecordingElapsed(0);
  };

  const recordedCount = ([1, 2, 3, 4] as const).filter((n) => Boolean(drafts[n])).length;
  const allFourRecorded = recordedCount === 4;

  const handleSaveAndNext = () => {
    if (!currentQNum || !drafts[currentQNum] || isRecording) return;
    handleStopPromptAudio();
    setMicError(null);
    setRecordingElapsed(0);
    setStepIndex((prev) => Math.min(4, prev + 1));
  };

  const handleJumpToQuestion = (idx: number) => {
    if (isRecording) return;
    handleStopPromptAudio();
    setMicError(null);
    setRecordingElapsed(0);
    setStepIndex(idx);
  };

  const handleSubmitAllRecordings = async () => {
    if (!allFourRecorded || submitting || isRecording) return;
    setSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');

    try {
      const recordingsPayload = await Promise.all(
        kalamSet.questions.map(async (q) => {
          const rec = drafts[q.number];
          if (!rec) {
            throw new Error(`Rekaman pertanyaan ${q.number} belum tersedia.`);
          }
          const audioBase64 = await blobToBase64(rec.blob);
          return {
            questionNumber: q.number,
            questionAr: getGenderedQuestionText(q, gender),
            translationId: q.translationId,
            mimeType: rec.mimeType,
            durationSec: rec.durationSec,
            audioBase64,
          };
        })
      );

      const res = await submitKalamRecordingsApi({
        studentId: student.studentId,
        fullName: student.fullName,
        className: student.className,
        absenNumber: student.absenNumber,
        gender,
        darsNumber: kalamSet.darsNumber,
        tier,
        context,
        recordings: recordingsPayload,
      });

      if (!res.ok || !res.submission) {
        setSubmitError(res.message);
        setSubmitting(false);
        return;
      }

      const savedSub = res.submission;
      setAttempts((prev) => [savedSub, ...prev]);
      setSubmitSuccess(res.message);
      setShowNewAttemptForm(false);
      playFeedbackTone(true);
      onSubmissionSaved?.(savedSub);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Gagal mengirim rekaman suara ke server.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartNewAttempt = () => {
    if (isRecording) return;
    cleanupAllDraftUrls();
    setDrafts({});
    setStepIndex(0);
    setRecordingElapsed(0);
    setMicError(null);
    setSubmitError('');
    setSubmitSuccess('');
    setShowNewAttemptForm(true);
  };

  const latestAttempt = attempts[0] || null;
  const gradedAttempt = attempts.find((a) => a.status === 'SUDAH_DINILAI' && a.teacherGrade) || null;

  return (
    <div className="space-y-6">
      {/* Header Banner: Activity Title + Short Indonesian Instructions + Gender Selector */}
      <div className={`bg-white border ${tone.border} rounded-3xl p-5 sm:p-7 shadow-2xs space-y-4`}>
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className={`${tone.accentText}`}>
                {tierMeta.badgeId} · <span className="font-arabic text-sm">{tierMeta.badgeAr}</span>
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="text-slate-600">
                {context === 'evaluasi' ? 'Evaluasi Maharah Kalam' : 'Latihan Maharah Kalam'}
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 className="font-arabic text-2xl sm:text-3xl font-bold text-slate-900" dir="rtl" lang="ar">
                الْمُحَادَثَةُ الشَّفَهِيَّةُ
              </h3>
              <span className="text-base sm:text-lg font-extrabold text-slate-800">
                (Percakapan Lisan — {kalamSet.themeId})
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
              {tierMeta.expectationId} Jawablah 4 pertanyaan satu per satu menggunakan rekaman suara,
              dengarkan kembali hasilnya, lalu simpan agar guru dapat mendengarkan dan menilai
              kemampuan berbicaramu.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-2.5 shrink-0">
            <AudioPaceToggle />

            {/* Gender Switcher so Mudzakkar / Muannats is always accurate */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                disabled={isRecording}
                onClick={() => handleToggleGender('female')}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  gender === 'female'
                    ? 'bg-white text-sky-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Perempuan <span className="font-arabic">(مُؤَنَّثٌ)</span>
              </button>
              <button
                type="button"
                disabled={isRecording}
                onClick={() => handleToggleGender('male')}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  gender === 'male'
                    ? 'bg-white text-sky-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Laki-laki <span className="font-arabic">(مُذَكَّرٌ)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Official Teacher Grade Banner if already graded */}
        {gradedAttempt?.teacherGrade && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Award className="w-5 h-5 text-emerald-700 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                    Nilai Resmi Maharah Kalam dari Guru (Percobaan ke-{gradedAttempt.attemptNumber})
                  </p>
                  <p className="text-xs text-emerald-700 mt-0.5">
                    Dinilai pada{' '}
                    {new Date(gradedAttempt.teacherGrade.gradedAt).toLocaleString('id-ID')}
                  </p>
                </div>
              </div>
              <div className="bg-emerald-600 text-white rounded-xl px-4 py-2 text-center shrink-0">
                <span className="block text-[10px] font-semibold uppercase text-emerald-100">
                  Nilai Kalam
                </span>
                <span className="text-2xl font-extrabold tabular-nums">
                  {gradedAttempt.teacherGrade.totalScore}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {KALAM_RUBRIC_ASPECTS.map((asp) => (
                <div
                  key={asp.key}
                  className="bg-white border border-emerald-200 rounded-xl p-2.5 text-center"
                >
                  <p className="font-arabic text-base font-bold text-slate-900" dir="rtl" lang="ar">
                    {asp.ar}
                  </p>
                  <p className="text-[11px] text-slate-600 leading-tight mt-0.5">{asp.id}</p>
                  <p className="text-sm font-extrabold text-emerald-700 tabular-nums mt-1">
                    {gradedAttempt.teacherGrade!.aspects[asp.key]}/{asp.maxScore}
                  </p>
                </div>
              ))}
            </div>

            {gradedAttempt.teacherGrade.notes && (
              <p className="text-xs sm:text-sm text-emerald-950 bg-white border border-emerald-100 rounded-xl p-3">
                <strong>Catatan Guru:</strong> {gradedAttempt.teacherGrade.notes}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Success confirmation banner right after upload */}
      {submitSuccess && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-5 space-y-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm sm:text-base font-extrabold text-emerald-950">
                {submitSuccess}
              </p>
              <p className="text-xs sm:text-sm text-emerald-800">
                Status: <strong>Menunggu Penilaian Guru</strong>. Guru dapat langsung membuka dan
                mendengarkan keempat rekamanmu melalui Dashboard Guru, lalu memberikan nilai pada 5
                aspek berbicara (rentang 1–100).
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleStartNewAttempt}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Kerjakan Ulang (Percobaan Baru)</span>
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE 1-BY-1 STRUCTURED RECORDING FLOW */}
      {showNewAttemptForm && (
        <div className="space-y-5">
          {/* Progress Header: 1/4, 2/4, 3/4, 4/4 */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="font-bold text-slate-800 tabular-nums">
                {stepIndex < 4
                  ? `Progres Pertanyaan: ${stepIndex + 1}/4`
                  : 'Ringkasan 4 Rekaman Jawaban'}
              </span>
              <span className="font-semibold text-slate-600 tabular-nums">
                Terekam: {recordedCount}/4 jawaban
              </span>
            </div>

            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${tone.progressBar}`}
                style={{ width: `${(recordedCount / 4) * 100}%` }}
              />
            </div>

            <div className="grid grid-cols-5 gap-2">
              {kalamSet.questions.map((q, idx) => {
                const isDone = Boolean(drafts[q.number]);
                const isActive = stepIndex === idx;
                return (
                  <button
                    key={q.number}
                    type="button"
                    disabled={isRecording}
                    onClick={() => handleJumpToQuestion(idx)}
                    className={`min-h-[44px] px-2 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer tabular-nums flex items-center justify-center gap-1 ${
                      isActive
                        ? `${tone.buttonBg} text-white border-transparent shadow-2xs`
                        : isDone
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {isDone && !isActive && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                    <span>{q.number}/4</span>
                  </button>
                );
              })}

              <button
                type="button"
                disabled={isRecording || !allFourRecorded}
                onClick={() => handleJumpToQuestion(4)}
                className={`min-h-[44px] px-2 py-2 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                  stepIndex === 4
                    ? `${tone.buttonBg} text-white border-transparent shadow-2xs cursor-pointer`
                    : allFourRecorded
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100 cursor-pointer'
                      : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Save className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Kirim</span>
              </button>
            </div>
          </div>

          {!recordingSupported && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3 text-xs sm:text-sm text-rose-900">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Browser Belum Mendukung Perekaman Suara</p>
                <p className="mt-0.5">
                  Buka halaman ini menggunakan Google Chrome (Android/Laptop) atau Safari (iPhone/iPad)
                  versi terbaru melalui alamat HTTPS agar fitur rekaman suara dapat berjalan.
                </p>
              </div>
            </div>
          )}

          {/* SINGLE QUESTION CARD (stepIndex 0..3) */}
          {currentQuestion && currentQNum && (
            <div
              className={`bg-white border-2 ${tone.border} rounded-3xl overflow-hidden shadow-xs`}
            >
              {/* Card Top Strip */}
              <div
                className={`${tone.headerBg} border-b ${tone.border} px-5 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-9 h-9 rounded-xl ${tone.buttonBg} text-white font-extrabold text-sm flex items-center justify-center tabular-nums shrink-0`}
                  >
                    {currentQNum}/4
                  </span>
                  <div>
                    <p
                      className={`font-arabic text-xl sm:text-2xl font-bold ${tone.accentText}`}
                      dir="rtl"
                      lang="ar"
                    >
                      {currentQuestion.numberLabelAr}
                    </p>
                    <p className="text-xs font-semibold text-slate-600">
                      {currentQuestion.guidanceByTier[tier].sentenceTargetId}
                    </p>
                  </div>
                </div>

                {/* Audio Button to Listen to Question Pronunciation */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isRecording}
                    onClick={() =>
                      handlePlayArabicPrompt(
                        `q-${currentQNum}`,
                        getGenderedQuestionText(currentQuestion, gender)
                      )
                    }
                    className={`inline-flex items-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white transition-colors cursor-pointer disabled:opacity-50 ${
                      playingAudioKey === `q-${currentQNum}` ||
                      loadingAudioKey === `q-${currentQNum}`
                        ? 'bg-amber-500 hover:bg-amber-600'
                        : `${tone.buttonBg} ${tone.buttonHover}`
                    }`}
                  >
                    {loadingAudioKey === `q-${currentQNum}` ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                    <span>
                      {loadingAudioKey === `q-${currentQNum}`
                        ? 'Memuat Audio...'
                        : playingAudioKey === `q-${currentQNum}`
                          ? 'Sedang Memutar...'
                          : 'Dengarkan Pertanyaan'}
                    </span>
                  </button>

                  {playingAudioKey === `q-${currentQNum}` && (
                    <button
                      type="button"
                      onClick={handleStopPromptAudio}
                      className="inline-flex items-center gap-1 min-h-[48px] px-3.5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5" />
                      <span>Stop</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 sm:p-8 space-y-6">
                {ttsError && (
                  <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{ttsError}</span>
                  </div>
                )}

                {/* Arabic Question + Indonesian Translation */}
                <div className={`${tone.bg} border ${tone.border} rounded-2xl p-5 sm:p-7 space-y-3`}>
                  <p
                    className="font-arabic text-3xl sm:text-4xl font-bold text-slate-900 leading-[2.2] text-right break-words"
                    dir="rtl"
                    lang="ar"
                  >
                    {getGenderedQuestionText(currentQuestion, gender)}
                  </p>
                  <div className="pt-2 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm sm:text-base font-semibold text-slate-700">
                      Arti: <span className="text-slate-900">{currentQuestion.translationId}</span>
                    </p>
                  </div>
                </div>

                {/* Tier-Specific Guidance Box */}
                {(() => {
                  const guidance = currentQuestion.guidanceByTier[tier];
                  const sampleAr = getGenderedSampleAnswer(guidance, gender);
                  return (
                    <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
                      <div className="space-y-1">
                        <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                          Panduan Menjawab ({tier})
                        </p>
                        <p className="text-sm font-medium text-slate-800 leading-relaxed">
                          {guidance.instructionId}
                        </p>
                      </div>

                      {/* Helper Vocabulary for LOW and MIDDLE */}
                      {guidance.helperVocab && guidance.helperVocab.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-slate-700">
                            Kosakata Bantu (ketuk untuk mendengar pelafalan):
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                            {guidance.helperVocab.map((v) => (
                              <button
                                key={v.ar}
                                type="button"
                                disabled={isRecording}
                                onClick={() => handlePlayArabicPrompt(`vocab-${v.ar}`, v.ar)}
                                className="min-h-[48px] bg-white hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-xl px-3.5 py-2 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer disabled:opacity-50"
                              >
                                <span className="text-xs text-slate-600 font-medium">{v.id}</span>
                                <span
                                  className="font-arabic text-lg font-bold text-slate-900 shrink-0"
                                  dir="rtl"
                                  lang="ar"
                                >
                                  {v.ar}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Simple Example Answer ONLY for LOW */}
                      {sampleAr && (
                        <div className="bg-white border border-sky-200 rounded-xl p-4 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-bold text-sky-800">
                              Contoh Jawaban Sederhana:
                            </p>
                            <button
                              type="button"
                              disabled={isRecording}
                              onClick={() => handlePlayArabicPrompt(`sample-${currentQNum}`, sampleAr)}
                              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>Dengar Contoh</span>
                            </button>
                          </div>
                          <p
                            className="font-arabic text-2xl font-bold text-slate-900 text-right leading-[2.1]"
                            dir="rtl"
                            lang="ar"
                          >
                            {sampleAr}
                          </p>
                          {guidance.sampleAnswerId && (
                            <p className="text-xs text-slate-600">{guidance.sampleAnswerId}</p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Mic Permission / Recording Error Box */}
                {micError && (
                  <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 sm:p-5 space-y-2 text-rose-950">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-sm font-bold">{micError.title}</p>
                        <p className="text-xs sm:text-sm text-rose-800">{micError.message}</p>
                      </div>
                    </div>
                    {micError.steps && micError.steps.length > 0 && (
                      <ul className="pl-7 space-y-1 text-xs text-rose-900 list-disc">
                        {micError.steps.map((st) => (
                          <li key={st}>{st}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {/* BIG MOBILE-FRIENDLY VOICE RECORDER DECK */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
                  {/* State A: Currently Recording */}
                  {isRecording && (
                    <div className="flex flex-col items-center text-center space-y-4 py-2">
                      <div className="inline-flex items-center gap-2.5 px-4 py-2 bg-rose-100 border border-rose-300 rounded-xl text-rose-900 font-bold text-sm">
                        <span className="w-3 h-3 rounded-full bg-rose-600 animate-pulse" />
                        <span>Sedang Merekam Jawaban...</span>
                      </div>

                      <div className="flex items-center gap-2 text-3xl sm:text-4xl font-extrabold text-slate-900 tabular-nums">
                        <Clock className="w-6 h-6 text-rose-600" />
                        <span>{formatDurationClock(recordingElapsed)}</span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600">
                        Ucapkan jawaban bahasa Arabmu dengan suara jelas, lalu tekan tombol di bawah.
                      </p>

                      <button
                        type="button"
                        onClick={handleStopRecord}
                        className="w-full sm:w-auto min-w-[240px] min-h-[56px] px-8 py-4 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-base rounded-2xl shadow-sm transition-colors inline-flex items-center justify-center gap-3 cursor-pointer"
                      >
                        <Square className="w-5 h-5 fill-current" />
                        <span>Berhenti Merekam</span>
                      </button>
                    </div>
                  )}

                  {/* State B: Not Recording & No Recording Yet */}
                  {!isRecording && !currentDraft && (
                    <div className="flex flex-col items-center text-center space-y-4 py-2">
                      <div className="w-16 h-16 rounded-2xl bg-white border-2 border-slate-200 flex items-center justify-center text-slate-700 shadow-2xs">
                        <Mic className="w-8 h-8 text-rose-600" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm sm:text-base font-bold text-slate-900">
                          Siap Merekam Jawaban Pertanyaan {currentQNum}?
                        </p>
                        <p className="text-xs sm:text-sm text-slate-600">
                          Tekan tombol di bawah, izinkan akses mikrofon jika diminta, lalu ucapkan
                          jawabanmu dalam bahasa Arab.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!recordingSupported}
                        onClick={handleStartRecord}
                        className="w-full sm:w-auto min-w-[260px] min-h-[56px] px-8 py-4 bg-rose-600 hover:bg-rose-700 disabled:bg-slate-300 text-white font-extrabold text-base rounded-2xl shadow-sm transition-all active:scale-[0.99] inline-flex items-center justify-center gap-3 cursor-pointer"
                      >
                        <Mic className="w-5 h-5" />
                        <span>Mulai Merekam</span>
                      </button>
                    </div>
                  )}

                  {/* State C: Recorded Answer Ready for Playback / Re-record / Save & Next */}
                  {!isRecording && currentDraft && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800">
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          <span>Rekaman Jawaban {currentQNum} Siap Didengarkan</span>
                        </div>
                        <span className="text-xs font-bold text-slate-600 tabular-nums">
                          Durasi: {formatDurationClock(currentDraft.durationSec)} (
                          {Math.max(1, Math.round(currentDraft.sizeBytes / 1024))} KB)
                        </span>
                      </div>

                      <div className="bg-white border border-emerald-200 rounded-2xl p-4 space-y-2">
                        <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                          <Play className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Dengarkan Hasil Rekaman:</span>
                        </p>
                        <audio
                          key={currentDraft.objectUrl}
                          controls
                          playsInline
                          preload="metadata"
                          src={currentDraft.objectUrl}
                          className="w-full h-11"
                        />
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => handleClearCurrentRecording(currentQNum)}
                          className="min-h-[50px] px-5 py-3 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          <span>Rekam Ulang</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleSaveAndNext}
                          className={`min-h-[52px] px-7 py-3.5 ${tone.buttonBg} ${tone.buttonHover} text-white rounded-2xl text-sm sm:text-base font-extrabold shadow-xs inline-flex items-center justify-center gap-2 cursor-pointer`}
                        >
                          <span>
                            {currentQNum < 4
                              ? 'Simpan & Lanjut ke Pertanyaan Berikutnya'
                              : 'Simpan & Lihat Semua Rekaman'}
                          </span>
                          <ArrowRight className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Previous / Next Navigation Helper */}
                {stepIndex > 0 && !isRecording && (
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => handleJumpToQuestion(stepIndex - 1)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Kembali ke Pertanyaan {stepIndex}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SUMMARY & FINAL UPLOAD SCREEN (stepIndex === 4) */}
          {stepIndex === 4 && (
            <div className="bg-white border-2 border-emerald-200 rounded-3xl p-5 sm:p-8 shadow-xs space-y-6">
              <div className="space-y-1">
                <p className="font-arabic text-2xl font-bold text-emerald-900" dir="rtl" lang="ar">
                  مُرَاجَعَةُ التَّسْجِيلَاتِ الْأَرْبَعَةِ
                </p>
                <h4 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  Ringkasan Seluruh Rekaman Jawaban (4/4)
                </h4>
                <p className="text-sm text-slate-600">
                  Dengarkan kembali keempat rekamanmu di bawah ini. Jika sudah yakin, tekan{' '}
                  <strong>Simpan &amp; Selesai</strong> agar seluruh rekaman tersimpan di server dan
                  dapat dinilai oleh guru.
                </p>
              </div>

              {submitError && (
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center gap-3 text-xs sm:text-sm text-rose-900">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="space-y-4">
                {kalamSet.questions.map((q, idx) => {
                  const rec = drafts[q.number];
                  return (
                    <div
                      key={q.number}
                      className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1 flex-1 min-w-[200px]">
                          <p className="text-xs font-extrabold text-slate-500">
                            Pertanyaan {q.number}/4 ·{' '}
                            <span className="font-arabic text-sm text-slate-700">
                              {q.numberLabelAr}
                            </span>
                          </p>
                          <p
                            className="font-arabic text-2xl font-bold text-slate-900 text-right leading-[2]"
                            dir="rtl"
                            lang="ar"
                          >
                            {getGenderedQuestionText(q, gender)}
                          </p>
                          <p className="text-xs text-slate-600">{q.translationId}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleJumpToQuestion(idx)}
                          className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 bg-white hover:bg-sky-50 text-sky-800 border border-sky-200 rounded-xl text-xs font-bold cursor-pointer shrink-0"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Rekam Ulang</span>
                        </button>
                      </div>

                      {rec ? (
                        <div className="bg-white border border-emerald-200 rounded-xl p-3 space-y-1.5">
                          <p className="text-[11px] font-bold text-emerald-800 tabular-nums">
                            Durasi rekaman: {formatDurationClock(rec.durationSec)}
                          </p>
                          <audio
                            key={rec.objectUrl}
                            controls
                            playsInline
                            preload="metadata"
                            src={rec.objectUrl}
                            className="w-full h-10"
                          />
                        </div>
                      ) : (
                        <p className="text-xs font-bold text-rose-700">
                          Rekaman pertanyaan ini belum tersedia.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleJumpToQuestion(3)}
                  className="min-h-[50px] px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali ke Pertanyaan 4</span>
                </button>

                <button
                  type="button"
                  disabled={!allFourRecorded || submitting}
                  onClick={handleSubmitAllRecordings}
                  className="min-h-[56px] px-8 py-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-2xl text-sm sm:text-base font-extrabold shadow-sm inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Save className="w-5 h-5" />
                  )}
                  <span>{submitting ? 'Menyimpan 4 Rekaman...' : 'Simpan & Selesai'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SAVED ATTEMPT HISTORY (Server-Persisted — Never Overwrites Earlier Attempts) */}
      {(historyLoading || attempts.length > 0) && (
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-sky-700" />
              <h4 className="text-base font-bold text-slate-900">
                Riwayat Rekaman Tersimpan ({attempts.length} Percobaan)
              </h4>
            </div>
            {!showNewAttemptForm && (
              <button
                type="button"
                onClick={handleStartNewAttempt}
                className={`min-h-[44px] px-4 py-2 ${tone.buttonBg} ${tone.buttonHover} text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer`}
              >
                <Mic className="w-4 h-4" />
                <span>Mulai Percobaan Baru</span>
              </button>
            )}
          </div>

          {historyLoading ? (
            <div className="flex items-center gap-2 text-xs text-slate-500 py-3">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Memuat riwayat rekaman dari server...</span>
            </div>
          ) : (
            <div className="space-y-4">
              {attempts.map((att) => (
                <div
                  key={att.id}
                  className={`rounded-2xl border p-4 space-y-3 ${
                    att.id === latestAttempt?.id
                      ? 'bg-sky-50/40 border-sky-200'
                      : 'bg-slate-50/60 border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-slate-900 tabular-nums">
                        Percobaan ke-{att.attemptNumber} ·{' '}
                        <span className="font-normal text-slate-600 text-xs">
                          {new Date(att.submittedAt).toLocaleString('id-ID')}
                        </span>
                      </p>
                      <p className="text-xs text-slate-600">
                        Level {att.tier} · {att.gender === 'male' ? 'Laki-laki' : 'Perempuan'}
                      </p>
                    </div>

                    {att.status === 'SUDAH_DINILAI' && att.teacherGrade ? (
                      <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-extrabold tabular-nums">
                        Dinilai Guru: {att.teacherGrade.totalScore}/100
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold">
                        Menunggu Penilaian Guru
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {att.recordings.map((rec) => (
                      <div
                        key={`${att.id}-q${rec.questionNumber}`}
                        className="bg-white border border-slate-200 rounded-xl p-3 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-bold text-slate-500 tabular-nums shrink-0">
                            No. {rec.questionNumber}
                          </span>
                          <p
                            className="font-arabic text-base font-bold text-slate-900 text-right leading-relaxed"
                            dir="rtl"
                            lang="ar"
                          >
                            {rec.questionAr}
                          </p>
                        </div>
                        <audio
                          controls
                          playsInline
                          preload="none"
                          src={rec.audioUrl}
                          className="w-full h-9"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
