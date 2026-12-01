import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Flag, Play, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useToast } from '../../context/ToastContext';
import {
  classifyScoreBand,
  formatCountdownSeconds,
  sanitizeExamForStudentAttempt,
  scoreExamSubmission,
} from '../../utils/examScoring';
import type { Examination, Submission } from '../../types/soul';
import { EmptyState, PageHeader } from '../../components/ui/StateViews';

export function StudentExamsPage() {
  const { account, studentProfile } = useAuth();
  const { examinations, submitExamAttempt } = useWorkspace();
  const { showToast, confirmAction } = useToast();
  const navigate = useNavigate();

  const [activeExamSource, setActiveExamSource] = useState<Examination | null>(null);
  const [safeExam, setSafeExam] = useState<Examination | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [markedReview, setMarkedReview] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);

  const startExam = (exam: Examination) => {
    setActiveExamSource(exam);
    setSafeExam(sanitizeExamForStudentAttempt(exam));
    setCurrentIdx(0);
    setAnswers({});
    setMarkedReview({});
    setSecondsLeft(exam.durationMinutes * 60);
  };

  const handleFinalizeSubmit = async (autoTimeout = false) => {
    if (!activeExamSource || !safeExam) return;
    if (!autoTimeout) {
      const ok = await confirmAction({
        title: 'Submit Examination?',
        description: `You have answered ${Object.keys(answers).filter((k) => answers[k]?.trim()).length} of ${safeExam.questions.length} questions. Objective questions will be scored immediately.`,
        confirmLabel: 'Submit Exam',
      });
      if (!ok) return;
    }

    const scored = scoreExamSubmission(activeExamSource.questions, answers);
    const now = new Date().toISOString();
    const submission: Submission = {
      id: `sub_${Date.now()}`,
      examId: activeExamSource.id,
      examTitle: activeExamSource.title,
      subject: activeExamSource.subject,
      studentUid: account?.uid || 'sandbox_student',
      studentName: studentProfile?.fullName || account?.displayName || 'Student',
      answers,
      objectiveScore: scored.objectiveScore,
      descriptiveScore: 0,
      totalScore: scored.objectiveScore,
      maxMarks: activeExamSource.totalMarks,
      status: scored.hasDescriptiveQuestions ? 'submitted' : 'evaluated',
      feedback: scored.hasDescriptiveQuestions
        ? 'Objective section auto-scored. Descriptive answer awaiting teacher evaluation.'
        : 'All objective questions evaluated.',
      submittedAt: now,
      updatedAt: now,
    };

    await submitExamAttempt(submission);
    showToast('Examination submitted', 'success', `Objective score: ${scored.objectiveScore}/${scored.objectiveMaxMarks}`);
    setActiveExamSource(null);
    setSafeExam(null);
    navigate('/student/results');
  };

  useEffect(() => {
    if (!safeExam) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          void handleFinalizeSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [safeExam?.id]);

  if (safeExam) {
    const q = safeExam.questions[currentIdx];
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {safeExam.board} · Class {safeExam.classLevel} · {safeExam.subject}
            </p>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">{safeExam.title}</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white">
              <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              {formatCountdownSeconds(secondsLeft)}
            </div>
            <button
              type="button"
              onClick={() => void handleFinalizeSubmit(false)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Send className="h-3.5 w-3.5" />
              Submit Exam
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Question {currentIdx + 1} of {safeExam.questions.length} · {q.type.replace('_', ' ')}</span>
              <span className="font-mono tabular-nums">{q.marks} marks</span>
            </div>
            <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">{q.prompt}</h2>

            <div className="mt-5">
              {(q.type === 'mcq' || q.type === 'true_false') && q.options && (
                <div className="space-y-2.5">
                  {q.options.map((opt) => (
                    <label
                      key={opt}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm ${
                        answers[q.id] === opt
                          ? 'border-blue-600 bg-blue-50/70 font-medium text-blue-900 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-100'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-950'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q_${q.id}`}
                        checked={answers[q.id] === opt}
                        onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              )}

              {q.type === 'fill_blank' && (
                <div>
                  <label htmlFor="exam-fill" className="block text-xs font-medium text-slate-500">
                    Type your exact answer
                  </label>
                  <input
                    id="exam-fill"
                    type="text"
                    value={answers[q.id] || ''}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Enter answer..."
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              )}

              {(q.type === 'short_answer' || q.type === 'long_answer') && (
                <div>
                  <label htmlFor="exam-desc" className="block text-xs font-medium text-slate-500">
                    Written Response (Evaluated by Teacher)
                  </label>
                  <textarea
                    id="exam-desc"
                    rows={q.type === 'long_answer' ? 6 : 4}
                    value={answers[q.id] || ''}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Write your clear explanation..."
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setMarkedReview((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  markedReview[q.id]
                    ? 'border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                    : 'border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                {markedReview[q.id] ? 'Marked for Review' : 'Mark for Review'}
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40 dark:border-slate-700"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentIdx >= safeExam.questions.length - 1}
                  onClick={() => setCurrentIdx((i) => Math.min(safeExam.questions.length - 1, i + 1))}
                  className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-40 dark:bg-blue-600"
                >
                  Next
                </button>
              </div>
            </div>
          </div>

          <aside className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Question Navigator</h2>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {safeExam.questions.map((item, idx) => {
                const answered = Boolean(answers[item.id]?.trim());
                const flagged = Boolean(markedReview[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-10 rounded-lg border font-mono text-xs font-semibold ${
                      idx === currentIdx
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : flagged
                        ? 'border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
                        : answered
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="SOUL Exam Centre"
        title="Timed Examinations & Practice Tests"
        description="Answer keys remain protected until submission. Objective items score immediately."
      />

      <div className="grid gap-5 md:grid-cols-2">
        {examinations.map((exam) => (
          <article
            key={exam.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                {exam.board} · Class {exam.classLevel} · {exam.subject} · {exam.examType} test
              </p>
              <h2 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">{exam.title}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{exam.description}</p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {exam.questions.length} Qs · {exam.totalMarks} marks · {exam.durationMinutes} min
              </span>
              <button
                type="button"
                onClick={() => startExam(exam)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Play className="h-3.5 w-3.5" />
                Start Examination
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function StudentResultsPage() {
  const { submissions, examinations } = useWorkspace();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Assessment Analytics"
        title="Examination Results & Explanations"
        description="Review scored submissions, teacher evaluations, and question explanations."
      />

      {submissions.length === 0 ? (
        <EmptyState
          title="No examination attempts yet"
          description="Complete a chapter or subject test in the SOUL Exam Centre to view your results here."
        />
      ) : (
        <div className="space-y-4">
          {submissions.map((sub) => {
            const pct = Math.round((sub.totalScore / Math.max(1, sub.maxMarks)) * 100);
            const exam = examinations.find((e) => e.id === sub.examId);
            const isExpanded = expandedId === sub.id;
            return (
              <div
                key={sub.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {sub.subject} · {sub.status === 'evaluated' ? 'Evaluated' : 'Pending Descriptive Grading'}
                    </p>
                    <h2 className="mt-1 text-base font-bold text-slate-900 dark:text-white">{sub.examTitle}</h2>
                    {sub.feedback && (
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{sub.feedback}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
                      {sub.totalScore} / {sub.maxMarks}
                    </p>
                    <p className="text-xs font-medium text-slate-500">
                      {pct}% · {classifyScoreBand(pct)}
                    </p>
                  </div>
                </div>

                {exam && (
                  <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : sub.id)}
                      className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      {isExpanded ? 'Hide Question Explanations' : 'Review Answer Explanations'}
                    </button>
                    {isExpanded && (
                      <div className="mt-4 space-y-3">
                        {exam.questions.map((q, idx) => (
                          <div key={q.id} className="rounded-xl bg-slate-50 p-3.5 text-xs dark:bg-slate-950">
                            <p className="font-semibold text-slate-900 dark:text-white">
                              Q{idx + 1}. {q.prompt}
                            </p>
                            <p className="mt-1 text-slate-600 dark:text-slate-300">
                              Your response: <span className="font-medium">{sub.answers[q.id] || 'No answer'}</span>
                              {q.correctAnswer ? ` · Key: ${q.correctAnswer}` : ''}
                            </p>
                            <p className="mt-1 text-slate-500 dark:text-slate-400">
                              Explanation: {q.explanation}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
