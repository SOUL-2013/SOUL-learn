import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FolderKanban,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useToast } from '../../context/ToastContext';
import { computeCompletionStats } from '../../utils/academicFilters';
import { EmptyState, PageHeader } from '../../components/ui/StateViews';

const LINKED_STUDENTS = [
  {
    uid: 'sandbox_student',
    name: 'Aarav Sen',
    board: 'WBBSE',
    classLevel: 10,
    school: 'Kolkata Model High School',
    streakDays: 1,
    dailyGoalMinutes: 45,
  },
];

export function ParentDashboardPage() {
  const { account } = useAuth();
  const { lessons, lessonProgress, studyPlans, submissions, assignments, announcements } = useWorkspace();
  const { showToast } = useToast();

  const [linkedUid, setLinkedUid] = useState(LINKED_STUDENTS[0].uid);
  const [linkRequestEmail, setLinkRequestEmail] = useState('');
  const activeWard = LINKED_STUDENTS.find((s) => s.uid === linkedUid) || LINKED_STUDENTS[0];

  const stats = computeCompletionStats(lessons, lessonProgress);
  const parentNotices = announcements.filter((a) => a.targetRole === 'all' || a.targetRole === 'parent');

  const handleRequestLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkRequestEmail.trim()) return;
    showToast(
      'Guardian link request recorded',
      'success',
      `Verification request prepared for ${linkRequestEmail.trim()}. Only verified linked students appear here.`
    );
    setLinkRequestEmail('');
  };

  return (
    <div className="space-y-8">
      <PageHeader
        kicker={`Guardian Portal · Linked Student: ${activeWard.name}`}
        title={`Welcome, ${account?.displayName || 'Parent / Guardian'}`}
        description={`Monitoring ${activeWard.name} (${activeWard.board} · Class ${activeWard.classLevel}). Only authorized linked student records are displayed.`}
        actions={
          <select
            aria-label="Select linked student"
            value={linkedUid}
            onChange={(e) => setLinkedUid(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            {LINKED_STUDENTS.map((s) => (
              <option key={s.uid} value={s.uid}>
                {s.name} ({s.board} Class {s.classLevel})
              </option>
            ))}
          </select>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Lessons Completed</span>
            <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {stats.completedCount} / {lessons.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">{stats.completionRate}% overall completion</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Study Plan Tasks</span>
            <CalendarDays className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {studyPlans.filter((p) => p.completed).length} / {studyPlans.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Scheduled revision items</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Exam Attempts</span>
            <ClipboardCheck className="h-4 w-4 text-violet-600 dark:text-violet-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {submissions.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Submitted assessments</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Active Assignments</span>
            <FolderKanban className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {assignments.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Upcoming deadlines</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Guardian Notices</h2>
            <Link to="/parent/progress" className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Detailed Progress
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {parentNotices.map((notice) => (
              <div key={notice.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">{notice.authorName}</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">{notice.title}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{notice.body}</p>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleRequestLink}
          className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <UserCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Link Another Student Account
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Student links require verified guardian consent and approval under SOUL Learn privacy safeguards.
          </p>
          <div className="mt-4">
            <label htmlFor="parent-link-email" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Student Account Email
            </label>
            <input
              id="parent-link-email"
              type="email"
              required
              value={linkRequestEmail}
              onChange={(e) => setLinkRequestEmail(e.target.value)}
              placeholder="student@example.in"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <button
            type="submit"
            className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Request Verification Link
          </button>
        </form>
      </div>
    </div>
  );
}

export function ParentProgressPage() {
  const { lessons, lessonProgress, studyPlans } = useWorkspace();
  const completedIds = new Set(lessonProgress.filter((p) => p.completed).map((p) => p.lessonId));

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Academic Tracking"
        title="Student Learning Progress"
        description="Lesson completion log and scheduled study planner tasks for your linked student."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <BarChart3 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Curriculum Lessons Status
          </div>
          <ul className="mt-4 space-y-2.5">
            {lessons.map((lesson) => {
              const done = completedIds.has(lesson.id);
              return (
                <li
                  key={lesson.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm dark:border-slate-800"
                >
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{lesson.title}</p>
                    <p className="text-xs text-slate-500">
                      {lesson.board} · Class {lesson.classLevel} · {lesson.subject}
                    </p>
                  </div>
                  <span
                    className={`flex items-center gap-1 text-xs font-semibold ${
                      done ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'
                    }`}
                  >
                    {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                    {done ? 'Completed' : 'In Progress'}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Daily Study Planner</h2>
          <ul className="mt-4 space-y-2.5">
            {studyPlans.map((plan) => (
              <li
                key={plan.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm dark:border-slate-800"
              >
                <div>
                  <p className={`font-semibold ${plan.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                    {plan.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {plan.subject} · {plan.scheduledDate}
                  </p>
                </div>
                <span className="font-mono text-xs tabular-nums text-slate-500">{plan.durationMinutes} min</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export function ParentResultsPage() {
  const { submissions } = useWorkspace();

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Assessment Reports"
        title="Exam Results"
        description="Review scores and teacher feedback for completed exams."
      />

      {submissions.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="h-6 w-6" />}
          title="No exam results yet"
          description="Scores and teacher evaluations will appear here once your linked student submits an assessment."
        />
      ) : (
        <div className="space-y-4">
          {submissions.map((sub) => (
            <div key={sub.id} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {sub.subject} · Submitted {new Date(sub.submittedAt).toLocaleDateString()}
                  </p>
                  <h3 className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">{sub.examTitle}</h3>
                </div>
                <p className="font-mono text-xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
                  {sub.totalScore} / {sub.maxMarks}
                </p>
              </div>
              {sub.feedback && (
                <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                  Teacher Feedback: {sub.feedback}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ParentAssignmentsPage() {
  const { assignments } = useWorkspace();

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Homework Schedule"
        title="Assigned Tasks & Deadlines"
        description="Keep track of upcoming homework assignments and mark distributions."
      />

      {assignments.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" />}
          title="No active assignments"
          description="Published class assignments will appear here."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {assignments.map((a) => (
            <div key={a.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                {a.board} · Class {a.classLevel} · {a.subject}
              </p>
              <h3 className="mt-1 font-bold text-slate-900 dark:text-white">{a.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{a.description}</p>
              <p className="mt-3 font-mono text-xs text-slate-500">
                Due {a.dueDate} · Faculty: {a.teacherName}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ParentSettingsPage() {
  const { showToast } = useToast();
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [examAlerts, setExamAlerts] = useState(true);
  const [communitySafety, setCommunitySafety] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Guardian preferences updated', 'success', 'Privacy and notification controls saved.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="DPDP Minor Protection"
        title="Consent & Guardian Settings"
        description="Manage guardian consent, progress digests, and safe-learning notifications."
      />

      <form
        onSubmit={handleSave}
        className="max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Guardian oversight is active. Private student profile details and learning records are never shared publicly.
          </span>
        </div>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
          <span>
            <span className="block font-semibold text-slate-900 dark:text-white">Weekly Progress Summary</span>
            <span className="text-xs text-slate-500">Receive weekly lesson completion and study streak summaries.</span>
          </span>
          <input
            type="checkbox"
            checked={weeklyDigest}
            onChange={(e) => setWeeklyDigest(e.target.checked)}
            className="h-4 w-4 rounded"
          />
        </label>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
          <span>
            <span className="block font-semibold text-slate-900 dark:text-white">Exam Result Alerts</span>
            <span className="text-xs text-slate-500">Notify when new examination scores or faculty feedback are published.</span>
          </span>
          <input
            type="checkbox"
            checked={examAlerts}
            onChange={(e) => setExamAlerts(e.target.checked)}
            className="h-4 w-4 rounded"
          />
        </label>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
          <span>
            <span className="block font-semibold text-slate-900 dark:text-white">Moderated Community Mode</span>
            <span className="text-xs text-slate-500">Restrict student participation to moderated academic Q&A channels.</span>
          </span>
          <input
            type="checkbox"
            checked={communitySafety}
            onChange={(e) => setCommunitySafety(e.target.checked)}
            className="h-4 w-4 rounded"
          />
        </label>

        <button
          type="submit"
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Save Guardian Settings
        </button>
      </form>
    </div>
  );
}
