import type { ExamQuestion, Examination } from '../types/soul';

export interface ScoredExamResult {
  objectiveScore: number;
  objectiveMaxMarks: number;
  hasDescriptiveQuestions: boolean;
  totalMaxMarks: number;
  percentage: number;
  gradeLabel: string;
  questionBreakdown: {
    questionId: string;
    isObjective: boolean;
    awardedMarks: number;
    maxMarks: number;
    isCorrect: boolean | null;
    studentAnswer: string;
    correctAnswer?: string;
    explanation: string;
  }[];
}

export function isObjectiveQuestion(type: ExamQuestion['type']): boolean {
  return type === 'mcq' || type === 'true_false' || type === 'fill_blank';
}

export function normalizeAnswerText(value: string | undefined): string {
  return (value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function scoreExamSubmission(
  questions: ExamQuestion[],
  answers: Record<string, string>
): ScoredExamResult {
  let objectiveScore = 0;
  let objectiveMaxMarks = 0;
  let totalMaxMarks = 0;
  let hasDescriptiveQuestions = false;

  const questionBreakdown = questions.map((q) => {
    totalMaxMarks += q.marks;
    const rawStudentAnswer = answers[q.id] ?? '';

    if (isObjectiveQuestion(q.type)) {
      objectiveMaxMarks += q.marks;
      const expected = normalizeAnswerText(q.correctAnswer);
      const actual = normalizeAnswerText(rawStudentAnswer);
      const isCorrect = expected.length > 0 && actual === expected;
      const awardedMarks = isCorrect ? q.marks : 0;
      objectiveScore += awardedMarks;

      return {
        questionId: q.id,
        isObjective: true,
        awardedMarks,
        maxMarks: q.marks,
        isCorrect,
        studentAnswer: rawStudentAnswer,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      };
    }

    hasDescriptiveQuestions = true;
    return {
      questionId: q.id,
      isObjective: false,
      awardedMarks: 0,
      maxMarks: q.marks,
      isCorrect: null,
      studentAnswer: rawStudentAnswer,
      explanation: q.explanation,
    };
  });

  const denom = objectiveMaxMarks > 0 ? objectiveMaxMarks : Math.max(totalMaxMarks, 1);
  const percentage = Math.round((objectiveScore / denom) * 100);
  const gradeLabel = classifyScoreBand(percentage);

  return {
    objectiveScore,
    objectiveMaxMarks,
    hasDescriptiveQuestions,
    totalMaxMarks,
    percentage,
    gradeLabel,
    questionBreakdown,
  };
}

export function classifyScoreBand(percentage: number): string {
  if (percentage >= 90) return 'Distinction';
  if (percentage >= 75) return 'First Division';
  if (percentage >= 60) return 'Proficient';
  if (percentage >= 40) return 'Developing';
  return 'Needs Practice';
}

/**
 * Strips answer keys and explanations before an exam is rendered in active-taking mode
 * so answers are never exposed to the student before submission.
 */
export function sanitizeExamForStudentAttempt(exam: Examination): Examination {
  return {
    ...exam,
    questions: exam.questions.map((q) => ({
      id: q.id,
      type: q.type,
      prompt: q.prompt,
      options: q.options ? [...q.options] : undefined,
      marks: q.marks,
      explanation: '',
    })),
  };
}

export function formatCountdownSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
