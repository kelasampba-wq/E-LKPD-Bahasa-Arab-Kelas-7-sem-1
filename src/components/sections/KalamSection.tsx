import React from 'react';
import {
  AbilityTier,
  KalamContent,
  KalamSubmissionRecord,
  MaharahActivityResult,
  StudentGender,
  StudentProfile,
} from '../../types/elkpd';
import { StructuredKalamPanel } from './StructuredKalamPanel';

interface KalamSectionProps {
  student: StudentProfile;
  tier: AbilityTier;
  darsNumber: number;
  darsTitle: string;
  content: KalamContent;
  existingResult?: MaharahActivityResult;
  onComplete: (result: MaharahActivityResult) => void;
  onGenderChanged?: (gender: StudentGender) => void;
}

export const KalamSection: React.FC<KalamSectionProps> = ({
  student,
  tier,
  darsNumber,
  onComplete,
  onGenderChanged,
}) => {
  const handleSubmissionSaved = (submission: KalamSubmissionRecord) => {
    onComplete({
      completed: true,
      pendingTeacherGrade: submission.status !== 'SUDAH_DINILAI',
      kalamSubmissionId: submission.id,
      kalamAttemptNumber: submission.attemptNumber,
      score: submission.teacherGrade?.totalScore ?? 0,
      details:
        submission.status === 'SUDAH_DINILAI' && submission.teacherGrade
          ? `Nilai resmi guru (Percobaan ke-${submission.attemptNumber}): ${submission.teacherGrade.totalScore}/100`
          : `4 rekaman Percakapan Lisan tersimpan (Percobaan ke-${submission.attemptNumber}) — Menunggu Penilaian Guru`,
      completedAt: submission.submittedAt,
    });
  };

  return (
    <StructuredKalamPanel
      student={student}
      darsNumber={darsNumber}
      tier={tier}
      context="latihan"
      onSubmissionSaved={handleSubmissionSaved}
      onGenderChanged={onGenderChanged}
    />
  );
};
