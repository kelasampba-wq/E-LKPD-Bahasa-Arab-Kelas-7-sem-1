import React from 'react';
import { BookOpen, CheckCircle2, Image as ImageIcon, ListChecks, XCircle } from 'lucide-react';
import {
  AbilityTier,
  QiraahContent,
  QiraahImageMatchQuestion,
  QiraahMcqQuestion,
} from '../../types/elkpd';
import { ArabicVocabIllustration } from '../ArabicVocabIllustration';

export interface QiraahAnswerState {
  mcq: Record<string, string>;
  imageMatch: Record<string, string>;
}

export const EMPTY_QIRAAH_ANSWERS: QiraahAnswerState = {
  mcq: {},
  imageMatch: {},
};

interface QiraahInteractiveBodyProps {
  tier: AbilityTier;
  content: QiraahContent;
  answers: QiraahAnswerState;
  submitted: boolean;
  onChangeAnswers: React.Dispatch<React.SetStateAction<QiraahAnswerState>>;
}

export interface GradedQiraahItem {
  id: string;
  isAnswered: boolean;
  isCorrect: boolean;
  studentAnswerText: string;
  correctAnswerText: string;
  promptText: string;
  explanation: string;
}

export function getArabicOptionLetter(id: 'a' | 'b' | 'c'): string {
  if (id === 'a') return 'أ';
  if (id === 'b') return 'ب';
  return 'ج';
}

export function getQiraahProgress(
  content: QiraahContent,
  answers: QiraahAnswerState
): { answeredCount: number; totalCount: number } {
  const mcqAnswered = content.mcqQuestions.filter((q) => Boolean(answers.mcq[q.id])).length;
  const imgAnswered = content.imageMatchQuestions.filter((q) =>
    Boolean(answers.imageMatch[q.id])
  ).length;
  return {
    answeredCount: mcqAnswered + imgAnswered,
    totalCount: content.mcqQuestions.length + content.imageMatchQuestions.length,
  };
}

export function gradeQiraahMcq(
  q: QiraahMcqQuestion,
  answers: QiraahAnswerState
): GradedQiraahItem {
  const picked = answers.mcq[q.id] || '';
  const isAnswered = Boolean(picked);
  const isCorrect = isAnswered && picked === q.correctOptionId;
  const studentAnswerText =
    q.optionsAr.find((o) => o.id === picked)?.textAr || 'Belum dijawab';
  const correctAnswerText =
    q.optionsAr.find((o) => o.id === q.correctOptionId)?.textAr || q.correctOptionId;
  return {
    id: q.id,
    isAnswered,
    isCorrect,
    studentAnswerText,
    correctAnswerText,
    promptText: q.questionAr,
    explanation: q.explanationId,
  };
}

export function gradeQiraahImageMatch(
  q: QiraahImageMatchQuestion,
  answers: QiraahAnswerState
): GradedQiraahItem {
  const picked = answers.imageMatch[q.id] || '';
  const isAnswered = Boolean(picked);
  const isCorrect = isAnswered && picked === q.correctOptionId;
  const studentAnswerText =
    q.optionsAr.find((o) => o.id === picked)?.textAr || 'Belum dijawab';
  const correctAnswerText =
    q.optionsAr.find((o) => o.id === q.correctOptionId)?.textAr || q.correctOptionId;
  return {
    id: q.id,
    isAnswered,
    isCorrect,
    studentAnswerText,
    correctAnswerText,
    promptText: `Mencocokkan Gambar ${q.number} dengan Mufradat`,
    explanation: q.explanationId,
  };
}

export function gradeQiraahContent(
  content: QiraahContent,
  answers: QiraahAnswerState
): { items: GradedQiraahItem[]; correctCount: number; totalCount: number; score: number } {
  const items: GradedQiraahItem[] = [
    ...content.mcqQuestions.map((q) => gradeQiraahMcq(q, answers)),
    ...content.imageMatchQuestions.map((q) => gradeQiraahImageMatch(q, answers)),
  ];
  const correctCount = items.filter((item) => item.isCorrect).length;
  const totalCount = items.length;
  const score = Math.round((correctCount / Math.max(1, totalCount)) * 100);
  return { items, correctCount, totalCount, score };
}

export const QiraahInteractiveBody: React.FC<QiraahInteractiveBodyProps> = ({
  tier,
  content,
  answers,
  submitted,
  onChangeAnswers,
}) => {
  const { passage, mcqQuestions, imageMatchQuestions } = content;

  return (
    <div className="space-y-6">
      {/* 1. Single Arabic Reading Paragraph — STRICTLY NO AUDIO */}
      <div className="bg-white border border-amber-200 rounded-3xl p-6 sm:p-8 shadow-2xs space-y-5">
        <div className="pb-4 border-b border-slate-100 space-y-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800">
            <BookOpen className="w-3.5 h-3.5" />
            <span>
              Teks Bacaan Qira&apos;ah ({tier}) · 1 Paragraf Utuh · Membaca Mandiri Tanpa Audio
            </span>
          </span>
          <h3
            className="font-arabic text-2xl sm:text-3xl font-bold text-slate-900 text-right"
            dir="rtl"
            lang="ar"
          >
            {passage.titleAr}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500">{passage.titleId}</p>
        </div>

        <div className="bg-amber-50/45 border border-amber-100 rounded-2xl p-5 sm:p-7">
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic text-2xl sm:text-[1.7rem] text-slate-900 leading-[2.45] text-right"
          >
            {passage.paragraphAr}
          </p>
        </div>
      </div>

      {/* 2. Part A: 5 Arabic Multiple Choice Questions (أ، ب، ج) */}
      <div className="space-y-4">
        <div className="bg-amber-50/80 border border-amber-200 rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <ListChecks className="w-5 h-5 text-amber-700 shrink-0" />
            <div>
              <p className="text-sm font-bold text-slate-900">
                Bagian A — Pilihan Ganda Pemahaman Bacaan ({mcqQuestions.length} Soal)
              </p>
              <p className="text-xs text-slate-600">
                Pilih satu jawaban yang paling tepat berdasarkan paragraf di atas (أ، ب، ج).
              </p>
            </div>
          </div>
          <span className="font-arabic text-lg font-bold text-amber-900" dir="rtl" lang="ar">
            الِاخْتِيَارُ مِنْ مُتَعَدِّدٍ
          </span>
        </div>

        {mcqQuestions.map((q) => {
          const selected = answers.mcq[q.id];
          const graded = submitted ? gradeQiraahMcq(q, answers) : null;
          const cardClass = submitted
            ? graded?.isCorrect
              ? 'bg-emerald-50/25 border-emerald-300'
              : 'bg-rose-50/25 border-rose-300'
            : 'bg-white border-sky-100';

          return (
            <div key={q.id} className={`rounded-3xl border p-5 sm:p-6 space-y-4 ${cardClass}`}>
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-xl bg-amber-600 text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums mt-1">
                  {q.number}
                </span>
                <p
                  className="flex-1 font-arabic text-xl sm:text-2xl font-bold text-slate-900 text-right leading-loose"
                  dir="rtl"
                  lang="ar"
                >
                  {q.questionAr}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5" dir="rtl">
                {q.optionsAr.map((opt) => {
                  const isPicked = selected === opt.id;
                  const isRight = q.correctOptionId === opt.id;
                  const arLabel = getArabicOptionLetter(opt.id);

                  let cls = 'bg-slate-50/70 border-slate-200 text-slate-900 hover:bg-amber-50';
                  if (submitted) {
                    if (isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                    else if (isPicked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                    else cls = 'bg-white border-slate-100 text-slate-400';
                  } else if (isPicked) {
                    cls = 'bg-amber-50 border-amber-500 text-amber-950 ring-2 ring-amber-100';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitted}
                      onClick={() =>
                        onChangeAnswers((prev) => ({
                          ...prev,
                          mcq: { ...prev.mcq, [q.id]: opt.id },
                        }))
                      }
                      className={`text-right px-4 py-3.5 min-h-[52px] rounded-2xl border transition-all cursor-pointer disabled:cursor-default flex items-center justify-between gap-2.5 ${cls}`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-7 h-7 rounded-lg font-arabic text-sm font-bold flex items-center justify-center shrink-0 ${
                            isPicked && !submitted
                              ? 'bg-amber-600 text-white'
                              : submitted && isRight
                                ? 'bg-emerald-600 text-white'
                                : 'bg-white border border-amber-200 text-amber-800'
                          }`}
                        >
                          {arLabel}
                        </span>
                        <span className="font-arabic text-lg sm:text-xl leading-loose" lang="ar">
                          {opt.textAr}
                        </span>
                      </div>
                      {submitted && isRight && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      )}
                      {submitted && isPicked && !isRight && (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && graded && (
                <p className="text-xs sm:text-sm text-slate-700 bg-white/90 p-3.5 rounded-xl border border-slate-200">
                  <strong className={graded.isCorrect ? 'text-emerald-700' : 'text-rose-700'}>
                    {graded.isCorrect ? 'Benar!' : 'Kurang tepat.'}
                  </strong>{' '}
                  {q.explanationId}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* 3. Part B: 3 Concrete Image-to-Mufradat Matching Questions */}
      <div className="space-y-4">
        <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <ImageIcon className="w-5 h-5 text-emerald-700 shrink-0" />
            <div>
              <p className="text-sm font-bold text-slate-900">
                Bagian B — Mencocokkan Gambar dengan Mufradat ({imageMatchQuestions.length} Soal)
              </p>
              <p className="text-xs text-slate-600">
                Perhatikan setiap ilustrasi dengan teliti, lalu pilih kosakata bahasa Arab (أ، ب، ج)
                yang sesuai.
              </p>
            </div>
          </div>
          <span className="font-arabic text-lg font-bold text-emerald-900" dir="rtl" lang="ar">
            مُطَابَقَةُ الصُّوَرِ بِالْمُفْرَدَاتِ
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {imageMatchQuestions.map((q) => {
            const selected = answers.imageMatch[q.id];
            const graded = submitted ? gradeQiraahImageMatch(q, answers) : null;
            const cardClass = submitted
              ? graded?.isCorrect
                ? 'bg-emerald-50/30 border-emerald-300'
                : 'bg-rose-50/30 border-rose-300'
              : 'bg-white border-emerald-100';

            return (
              <div
                key={q.id}
                className={`rounded-3xl border p-5 flex flex-col justify-between gap-4 shadow-2xs ${cardClass}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-bold tabular-nums">
                      Gambar {q.number}
                    </span>
                    <span
                      className="font-arabic text-base font-bold text-slate-700"
                      dir="rtl"
                      lang="ar"
                    >
                      اخْتَرِ الْمُفْرَدَ الْمُنَاسِبَ
                    </span>
                  </div>

                  {/* Concrete Educational Illustration */}
                  <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-2 overflow-hidden flex items-center justify-center">
                    <ArabicVocabIllustration
                      imageKey={q.imageKey}
                      className="w-full h-36 sm:h-40"
                    />
                  </div>
                </div>

                {/* 3 Pure Arabic Mufradat Options */}
                <div className="space-y-2" dir="rtl">
                  {q.optionsAr.map((opt) => {
                    const isPicked = selected === opt.id;
                    const isRight = q.correctOptionId === opt.id;
                    const arLabel = getArabicOptionLetter(opt.id);

                    let cls =
                      'bg-slate-50/80 border-slate-200 text-slate-900 hover:bg-emerald-50';
                    if (submitted) {
                      if (isRight) {
                        cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                      } else if (isPicked) {
                        cls = 'bg-rose-50 border-rose-400 text-rose-900';
                      } else {
                        cls = 'bg-white border-slate-100 text-slate-400';
                      }
                    } else if (isPicked) {
                      cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-100';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          onChangeAnswers((prev) => ({
                            ...prev,
                            imageMatch: { ...prev.imageMatch, [q.id]: opt.id },
                          }))
                        }
                        className={`w-full text-right px-3.5 py-2.5 min-h-[48px] rounded-2xl border transition-all cursor-pointer disabled:cursor-default flex items-center justify-between gap-2 ${cls}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-7 h-7 rounded-lg font-arabic text-sm font-bold flex items-center justify-center shrink-0 ${
                              isPicked && !submitted
                                ? 'bg-emerald-600 text-white'
                                : submitted && isRight
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-white border border-emerald-200 text-emerald-800'
                            }`}
                          >
                            {arLabel}
                          </span>
                          <span className="font-arabic text-xl leading-loose" lang="ar">
                            {opt.textAr}
                          </span>
                        </div>
                        {submitted && isRight && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        )}
                        {submitted && isPicked && !isRight && (
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && graded && (
                  <p className="text-xs text-slate-700 bg-white/90 p-3 rounded-xl border border-slate-200">
                    <strong className={graded.isCorrect ? 'text-emerald-700' : 'text-rose-700'}>
                      {graded.isCorrect ? 'Benar!' : 'Kurang tepat.'}
                    </strong>{' '}
                    {q.explanationId}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
