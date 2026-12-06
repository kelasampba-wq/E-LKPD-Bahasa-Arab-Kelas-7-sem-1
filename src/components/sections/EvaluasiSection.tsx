import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Headphones,
  Loader2,
  MessageCircle,
  Pause,
  PenTool,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  AbilityTier,
  DarsProgressRecord,
  EvaluasiContent,
  EvaluationQuestionReview,
  EvaluationResult,
  EvaluationStatus,
  KalamSubmissionRecord,
  KitabahTask,
  MahfudzatContent,
  StudentGender,
  StudentProfile,
} from '../../types/elkpd';
import {
  normalizeArabic,
  normalizeArabicStrictLetters,
  pauseArabicAudio,
  playArabicFusha,
  playFeedbackTone,
  resumeArabicAudio,
  stopArabicAudio,
} from '../../utils/arabicSpeech';
import { ArabicKeyboard } from '../ArabicKeyboard';
import { MahfudzatSection } from './MahfudzatSection';
import { AudioPaceToggle } from '../AudioPaceToggle';
import { StructuredKalamPanel } from './StructuredKalamPanel';
import {
  EMPTY_QIRAAH_ANSWERS,
  QiraahAnswerState,
  QiraahInteractiveBody,
  getArabicOptionLetter,
  getQiraahProgress,
  gradeQiraahContent,
} from './QiraahInteractiveBody';

interface EvaluasiSectionProps {
  student: StudentProfile;
  darsNumber: number;
  darsTitleId: string;
  tier: AbilityTier;
  evaluasi: EvaluasiContent;
  mahfudzat: MahfudzatContent;
  existingResult?: EvaluationResult;
  hasNextDars: boolean;
  onSaveEvaluation: (
    result: EvaluationResult
  ) => Promise<{ ok: boolean; message: string; record?: DarsProgressRecord }>;
  onGoToNextDars: () => void;
  onGoToRapor: () => void;
  onGenderChanged?: (gender: StudentGender) => void;
}

type EvalTabKey = 'istima' | 'qiraah' | 'kalam' | 'kitabah';

function gradeKitabahEvalTask(
  task: KitabahTask,
  rawText: string,
  tier: AbilityTier
): { score: number; feedback: string } {
  const trimmed = rawText.trim();
  const normStudent = normalizeArabic(trimmed, true);
  const normStrict = normalizeArabicStrictLetters(trimmed);
  const hasArabic = /[\u0600-\u06FF]/.test(trimmed);
  const words = normStudent.split(' ').filter(Boolean);
  const helpers = task.helperVocabAr || [];
  const matchedHelpers = helpers.filter((h) =>
    normStudent.includes(normalizeArabic(h, true))
  ).length;

  if (trimmed.length < 2) {
    return { score: 0, feedback: 'Belum dijawab.' };
  }

  if (tier === 'LOW') {
    const matchedExact = (task.expectedAnswersAr || []).some((exp) => {
      const nExp = normalizeArabic(exp, true);
      return (
        normStudent === nExp ||
        normStudent.includes(nExp) ||
        normStrict === normalizeArabicStrictLetters(exp)
      );
    });
    if (matchedExact) {
      return {
        score: 100,
        feedback: 'Sempurna! Tulisan Arabmu tepat (dengan/tanpa harakat diterima).',
      };
    }
    if (hasArabic && matchedHelpers >= 1 && words.length >= 2) {
      return {
        score: 88,
        feedback: 'Bagus! Kalimat memuat kosakata bantu dan struktur yang bermakna.',
      };
    }
    if (hasArabic && words.length >= 2) {
      return {
        score: 76,
        feedback: 'Cukup baik. Gunakan kosakata bantu agar kalimat lebih lengkap.',
      };
    }
    return {
      score: 62,
      feedback: 'Sudah mencoba menjawab. Gunakan huruf Arab agar skor maksimal.',
    };
  }

  const targetWords = tier === 'HIGH' ? 8 : 5;
  if (hasArabic && words.length >= targetWords && (helpers.length === 0 || matchedHelpers >= 1)) {
    return {
      score: 94,
      feedback: 'Sangat baik! Kalimat Arab tersusun rapi dan sesuai instruksi.',
    };
  }
  if (hasArabic && words.length >= Math.max(2, Math.floor(targetWords / 2))) {
    return {
      score: 84,
      feedback: 'Bagus! Penulisan huruf Arab sudah baik; lengkapi sesuai contoh.',
    };
  }
  if (hasArabic) {
    return {
      score: 74,
      feedback: 'Cukup baik. Tambahkan beberapa kata Arab lagi sesuai instruksi.',
    };
  }
  return {
    score: 60,
    feedback: 'Gunakan huruf Arab untuk menjawab tugas menulis.',
  };
}

export const EvaluasiSection: React.FC<EvaluasiSectionProps> = ({
  student,
  darsNumber,
  darsTitleId,
  tier,
  evaluasi,
  mahfudzat,
  existingResult,
  hasNextDars,
  onSaveEvaluation,
  onGoToNextDars,
  onGoToRapor,
  onGenderChanged,
}) => {
  const [activeTab, setActiveTab] = useState<EvalTabKey>('istima');
  const [submitted, setSubmitted] = useState<boolean>(Boolean(existingResult?.completed));
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string>('');

  // Tab 1: Istima' (10 Audio MCQs, pure Arabic question & choices)
  const [istimaAnswers, setIstimaAnswers] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    if (existingResult?.userAnswers) {
      evaluasi.istimaQuestions.forEach((q) => {
        if (existingResult.userAnswers[q.id]) init[q.id] = existingResult.userAnswers[q.id];
      });
    }
    return init;
  });

  // Tab 2: Qira'ah (1 Paragraph No Audio + 5 MCQs + 3 Image-to-Mufradat)
  const [qiraahAnswers, setQiraahAnswers] = useState<QiraahAnswerState>(() => {
    const init: QiraahAnswerState = {
      mcq: {},
      imageMatch: {},
    };
    if (existingResult?.userAnswers) {
      evaluasi.qiraah.mcqQuestions.forEach((q) => {
        if (existingResult.userAnswers[q.id]) {
          init.mcq[q.id] = existingResult.userAnswers[q.id];
        }
      });
      evaluasi.qiraah.imageMatchQuestions.forEach((q) => {
        if (existingResult.userAnswers[q.id]) {
          init.imageMatch[q.id] = existingResult.userAnswers[q.id];
        }
      });
    }
    return init;
  });

  // Tab 3: Kalam (Structured 4-Question Oral Recording — No AI, Teacher-Graded)
  const [savedKalamSub, setSavedKalamSub] = useState<KalamSubmissionRecord | null>(null);

  // Tab 4: Kitabah
  const [kitabahInputs, setKitabahInputs] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    if (existingResult?.kitabahResponses) {
      Object.entries(existingResult.kitabahResponses).forEach(([taskId, val]) => {
        init[taskId] = val.textAr || '';
      });
    }
    return init;
  });
  const [activeKitabahTaskId, setActiveKitabahTaskId] = useState<string>(
    evaluasi.kitabahTasks[0]?.id || ''
  );

  // Istima' Audio Playback State
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [audioPaused, setAudioPaused] = useState(false);
  const [audioError, setAudioError] = useState<{
    id: string;
    textAr: string;
    rate?: number;
    message: string;
  } | null>(null);

  useEffect(() => {
    setSubmitted(Boolean(existingResult?.completed));
    setActiveKitabahTaskId(evaluasi.kitabahTasks[0]?.id || '');
    setLoadingAudioId(null);
    setPlayingAudioId(null);
    setAudioPaused(false);
    setAudioError(null);
    return () => stopArabicAudio();
  }, [darsNumber, tier, evaluasi, existingResult?.completed]);

  const kalamTotalQuestions = 4;

  // Completion Counters
  const istimaAnsweredCount = evaluasi.istimaQuestions.filter((q) =>
    Boolean(istimaAnswers[q.id])
  ).length;
  const { answeredCount: qiraahAnsweredCount, totalCount: qiraahTotalCount } = getQiraahProgress(
    evaluasi.qiraah,
    qiraahAnswers
  );
  const hasKalamSubmitted = Boolean(savedKalamSub || existingResult?.kalamSubmissionId);
  const kalamDoneCount = hasKalamSubmitted ? 4 : 0;
  const kitabahAnsweredCount = evaluasi.kitabahTasks.filter(
    (t) => (kitabahInputs[t.id] || '').trim().length >= 2
  ).length;

  const totalAllItems =
    evaluasi.istimaQuestions.length + qiraahTotalCount + 1 + evaluasi.kitabahTasks.length;
  const totalAnsweredCount =
    istimaAnsweredCount +
    qiraahAnsweredCount +
    (hasKalamSubmitted ? 1 : 0) +
    kitabahAnsweredCount;
  const totalUnansweredCount = Math.max(0, totalAllItems - totalAnsweredCount);

  // Istima' audio helpers
  const handlePlayIstimaAudio = (audioId: string, textAr: string, rate?: number) => {
    setAudioPaused(false);
    setAudioError(null);
    void playArabicFusha(textAr, {
      tier,
      rate,
      callbacks: {
        onLoading: () => {
          setLoadingAudioId(audioId);
          setPlayingAudioId(null);
        },
        onStart: () => {
          setLoadingAudioId((cur) => (cur === audioId ? null : cur));
          setPlayingAudioId(audioId);
        },
        onEnd: () => {
          setLoadingAudioId((cur) => (cur === audioId ? null : cur));
          setPlayingAudioId((cur) => (cur === audioId ? null : cur));
          setAudioPaused(false);
        },
        onError: (message) => {
          setLoadingAudioId((cur) => (cur === audioId ? null : cur));
          setPlayingAudioId((cur) => (cur === audioId ? null : cur));
          setAudioPaused(false);
          setAudioError({ id: audioId, textAr, rate, message });
        },
      },
    });
  };

  const handlePauseOrResume = () => {
    if (!playingAudioId) return;
    if (audioPaused) {
      resumeArabicAudio();
      setAudioPaused(false);
    } else {
      pauseArabicAudio();
      setAudioPaused(true);
    }
  };

  const handleStopAudio = () => {
    stopArabicAudio();
    setLoadingAudioId(null);
    setPlayingAudioId(null);
    setAudioPaused(false);
  };

  // Kitabah virtual keyboard
  const handleInsertChar = (ch: string) => {
    if (!activeKitabahTaskId || submitted) return;
    setKitabahInputs((prev) => ({
      ...prev,
      [activeKitabahTaskId]: (prev[activeKitabahTaskId] || '') + ch,
    }));
  };

  const handleBackspace = () => {
    if (!activeKitabahTaskId || submitted) return;
    setKitabahInputs((prev) => ({
      ...prev,
      [activeKitabahTaskId]: (prev[activeKitabahTaskId] || '').slice(0, -1),
    }));
  };

  const handleClearActiveKitabah = () => {
    if (!activeKitabahTaskId || submitted) return;
    setKitabahInputs((prev) => ({ ...prev, [activeKitabahTaskId]: '' }));
  };

  // Save Evaluation (Full or Partial)
  const handleSaveAndFinish = async () => {
    if (saving) return;
    stopArabicAudio();
    setSaving(true);
    setSaveMessage('');

    const reviews: EvaluationQuestionReview[] = [];
    const userAnswersMap: Record<string, string> = {};
    let qCounter = 0;

    // 1. Istima' (10 Audio MCQs)
    let istimaCorrect = 0;
    evaluasi.istimaQuestions.forEach((q) => {
      qCounter += 1;
      const picked = istimaAnswers[q.id];
      const isAnswered = Boolean(picked);
      const isCorrect = isAnswered && picked === q.correctAnswer;
      if (isCorrect) istimaCorrect += 1;
      if (picked) userAnswersMap[q.id] = picked;

      const pickedText = q.options.find((o) => o.id === picked)?.textAr || 'Belum dijawab';
      const correctText =
        q.options.find((o) => o.id === q.correctAnswer)?.textAr || q.correctAnswer;

      reviews.push({
        questionNumber: qCounter,
        maharah: 'istima',
        prompt: `Soal Menyimak Audio #${q.number}`,
        studentAnswer: pickedText,
        correctAnswer: correctText,
        isCorrect,
        isAnswered,
        explanation: q.explanation,
      });
    });
    const istimaScore = Math.round(
      (istimaCorrect / Math.max(1, evaluasi.istimaQuestions.length)) * 100
    );

    // 2. Qira'ah (1 Paragraph No Audio + 5 MCQs + 3 Image-to-Mufradat = 8 items)
    const gradedQiraah = gradeQiraahContent(evaluasi.qiraah, qiraahAnswers);
    gradedQiraah.items.forEach((item) => {
      qCounter += 1;
      const rawPicked = qiraahAnswers.mcq[item.id] || qiraahAnswers.imageMatch[item.id];
      if (rawPicked) userAnswersMap[item.id] = rawPicked;

      reviews.push({
        questionNumber: qCounter,
        maharah: 'qiraah',
        prompt: item.promptText,
        studentAnswer: item.studentAnswerText,
        correctAnswer: item.correctAnswerText,
        isCorrect: item.isCorrect,
        isAnswered: item.isAnswered,
        explanation: item.explanation,
      });
    });
    const qiraahScore = gradedQiraah.score;

    // 3. Kalam (Structured 4-Question Voice Recording — Teacher-Graded, NEVER fabricated)
    qCounter += 1;
    const activeKalamSubId = savedKalamSub?.id || existingResult?.kalamSubmissionId;
    const teacherGradedKalamScore =
      savedKalamSub?.teacherGrade?.totalScore ??
      (existingResult && !existingResult.kalamPendingTeacherGrade && existingResult.kalamScore > 0
        ? existingResult.kalamScore
        : 0);
    const isKalamRecorded = Boolean(activeKalamSubId);
    const isKalamTeacherGraded = teacherGradedKalamScore > 0;
    const isKalamPendingTeacher = isKalamRecorded && !isKalamTeacherGraded;
    const kalamScore = isKalamTeacherGraded ? teacherGradedKalamScore : 0;

    reviews.push({
      questionNumber: qCounter,
      maharah: 'kalam',
      prompt: 'Percakapan Lisan Terstruktur (الْمُحَادَثَةُ الشَّفَهِيَّةُ — 4 Pertanyaan Suara)',
      studentAnswer: isKalamRecorded
        ? `4 rekaman jawaban tersimpan${savedKalamSub ? ` (Percobaan ke-${savedKalamSub.attemptNumber})` : ''}`
        : 'Belum merekam 4 jawaban suara',
      correctAnswer: 'Dinilai langsung oleh guru pada 5 aspek (الطلاقة، النطق، المفردات، التركيب، فهم المعنى)',
      isCorrect: isKalamTeacherGraded ? kalamScore >= 60 : isKalamRecorded,
      isAnswered: isKalamRecorded,
      explanation: isKalamTeacherGraded
        ? `Nilai resmi Maharah Kalam dari guru: ${kalamScore}/100.`
        : isKalamRecorded
          ? '4 rekaman suara sudah tersimpan di server dan sedang menunggu penilaian guru di Dashboard Guru.'
          : 'Silakan buka tab Kalam dan selesaikan 4 rekaman jawaban suara terlebih dahulu.',
    });

    // 4. Kitabah
    const kitabahResponses: Record<string, { textAr: string; score: number; feedback: string }> = {};
    let kitabahSum = 0;
    evaluasi.kitabahTasks.forEach((task, idx) => {
      qCounter += 1;
      const rawText = (kitabahInputs[task.id] || '').trim();
      const isAnswered = rawText.length >= 2;
      const graded = gradeKitabahEvalTask(task, rawText, tier);

      kitabahSum += graded.score;
      kitabahResponses[task.id] = {
        textAr: rawText,
        score: graded.score,
        feedback: graded.feedback,
      };

      reviews.push({
        questionNumber: qCounter,
        maharah: 'kitabah',
        prompt: `Menulis ${idx + 1}: ${task.instruction}`,
        studentAnswer: isAnswered ? rawText : 'Belum dijawab',
        correctAnswer:
          task.exampleAr || (task.expectedAnswersAr?.[0] ?? 'Kalimat Arab sesuai instruksi'),
        isCorrect: isAnswered && graded.score >= 60,
        isAnswered,
        explanation: `${graded.feedback} (Skor tugas: ${graded.score}/100)`,
      });
    });
    const kitabahScore = Math.round(kitabahSum / Math.max(1, evaluasi.kitabahTasks.length));

    // When Kalam is waiting for teacher grading, compute interim average from the 3 auto-graded skills so student isn't penalized with a fake 0
    const overallScore = isKalamPendingTeacher
      ? Math.round((istimaScore + qiraahScore + kitabahScore) / 3)
      : Math.round((istimaScore + qiraahScore + kalamScore + kitabahScore) / 4);
    const totalObjective = reviews.length;
    const unansweredCount = reviews.filter((r) => !r.isAnswered).length;
    const answeredCount = totalObjective - unansweredCount;
    const correctCount = reviews.filter((r) => r.isAnswered && r.isCorrect).length;
    const wrongCount = Math.max(0, answeredCount - correctCount);
    const evalStatus: EvaluationStatus = unansweredCount === 0 ? 'SELESAI' : 'PARSIAL';

    const resultPayload: EvaluationResult = {
      completed: true,
      status: evalStatus,
      attemptNumber: (existingResult?.attemptNumber || 0) + 1,
      istimaScore,
      qiraahScore,
      kalamScore,
      kitabahScore,
      correctCount,
      wrongCount,
      unansweredCount,
      answeredCount,
      totalObjective,
      score: overallScore,
      userAnswers: userAnswersMap,
      kalamPendingTeacherGrade: isKalamPendingTeacher,
      kalamSubmissionId: activeKalamSubId,
      kitabahResponses,
      reviews,
      completedAt: new Date().toISOString(),
    };

    const saveRes = await onSaveEvaluation(resultPayload);
    setSaving(false);
    setSubmitted(true);
    setSaveMessage(saveRes.message);
    playFeedbackTone(overallScore >= 70);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetake = () => {
    setSubmitted(false);
    setSaveMessage('');
    setActiveTab('istima');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearAllAnswers = () => {
    setIstimaAnswers({});
    setQiraahAnswers(EMPTY_QIRAAH_ANSWERS);
    setSavedKalamSub(null);
    setKitabahInputs({});
  };

  // POST-SAVE REVIEW + MAHFUDZAT VIEW
  if (submitted && existingResult) {
    const isPartial = existingResult.status === 'PARSIAL' || existingResult.unansweredCount > 0;
    const reviews = existingResult.reviews || [];

    return (
      <div className="space-y-6">
        {saveMessage && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 text-emerald-950 text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{saveMessage}</span>
          </div>
        )}

        <div className="bg-white border border-sky-200 rounded-3xl p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span
                  className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                    isPartial
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                  }`}
                >
                  Status: {existingResult.status}
                </span>
                <span className="px-3 py-1 rounded-lg text-xs font-bold bg-sky-50 text-sky-800 border border-sky-200 tabular-nums">
                  Percobaan Ke-{existingResult.attemptNumber || 1}
                </span>
              </div>
              <p className="font-arabic text-2xl font-bold text-sky-900" dir="rtl" lang="ar">
                نَتِيجَةُ التَّقْيِيمِ النِّهَائِيِّ
              </p>
              <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                Hasil Evaluasi 4 Maharah — Dars {darsNumber}: {darsTitleId} ({tier})
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {student.fullName} · Kelas {student.className} · Absen {student.absenNumber}
              </p>
            </div>

            <div className="bg-sky-600 text-white rounded-2xl px-6 py-4 text-center shrink-0">
              <p className="text-xs font-medium text-sky-100">Nilai Rata-rata Evaluasi</p>
              <p className="text-3xl font-extrabold tabular-nums">{existingResult.score}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                label: "Istima'",
                score: existingResult.istimaScore,
                tone: 'bg-sky-50 border-sky-200 text-sky-900',
              },
              {
                label: "Qira'ah",
                score: existingResult.qiraahScore,
                tone: 'bg-amber-50 border-amber-200 text-amber-900',
              },
              {
                label: 'Kalam',
                score: existingResult.kalamPendingTeacherGrade
                  ? 'Menunggu Guru'
                  : existingResult.kalamScore,
                tone: 'bg-emerald-50 border-emerald-200 text-emerald-900',
              },
              {
                label: 'Kitabah',
                score: existingResult.kitabahScore,
                tone: 'bg-indigo-50 border-indigo-200 text-indigo-900',
              },
            ].map((m) => (
              <div key={m.label} className={`rounded-2xl border p-4 text-center ${m.tone}`}>
                <p className="text-xs font-bold uppercase tracking-wider">{m.label}</p>
                <p className="text-xl sm:text-2xl font-extrabold tabular-nums mt-1">{m.score}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <p className="text-xs text-slate-500">Dijawab</p>
              <p className="text-lg font-bold text-slate-900 tabular-nums">
                {existingResult.answeredCount} / {existingResult.totalObjective}
              </p>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
              <p className="text-xs text-emerald-700">Benar / Tuntas</p>
              <p className="text-lg font-bold text-emerald-900 tabular-nums">
                {existingResult.correctCount}
              </p>
            </div>
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3">
              <p className="text-xs text-rose-700">Salah / Perlu Latihan</p>
              <p className="text-lg font-bold text-rose-900 tabular-nums">
                {existingResult.wrongCount}
              </p>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
              <p className="text-xs text-amber-800">Belum Dijawab</p>
              <p className="text-lg font-bold text-amber-950 tabular-nums">
                {existingResult.unansweredCount}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Kerjakan Ulang Evaluasi</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onGoToRapor}
                className="min-h-[44px] px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
              >
                Buka Rapor Dars {darsNumber}
              </button>
              {hasNextDars && (
                <button
                  type="button"
                  onClick={onGoToNextDars}
                  className="min-h-[44px] px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
                >
                  Lanjut ke Dars {darsNumber + 1}
                </button>
              )}
            </div>
          </div>
        </div>

        <MahfudzatSection
          darsTitleId={darsTitleId}
          content={mahfudzat}
          hasNextDars={hasNextDars}
          onGoToNextDars={onGoToNextDars}
          onGoToRapor={onGoToRapor}
        />

        {reviews.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-base font-bold text-slate-900">
              Pembahasan Lengkap Seluruh {reviews.length} Item Evaluasi
            </h4>
            {reviews.map((rv) => (
              <div
                key={`${rv.questionNumber}-${rv.maharah}`}
                className={`bg-white rounded-2xl border p-4 sm:p-5 space-y-2 ${
                  !rv.isAnswered
                    ? 'border-amber-200 bg-amber-50/20'
                    : rv.isCorrect
                      ? 'border-emerald-200'
                      : 'border-rose-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-900" dir="auto">
                    #{rv.questionNumber} ({rv.maharah.toUpperCase()}) · {rv.prompt}
                  </p>
                  {!rv.isAnswered ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 shrink-0">
                      <AlertCircle className="w-4 h-4" />
                      <span>Belum Dijawab</span>
                    </span>
                  ) : rv.isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Benar</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 shrink-0">
                      <XCircle className="w-4 h-4" />
                      <span>Salah</span>
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600" dir="auto">
                  Jawabanmu: <strong className="text-slate-900">{rv.studentAnswer}</strong> ·
                  Kunci/Contoh: <strong className="text-emerald-800">{rv.correctAnswer}</strong>
                </p>
                <p className="text-xs text-slate-700 bg-sky-50/60 p-3 rounded-xl">
                  {rv.explanation}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ACTIVE 4-MAHARAH EVALUASI VIEW
  const tabs: Array<{
    key: EvalTabKey;
    label: string;
    ar: string;
    done: number;
    total: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      key: 'istima',
      label: "1. Istima'",
      ar: 'الِاسْتِمَاعُ',
      done: istimaAnsweredCount,
      total: evaluasi.istimaQuestions.length,
      icon: Headphones,
    },
    {
      key: 'qiraah',
      label: "2. Qira'ah",
      ar: 'الْقِرَاءَةُ',
      done: qiraahAnsweredCount,
      total: qiraahTotalCount,
      icon: BookOpen,
    },
    {
      key: 'kalam',
      label: '3. Kalam',
      ar: 'الْكَلَامُ',
      done: kalamDoneCount,
      total: kalamTotalQuestions,
      icon: MessageCircle,
    },
    {
      key: 'kitabah',
      label: '4. Kitabah',
      ar: 'الْكِتَابَةُ',
      done: kitabahAnsweredCount,
      total: evaluasi.kitabahTasks.length,
      icon: PenTool,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-sky-50 border border-sky-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="font-arabic text-2xl font-bold text-sky-900" dir="rtl" lang="ar">
            التَّقْيِيمُ الشَّامِلُ لِلْمَهَارَاتِ الْأَرْبَعِ
          </p>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            Evaluasi Akhir Dars {darsNumber}: {darsTitleId} ({tier})
          </h3>
          <p className="text-xs text-slate-600">
            Peserta: <strong>{student.fullName}</strong> ({student.className}) · Mencakup 4
            Maharah. Kamu boleh berpindah tab dan menyimpan hasil kapan saja.
          </p>
        </div>

        <div className="flex flex-col items-start md:items-end gap-1.5 shrink-0">
          <span className="text-xs font-bold text-sky-800 bg-white border border-sky-200 px-3 py-1.5 rounded-xl tabular-nums">
            Terjawab: {totalAnsweredCount} / {totalAllItems} bagian
          </span>
          {totalAnsweredCount > 0 && (
            <button
              type="button"
              onClick={handleClearAllAnswers}
              className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 cursor-pointer"
            >
              Bersihkan Semua Jawaban
            </button>
          )}
        </div>
      </div>

      {/* 4 Maharah Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          const full = tab.done >= tab.total && tab.total > 0;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                handleStopAudio();
                setAudioError(null);
                setActiveTab(tab.key);
              }}
              className={`rounded-2xl border p-3.5 text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                active
                  ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                  : full
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100/70'
                    : 'bg-white text-slate-800 border-sky-100 hover:border-sky-300'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-sky-600'}`} />
                <div className="truncate">
                  <p className="text-xs sm:text-sm font-bold truncate">{tab.label}</p>
                  <p
                    className={`font-arabic text-xs ${active ? 'text-sky-100' : 'text-slate-500'}`}
                    dir="rtl"
                  >
                    {tab.ar}
                  </p>
                </div>
              </div>
              <span
                className={`text-xs font-extrabold px-2 py-0.5 rounded-lg tabular-nums shrink-0 ${
                  active
                    ? 'bg-sky-500 text-white'
                    : full
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-700'
                }`}
              >
                {tab.done}/{tab.total}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ISTIMA' (10 Audio-Only MCQs — ZERO written question, ZERO transcript) */}
      {activeTab === 'istima' && (
        <div className="space-y-4">
          <div className="bg-sky-50/70 border border-sky-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-sky-950">
            <p className="flex-1 min-w-[220px]">
              <strong>Petunjuk Istima&apos;:</strong> Tekan <strong>Putar Audio</strong> pada
              setiap nomor (1–10), dengarkan audio berbahasa Arab Fusha dengan saksama (dapat
              diputar ulang), lalu langsung pilih jawaban bahasa Arab yang tepat (أ، ب، atau ج).
            </p>
            <AudioPaceToggle />
          </div>

          {audioError && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-rose-800">
              <span className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{audioError.message}</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  handlePlayIstimaAudio(audioError.id, audioError.textAr, audioError.rate)
                }
                className="min-h-[44px] px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {evaluasi.istimaQuestions.map((q) => {
            const picked = istimaAnswers[q.id];
            const isLoadingThis = loadingAudioId === q.id;
            const isPlayingThis = playingAudioId === q.id;
            return (
              <div key={q.id} className="bg-white border border-sky-100 rounded-2xl p-5 space-y-4">
                {/* 1. Audio Player ONLY (no written question, no transcript) */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-sky-100 text-sky-800 text-xs font-extrabold flex items-center justify-center tabular-nums">
                      {q.number}
                    </span>
                    <span className="text-xs font-extrabold text-sky-700 tabular-nums">
                      Soal Istima&apos; {q.number} / {evaluasi.istimaQuestions.length}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handlePlayIstimaAudio(q.id, q.audioPromptAr)}
                      className={`inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 text-white rounded-xl text-xs font-bold cursor-pointer ${
                        isPlayingThis || isLoadingThis
                          ? 'bg-amber-500 hover:bg-amber-600'
                          : 'bg-sky-600 hover:bg-sky-700'
                      }`}
                    >
                      {isLoadingThis ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                      <span>
                        {isLoadingThis
                          ? 'Menyiapkan...'
                          : isPlayingThis
                            ? 'Sedang Memutar...'
                            : 'Putar Audio'}
                      </span>
                    </button>
                    {isPlayingThis ? (
                      <>
                        <button
                          type="button"
                          onClick={handlePauseOrResume}
                          className="inline-flex items-center gap-1 min-h-[44px] min-w-[44px] px-3 py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-xl text-xs font-semibold cursor-pointer"
                        >
                          {audioPaused ? (
                            <Play className="w-3.5 h-3.5" />
                          ) : (
                            <Pause className="w-3.5 h-3.5" />
                          )}
                          <span>{audioPaused ? 'Lanjut' : 'Jeda'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleStopAudio}
                          className="inline-flex items-center gap-1 min-h-[44px] min-w-[44px] px-3 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl text-xs font-semibold cursor-pointer"
                        >
                          <Square className="w-3.5 h-3.5" />
                          <span>Stop</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handlePlayIstimaAudio(q.id, q.audioPromptAr, 0.78)}
                        className="inline-flex items-center gap-1 min-h-[44px] min-w-[44px] px-3 py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Putar Ulang</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 2. Pure Arabic Options ONLY (أ، ب، ج) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5" dir="rtl">
                  {q.options.map((opt) => {
                    const selected = picked === opt.id;
                    const arLabel = getArabicOptionLetter(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setIstimaAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                        className={`min-h-[52px] px-4 py-3 rounded-2xl border text-right transition-all flex items-center gap-3 cursor-pointer ${
                          selected
                            ? 'bg-sky-50 border-sky-500 text-sky-950 ring-2 ring-sky-100'
                            : 'bg-slate-50/70 hover:bg-sky-50 border-slate-200 text-slate-800'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-xl font-arabic text-base font-bold flex items-center justify-center shrink-0 ${
                            selected
                              ? 'bg-sky-600 text-white'
                              : 'bg-white border border-sky-200 text-sky-800'
                          }`}
                        >
                          {arLabel}
                        </span>
                        <span
                          className="flex-1 text-right font-arabic text-xl leading-loose"
                          dir="rtl"
                          lang="ar"
                        >
                          {opt.textAr}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: QIRA'AH (1 Single Paragraph NO AUDIO + 5 MCQs + 3 Image-to-Mufradat) */}
      {activeTab === 'qiraah' && (
        <div className="space-y-6">
          <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 text-xs sm:text-sm text-amber-950">
            <strong>Petunjuk Qira&apos;ah:</strong> Bacalah satu paragraf teks Arab berikut secara
            mandiri (tanpa audio), lalu jawab 5 soal pilihan ganda pemahaman bacaan dan 3 soal
            mencocokkan gambar dengan mufradat di bawahnya.
          </div>

          <QiraahInteractiveBody
            tier={tier}
            content={evaluasi.qiraah}
            answers={qiraahAnswers}
            submitted={false}
            onChangeAnswers={setQiraahAnswers}
          />
        </div>
      )}

      {/* TAB 3: KALAM (Structured 4-Question Oral Recording — No AI) */}
      {activeTab === 'kalam' && (
        <StructuredKalamPanel
          student={student}
          darsNumber={darsNumber}
          tier={tier}
          context="evaluasi"
          onSubmissionSaved={(sub) => setSavedKalamSub(sub)}
          onGenderChanged={onGenderChanged}
        />
      )}

      {/* TAB 4: KITABAH (Lightweight Contextual Tasks) */}
      {activeTab === 'kitabah' && (
        <div className="space-y-5">
          <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4 text-xs sm:text-sm text-indigo-950">
            <strong>Petunjuk Kitabah:</strong> Kerjakan tugas menulis bahasa Arab berikut
            menggunakan keyboard perangkat atau keyboard virtual Arab di bawah. Penulisan dengan
            atau tanpa harakat diterima.
          </div>

          {evaluasi.kitabahTasks.map((task, idx) => {
            const isActive = activeKitabahTaskId === task.id;
            return (
              <div
                key={task.id}
                onClick={() => setActiveKitabahTaskId(task.id)}
                className={`bg-white rounded-3xl border p-5 sm:p-7 space-y-4 transition-all ${
                  isActive ? 'border-indigo-400 ring-2 ring-indigo-100' : 'border-indigo-100'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-extrabold text-indigo-700 uppercase">
                      Tugas Menulis {idx + 1}
                    </p>
                    <p className="text-sm sm:text-base font-bold text-slate-900">
                      {task.instruction}
                    </p>
                    {task.minSentencesHint && (
                      <p className="text-xs text-indigo-700 font-medium">{task.minSentencesHint}</p>
                    )}
                  </div>
                  {isActive && (
                    <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg shrink-0">
                      Sedang Aktif
                    </span>
                  )}
                </div>

                {task.blankPrompt && (
                  <div
                    className="bg-sky-50/70 border border-sky-200 rounded-2xl p-4 space-y-2"
                    dir="rtl"
                  >
                    <p className="text-xs font-bold text-sky-800 font-sans text-left" dir="ltr">
                      Kalimat Rumpang (Lengkapi pada kolom ketik di bawah):
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 leading-[2.4]" lang="ar">
                      {task.blankPrompt.beforeAr && (
                        <span className="font-arabic text-2xl font-bold text-slate-900">
                          {task.blankPrompt.beforeAr}
                        </span>
                      )}
                      <span
                        dir="ltr"
                        className="inline-flex items-center px-3.5 py-1 rounded-xl border-2 border-dashed border-sky-400 bg-white text-sky-800 text-xs font-sans font-bold"
                      >
                        {task.blankPrompt.blankLabel || 'Isi bagian rumpang'}
                      </span>
                      {task.blankPrompt.afterAr && (
                        <span className="font-arabic text-2xl font-bold text-slate-900">
                          {task.blankPrompt.afterAr}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {task.helperVocabAr && task.helperVocabAr.length > 0 && (
                  <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-4 space-y-2">
                    <p className="text-xs font-bold text-amber-900">
                      {tier === 'LOW' ? 'Kosakata Bantu (Klik untuk memasukkan):' : 'Kosakata Stimulus:'}
                    </p>
                    <div className="flex flex-wrap gap-2" dir="rtl">
                      {task.helperVocabAr.map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveKitabahTaskId(task.id);
                            setKitabahInputs((prev) => ({
                              ...prev,
                              [task.id]: ((prev[task.id] || '') + ' ' + w).trimStart(),
                            }));
                          }}
                          className="min-h-[44px] px-3 py-1 bg-white hover:bg-amber-100 border border-amber-300 rounded-lg font-arabic text-xl font-bold text-amber-950 cursor-pointer"
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <textarea
                  dir="rtl"
                  lang="ar"
                  rows={tier === 'HIGH' ? 4 : 3}
                  value={kitabahInputs[task.id] || ''}
                  onFocus={() => setActiveKitabahTaskId(task.id)}
                  onChange={(e) =>
                    setKitabahInputs((prev) => ({ ...prev, [task.id]: e.target.value }))
                  }
                  placeholder="اُكْتُبْ إِجَابَتَكَ الْعَرَبِيَّةَ هُنَا..."
                  className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-arabic text-2xl leading-[2.2] text-right text-slate-900"
                />
              </div>
            );
          })}

          <ArabicKeyboard
            onInsert={handleInsertChar}
            onBackspace={handleBackspace}
            onClear={handleClearActiveKitabah}
          />
        </div>
      )}

      {/* ALWAYS-ENABLED PRIMARY SAVE ACTION BAR */}
      <div className="bg-white border-2 border-emerald-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="tabular-nums">
              Terjawab {totalAnsweredCount} dari {totalAllItems} bagian (
              {totalUnansweredCount} belum dijawab — boleh langsung disimpan kapan saja)
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Bagian yang belum dijawab otomatis tercatat sebagai <strong>Belum Dijawab</strong> (0
            poin) dengan status{' '}
            <strong>{totalUnansweredCount === 0 ? 'SELESAI' : 'PARSIAL'}</strong> dan langsung
            tersimpan ke Google Spreadsheet.
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSaveAndFinish}
          className="inline-flex flex-col sm:flex-row items-center justify-center gap-2.5 min-h-[44px] px-7 py-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-extrabold rounded-2xl shadow-sm transition-colors cursor-pointer shrink-0"
        >
          {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          <span className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-center">
            <span className="font-arabic text-lg leading-none" dir="rtl" lang="ar">
              حَفْظُ النَّتَائِجِ وَإِنْهَاءُ التَّقْيِيمِ
            </span>
            <span className="hidden sm:inline opacity-75">·</span>
            <span className="text-sm">
              {saving ? 'Menyimpan Hasil...' : 'Simpan Hasil dan Selesaikan Evaluasi'}
            </span>
          </span>
        </button>
      </div>
    </div>
  );
};
