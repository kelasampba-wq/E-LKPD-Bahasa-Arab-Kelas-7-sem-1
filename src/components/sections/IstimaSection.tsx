import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Headphones,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Users,
  Volume2,
  XCircle,
} from 'lucide-react';
import { AbilityTier, IstimaContent, MaharahActivityResult } from '../../types/elkpd';
import {
  pauseArabicAudio,
  playArabicFusha,
  playFeedbackTone,
  playMultiSpeakerArabicHiwar,
  resumeArabicAudio,
  stopArabicAudio,
} from '../../utils/arabicSpeech';
import { AudioPaceToggle } from '../AudioPaceToggle';
import { ArabicVisualIcon } from '../ArabicVisualIcon';

interface IstimaSectionProps {
  tier: AbilityTier;
  darsImage: string;
  content: IstimaContent;
  existingResult?: MaharahActivityResult;
  onComplete: (result: MaharahActivityResult) => void;
}

export const IstimaSection: React.FC<IstimaSectionProps> = ({
  tier,
  darsImage,
  content,
  existingResult,
  onComplete,
}) => {
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<boolean>(Boolean(existingResult?.completed));
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [audioPaused, setAudioPaused] = useState(false);
  const [audioError, setAudioError] = useState<{
    id: string;
    audioTextAr?: string;
    isHiwar?: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    setSubmitted(Boolean(existingResult?.completed));
    setMcqAnswers({});
    setLoadingId(null);
    setPlayingId(null);
    setAudioPaused(false);
    setAudioError(null);
    return () => stopArabicAudio();
  }, [content, existingResult?.completed]);

  const totalCount = content.questions.length;
  const answeredCount = content.questions.filter((q) => Boolean(mcqAnswers[q.id])).length;
  const allAnswered = totalCount > 0 && answeredCount === totalCount;

  const handlePlayQuestionAudio = (qId: string, audioTextAr: string) => {
    setAudioPaused(false);
    setAudioError(null);
    void playArabicFusha(audioTextAr, {
      tier,
      callbacks: {
        onLoading: () => {
          setLoadingId(qId);
          setPlayingId(null);
        },
        onStart: () => {
          setLoadingId((cur) => (cur === qId ? null : cur));
          setPlayingId(qId);
        },
        onEnd: () => {
          setLoadingId((cur) => (cur === qId ? null : cur));
          setPlayingId((cur) => (cur === qId ? null : cur));
          setAudioPaused(false);
        },
        onError: (message) => {
          setLoadingId((cur) => (cur === qId ? null : cur));
          setPlayingId((cur) => (cur === qId ? null : cur));
          setAudioPaused(false);
          setAudioError({ id: qId, audioTextAr, message });
        },
      },
    });
  };

  const handlePlayHiwar = () => {
    if (!content.hiwar) return;
    setAudioPaused(false);
    setAudioError(null);
    void playMultiSpeakerArabicHiwar(
      content.hiwar.turns,
      content.hiwar.speaker1Name,
      content.hiwar.speaker2Name,
      {
        tier,
        callbacks: {
          onLoading: () => {
            setLoadingId('hiwar');
            setPlayingId(null);
          },
          onStart: () => {
            setLoadingId((cur) => (cur === 'hiwar' ? null : cur));
            setPlayingId('hiwar');
          },
          onEnd: () => {
            setLoadingId((cur) => (cur === 'hiwar' ? null : cur));
            setPlayingId((cur) => (cur === 'hiwar' ? null : cur));
            setAudioPaused(false);
          },
          onError: (message) => {
            setLoadingId((cur) => (cur === 'hiwar' ? null : cur));
            setPlayingId((cur) => (cur === 'hiwar' ? null : cur));
            setAudioPaused(false);
            setAudioError({ id: 'hiwar', isHiwar: true, message });
          },
        },
      }
    );
  };

  const handleTogglePause = (targetId: string) => {
    if (playingId !== targetId) return;
    if (audioPaused) {
      resumeArabicAudio();
      setAudioPaused(false);
    } else {
      pauseArabicAudio();
      setAudioPaused(true);
    }
  };

  const handleStopAnyAudio = () => {
    stopArabicAudio();
    setLoadingId(null);
    setPlayingId(null);
    setAudioPaused(false);
  };

  const handleCheckAnswers = () => {
    if (!allAnswered) return;
    let correct = 0;
    content.questions.forEach((q) => {
      if (mcqAnswers[q.id] === q.correctOptionId) correct += 1;
    });

    const score = Math.round((correct / Math.max(1, totalCount)) * 100);
    setSubmitted(true);
    playFeedbackTone(score >= 70);
    onComplete({
      completed: true,
      score,
      details: `Benar ${correct} dari ${totalCount} soal menyimak audio (${tier})`,
      completedAt: new Date().toISOString(),
    });
  };

  const handleRetry = () => {
    stopArabicAudio();
    setMcqAnswers({});
    setSubmitted(false);
    setLoadingId(null);
    setPlayingId(null);
    setAudioPaused(false);
    setAudioError(null);
  };

  return (
    <div className="space-y-6">
      {/* Objective Header */}
      <div className="bg-sky-50/90 border border-sky-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-sky-700 uppercase tracking-wider">
            Tujuan Maharah Istima&apos; ({tier})
          </p>
          <p
            className="font-arabic text-xl font-bold text-sky-950 text-right sm:text-left"
            dir="rtl"
            lang="ar"
          >
            {content.objectiveAr}
          </p>
          <p className="text-sm text-slate-700">{content.objectiveId}</p>
        </div>
        {existingResult?.completed && (
          <div className="bg-white border border-sky-200 rounded-2xl px-4 py-2.5 text-center shrink-0">
            <p className="text-xs text-slate-500">Nilai Istima&apos;</p>
            <p className="text-2xl font-extrabold text-sky-700 tabular-nums">
              {existingResult.score}
            </p>
          </div>
        )}
      </div>

      {/* Audio Instructions */}
      <div className="bg-white border border-sky-100 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <img
            src={darsImage}
            alt="Ilustrasi tema Dars"
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-xl object-cover shrink-0 border border-sky-100"
          />
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Petunjuk Menyimak (الِاسْتِمَاعُ)
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{content.instruction}</p>
          </div>
        </div>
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
            onClick={() => {
              if (audioError.isHiwar) {
                handlePlayHiwar();
              } else if (audioError.audioTextAr) {
                handlePlayQuestionAudio(audioError.id, audioError.audioTextAr);
              }
            }}
            className="min-h-[44px] px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* HIGH Tier Optional Dual-Speaker Hiwar Player */}
      {content.hiwar && (
        <div className="bg-indigo-50/70 border border-indigo-200 rounded-3xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-800">
                <Users className="w-4 h-4" />
                <span>Hiwar 6 Giliran (2 Penutur Berbeda)</span>
              </span>
              <h4
                className="font-arabic text-2xl font-bold text-indigo-950 mt-1"
                dir="rtl"
                lang="ar"
              >
                {content.hiwar.titleAr}
              </h4>
              <p className="text-sm font-semibold text-indigo-900">{content.hiwar.titleId}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handlePlayHiwar}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold cursor-pointer shadow-xs"
              >
                {loadingId === 'hiwar' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
                <span>
                  {loadingId === 'hiwar'
                    ? 'Menyiapkan Hiwar...'
                    : playingId === 'hiwar'
                      ? 'Putar Ulang Hiwar'
                      : 'Putar Hiwar 6 Giliran'}
                </span>
              </button>

              {playingId === 'hiwar' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleTogglePause('hiwar')}
                    className="inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-4 py-3 bg-white hover:bg-indigo-100 text-indigo-900 border border-indigo-200 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    {audioPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                    <span>{audioPaused ? 'Lanjutkan' : 'Jeda'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleStopAnyAudio}
                    className="inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 py-3 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>Stop</span>
                  </button>
                </>
              )}
            </div>
          </div>

          <p className="text-xs text-indigo-800">
            Simak percakapan antara <strong>{content.hiwar.speaker1Name}</strong> dan{' '}
            <strong>{content.hiwar.speaker2Name}</strong> (6 giliran dialog) sebelum menjawab soal
            berbahasa Arab di bawah ini.
          </p>
        </div>
      )}

      {/* Audio-First -> Pure Arabic Question -> Pure Arabic Choices */}
      <div className="space-y-4">
        {content.questions.map((q) => {
          const userAnswer = mcqAnswers[q.id];
          const isPlayingThis = playingId === q.id;
          const isCorrect = userAnswer === q.correctOptionId;

          return (
            <div
              key={q.id}
              className={`bg-white border rounded-3xl p-5 sm:p-6 space-y-4 transition-colors ${
                submitted
                  ? isCorrect
                    ? 'border-emerald-300 bg-emerald-50/20'
                    : 'border-rose-300 bg-rose-50/20'
                  : 'border-sky-100'
              }`}
            >
              {/* 1. Audio Player ONLY — ZERO written question or transcript */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center font-bold text-sm tabular-nums">
                    {q.number}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-sky-800 uppercase tracking-wider">
                      Soal Menyimak {q.number} / {totalCount}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Dengarkan audio lalu pilih jawaban Arab yang paling tepat
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePlayQuestionAudio(q.id, q.audioTextAr)}
                    className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      isPlayingThis || loadingId === q.id
                        ? 'bg-amber-500 text-white'
                        : 'bg-sky-600 hover:bg-sky-700 text-white'
                    }`}
                  >
                    {loadingId === q.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Headphones className="w-4 h-4" />
                    )}
                    <span>
                      {loadingId === q.id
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
                        onClick={() => handleTogglePause(q.id)}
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
                        onClick={handleStopAnyAudio}
                        className="inline-flex items-center gap-1 min-h-[44px] min-w-[44px] px-3 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        <Square className="w-3.5 h-3.5" />
                        <span>Stop</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handlePlayQuestionAudio(q.id, q.audioTextAr)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-3 py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Putar Ulang</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 2. Pure Arabic Options ONLY (أ، ب، ج — zero written question & zero translation) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3" dir="rtl">
                {q.optionsAr.map((opt) => {
                  const selected = userAnswer === opt.id;
                  const isCorrectOpt = opt.id === q.correctOptionId;
                  const arLabel = opt.id === 'a' ? 'أ' : opt.id === 'b' ? 'ب' : 'ج';

                  let btnTone =
                    'bg-slate-50/70 hover:bg-sky-50 border-slate-200 text-slate-900';
                  if (submitted) {
                    if (isCorrectOpt) {
                      btnTone = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                    } else if (selected) {
                      btnTone = 'bg-rose-50 border-rose-400 text-rose-900';
                    } else {
                      btnTone = 'bg-white border-slate-100 text-slate-400';
                    }
                  } else if (selected) {
                    btnTone = 'bg-sky-50 border-sky-500 text-sky-950 ring-2 ring-sky-100';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitted}
                      onClick={() => setMcqAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                      className={`text-right min-h-[52px] px-4 py-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${btnTone}`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-8 h-8 rounded-xl font-arabic text-base font-bold flex items-center justify-center shrink-0 ${
                            selected && !submitted
                              ? 'bg-sky-600 text-white'
                              : submitted && isCorrectOpt
                                ? 'bg-emerald-600 text-white'
                                : 'bg-white border border-sky-200 text-sky-800'
                          }`}
                        >
                          {arLabel}
                        </span>
                        {opt.iconKey && (
                          <span className="w-8 h-8 rounded-lg bg-white border border-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                            <ArabicVisualIcon iconKey={opt.iconKey} className="w-4 h-4" />
                          </span>
                        )}
                        <span
                          className="font-arabic text-xl sm:text-[1.35rem] leading-loose"
                          lang="ar"
                        >
                          {opt.textAr}
                        </span>
                      </div>
                      {submitted && isCorrectOpt && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      )}
                      {submitted && selected && !isCorrectOpt && (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Post-Submit Review ONLY (no audio transcript spoiler) */}
              {submitted && (
                <div className="pt-2 text-xs sm:text-sm text-slate-700 bg-sky-50/70 border border-sky-100 rounded-xl p-3.5">
                  <strong className={isCorrect ? 'text-emerald-700' : 'text-rose-700'}>
                    {isCorrect ? 'Benar!' : 'Kurang tepat.'}
                  </strong>{' '}
                  {q.explanationId}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        {!submitted ? (
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleCheckAnswers}
            className="inline-flex items-center gap-2 min-h-[44px] px-7 py-3.5 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-sm rounded-2xl transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {allAnswered
                ? "Periksa Jawaban & Simpan Nilai Istima'"
                : `Jawab Semua ${totalCount} Soal Audio (${answeredCount}/${totalCount})`}
            </span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Nilai Istima&apos; tersimpan: {existingResult?.score}</span>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 bg-white hover:bg-sky-50 text-sky-800 border border-sky-200 rounded-xl text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Latihan Ulang</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
