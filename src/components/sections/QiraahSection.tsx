import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { AbilityTier, MaharahActivityResult, QiraahContent } from '../../types/elkpd';
import { playFeedbackTone } from '../../utils/arabicSpeech';
import {
  EMPTY_QIRAAH_ANSWERS,
  QiraahAnswerState,
  QiraahInteractiveBody,
  getQiraahProgress,
  gradeQiraahContent,
} from './QiraahInteractiveBody';

interface QiraahSectionProps {
  tier: AbilityTier;
  darsImage: string;
  content: QiraahContent;
  existingResult?: MaharahActivityResult;
  onComplete: (result: MaharahActivityResult) => void;
}

export const QiraahSection: React.FC<QiraahSectionProps> = ({
  tier,
  darsImage,
  content,
  existingResult,
  onComplete,
}) => {
  const [answers, setAnswers] = useState<QiraahAnswerState>(EMPTY_QIRAAH_ANSWERS);
  const [submitted, setSubmitted] = useState<boolean>(Boolean(existingResult?.completed));

  useEffect(() => {
    setSubmitted(Boolean(existingResult?.completed));
    setAnswers(EMPTY_QIRAAH_ANSWERS);
  }, [content, existingResult?.completed]);

  const { answeredCount, totalCount } = getQiraahProgress(content, answers);
  const allAnswered = totalCount > 0 && answeredCount === totalCount;

  const handleSubmit = () => {
    if (!allAnswered) return;
    const { correctCount, score } = gradeQiraahContent(content, answers);
    setSubmitted(true);
    playFeedbackTone(score >= 70);
    onComplete({
      completed: true,
      score,
      details: `Benar ${correctCount} dari ${totalCount} soal Qira'ah (5 PG + 3 Gambar, ${tier})`,
      completedAt: new Date().toISOString(),
    });
  };

  const handleReset = () => {
    setAnswers(EMPTY_QIRAAH_ANSWERS);
    setSubmitted(false);
  };

  return (
    <div className="space-y-6">
      {/* Objective Header */}
      <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-amber-800 uppercase tracking-wider">
            Tujuan Maharah Qira&apos;ah ({tier}) · 1 Paragraf · {content.mcqQuestions.length} PG +{' '}
            {content.imageMatchQuestions.length} Gambar
          </p>
          <p
            className="font-arabic text-xl font-bold text-amber-950 text-right sm:text-left"
            dir="rtl"
            lang="ar"
          >
            {content.objectiveAr}
          </p>
          <p className="text-sm text-slate-700">{content.objectiveId}</p>
        </div>
        {existingResult?.completed && (
          <div className="bg-white border border-amber-200 rounded-2xl px-4 py-2.5 text-center shrink-0">
            <p className="text-xs text-slate-500">Nilai Qira&apos;ah</p>
            <p className="text-2xl font-extrabold text-amber-700 tabular-nums">
              {existingResult.score}
            </p>
          </div>
        )}
      </div>

      {/* Instructions (NO AudioPaceToggle — Qira'ah is reading-only) */}
      <div className="bg-white border border-sky-100 rounded-2xl p-4 sm:p-5 flex items-center gap-4">
        <img
          src={darsImage}
          alt="Ilustrasi Qira'ah"
          referrerPolicy="no-referrer"
          className="w-14 h-14 rounded-xl object-cover shrink-0 border border-sky-100"
        />
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Petunjuk Membaca (الْقِرَاءَةُ)
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{content.instruction}</p>
        </div>
      </div>

      {/* 1 Paragraph (No Audio) + 5 MCQs + 3 Image-to-Mufradat Questions */}
      <QiraahInteractiveBody
        tier={tier}
        content={content}
        answers={answers}
        submitted={submitted}
        onChangeAnswers={setAnswers}
      />

      {/* Submit / Retry Controls */}
      <div className="pt-2 flex flex-wrap items-center gap-3">
        {!submitted ? (
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 min-h-[44px] px-7 py-3.5 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-sm rounded-2xl transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {allAnswered
                ? "Periksa & Simpan Nilai Qira'ah"
                : `Selesaikan Semua Soal (${answeredCount}/${totalCount})`}
            </span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Nilai Qira&apos;ah tersimpan: {existingResult?.score}</span>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 bg-white hover:bg-sky-50 text-sky-800 border border-sky-200 rounded-xl text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Kerjakan Ulang</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
