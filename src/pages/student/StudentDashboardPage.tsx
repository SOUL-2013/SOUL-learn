import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Flame,
  PlayCircle,
  Terminal,
} from 'lucide-react';
import { BOARDS, CLASS_LEVELS } from '../../data/sampleCurriculum';
import { CODING_COURSES, CODING_MODULES } from '../../data/codingCourses';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useToast } from '../../context/ToastContext';
import { computeCompletionStats, computeDailyStudyGoalProgress } from '../../utils/academicFilters';
import type { BoardType, LanguageType } from '../../types/soul';
import { PageHeader } from '../../components/ui/StateViews';

function readCompletedCodingIds(uid?: string): string[] {
  try {
    const raw = localStorage.getItem(`soul_coding_progress_v1_${uid || 'guest'}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function StudentDashboardPage() {
  const { account, studentProfile, completeStudentOnboarding } = useAuth();
  const {
    lessons,
    lessonProgress,
    studyPlans,
    examinations,
    submissions,
    announcements,
  } = useWorkspace();
  const { showToast } = useToast();

  // Inline onboarding state for newly signed-in Google students without a studentProfile
  const [onbName, setOnbName] = useState(account?.displayName || '');
  const [onbBoard, setOnbBoard] = useState<BoardType>('WBBSE');
  const [onbClass, setOnbClass] = useState(10);
  const [onbLang, setOnbLang] = useState<LanguageType>('English');
  const [onbSchool, setOnbSchool] = useState('');
  const [onbGuardian, setOnbGuardian] = useState('');
  const [onbConsent, setOnbConsent] = useState(true);
  const [savingOnb, setSavingOnb] = useState(false);

  const completedCodingIds = useMemo(() => readCompletedCodingIds(account?.uid), [account?.uid]);

  const handleSaveOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onbName.trim() || !onbConsent) {
      showToast('Complete required fields', 'error', 'Enter your name and confirm guardian consent.');
      return;
    }
    setSavingOnb(true);
    try {
      await completeStudentOnboarding({
        fullName: onbName.trim(),
        board: onbBoard,
        classLevel: onbClass,
        preferredLanguage: onbLang,
        schoolName: onbSchool.trim(),
        learningInterests: ['HTML5', 'CSS3', 'Python'],
        guardianEmail: onbGuardian.trim(),
        guardianConsent: onbConsent,
      });
      showToast('Profile saved', 'success', `Tailored for ${onbBoard} Class ${onbClass}.`);
    } catch (err) {
      showToast('Could not save profile', 'error', err instanceof Error ? err.message : 'Save error');
    } finally {
      setSavingOnb(false);
    }
  };

  if (account?.role === 'student' && !studentProfile) {
    return (
      <div className="mx-auto max-w-2xl py-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Complete Your Student Onboarding
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Confirm your name, preferred language, and guardian consent to open your HTML, CSS & Python workspace.
          </p>
          <form onSubmit={handleSaveOnboarding} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="onb-name" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Full Name
                </label>
                <input
                  id="onb-name"
                  type="text"
                  required
                  value={onbName}
                  onChange={(e) => setOnbName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label htmlFor="onb-school" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  School Name (optional)
                </label>
                <input
                  id="onb-school"
                  type="text"
                  value={onbSchool}
                  onChange={(e) => setOnbSchool(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="onb-board" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Board
                </label>
                <select
                  id="onb-board"
                  value={onbBoard}
                  onChange={(e) => setOnbBoard(e.target.value as BoardType)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  {BOARDS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="onb-class" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Class
                </label>
                <select
                  id="onb-class"
                  value={onbClass}
                  onChange={(e) => setOnbClass(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  {CLASS_LEVELS.map((c) => (
                    <option key={c} value={c}>Class {c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="onb-lang" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Language
                </label>
                <select
                  id="onb-lang"
                  value={onbLang}
                  onChange={(e) => setOnbLang(e.target.value as LanguageType)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="English">English</option>
                  <option value="Bengali">Bengali</option>
                  <option value="Hindi">Hindi</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="onb-guardian" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Guardian Email (optional)
              </label>
              <input
                id="onb-guardian"
                type="email"
                value={onbGuardian}
                onChange={(e) => setOnbGuardian(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={onbConsent}
                onChange={(e) => setOnbConsent(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Guardian awareness and minor privacy consent confirmed.
            </label>
            <button
              type="submit"
              disabled={savingOnb}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {savingOnb ? 'Saving...' : 'Save & Open Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const activeLang = studentProfile?.preferredLanguage || 'English';

  const stats = computeCompletionStats(lessons, lessonProgress);
  const todayStr = new Date().toISOString().slice(0, 10);
  const dailyGoal = computeDailyStudyGoalProgress(
    studyPlans,
    todayStr,
    studentProfile?.dailyGoalMinutes || 45
  );

  const nextCodingModule =
    CODING_MODULES.find((m) => !completedCodingIds.includes(m.id)) || CODING_MODULES[0];
  const nextTrack =
    CODING_COURSES.find((c) => c.id === nextCodingModule.courseId) || CODING_COURSES[0];
  const codingPct = Math.round((completedCodingIds.length / CODING_MODULES.length) * 100);

  const bookmarkedLessons = lessons.filter((l) =>
    lessonProgress.some((p) => p.lessonId === l.id && p.bookmarked)
  );

  const weeklyBars = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    const dateKey = d.toISOString().slice(0, 10);
    const label = idx === 6 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });

    const planMins = studyPlans
      .filter((p) => p.scheduledDate === dateKey && p.completed)
      .reduce((sum, p) => sum + p.durationMinutes, 0);

    const lessonMins = lessonProgress
      .filter((p) => p.completed && p.updatedAt.slice(0, 10) === dateKey)
      .reduce((sum, p) => {
        const matched = lessons.find((l) => l.id === p.lessonId);
        return sum + (matched?.durationMinutes || 0);
      }, 0);

    const examMins = submissions
      .filter((s) => s.submittedAt.slice(0, 10) === dateKey)
      .length * 10;

    return {
      day: label,
      mins: Math.min(90, planMins + lessonMins + examMins),
    };
  });

  return (
    <div className="space-y-8">
      <PageHeader
        kicker={`Coding Academy · HTML5, CSS3 & Python · ${activeLang}`}
        title={`Welcome back, ${studentProfile?.fullName || account?.displayName || 'Learner'}`}
        description="Build real web pages and Python programs with instant in-browser execution and step-by-step challenges."
        actions={
          <Link
            to={`/student/coding-lab?course=${nextCodingModule.courseId}&module=${nextCodingModule.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
          >
            <PlayCircle className="h-4 w-4" />
            Continue Coding ({nextCodingModule.courseId.toUpperCase()})
          </Link>
        }
      />

      {/* Dynamic KPI Strip */}
      <section aria-label="Learning statistics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Coding Modules Completed</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white" data-testid="stat-coding-modules">
            {completedCodingIds.length} / {CODING_MODULES.length}
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {codingPct}% across HTML, CSS & Python
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Daily Study Goal</span>
            <CalendarDays className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {dailyGoal.completedMinutes} / {studentProfile?.dailyGoalMinutes || 45} min
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {dailyGoal.percentOfGoal}% achieved today
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Streak & Points</span>
            <Flame className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {studentProfile?.streakDays || 1} day · {studentProfile?.points || 0} pts
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400" data-testid="stat-completed-lessons">
            {stats.completedCount} / {lessons.length} optional ref lessons
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Exams Completed</span>
            <ClipboardCheck className="h-4 w-4 text-violet-600 dark:text-violet-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {submissions.length}
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {examinations.length} sample tests available
          </p>
        </div>
      </section>

      {/* Continue Learning (HTML / CSS / Python) + Weekly Progress Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Continue Coding Course</h2>
            <Link to="/student/courses" className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">
              View All 25 Modules
            </Link>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
              {nextTrack.title} · Next Recommended
            </p>
            <h3 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
              {nextCodingModule.title}
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
              {nextCodingModule.concept}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                {nextCodingModule.durationMinutes} min · Live editor & instant verification
              </span>
              <Link
                to={`/student/coding-lab?course=${nextCodingModule.courseId}&module=${nextCodingModule.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Open Coding Studio
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              HTML5, CSS3 & Python Full Tracks
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {CODING_COURSES.map((track) => {
                const trackMods = CODING_MODULES.filter((m) => m.courseId === track.id);
                const done = trackMods.filter((m) => completedCodingIds.includes(m.id)).length;
                return (
                  <Link
                    key={track.id}
                    to={`/student/coding-lab?course=${track.id}`}
                    className="rounded-xl border border-slate-200 p-4 transition-colors hover:border-blue-400 dark:border-slate-800 dark:hover:border-blue-700"
                  >
                    <p className="font-mono text-xs font-semibold uppercase text-blue-600 dark:text-blue-400">
                      {track.id} · {done}/{trackMods.length}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                      {track.title.replace(' Full Course', '')}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Weekly Activity Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Weekly Study Activity</h2>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">Minutes / day</span>
          </div>
          <div className="mt-6 flex h-44 items-end justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
            {weeklyBars.map((bar) => (
              <div key={bar.day} className="flex flex-1 flex-col items-center gap-2">
                <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                  {bar.mins}m
                </span>
                <div className="flex h-28 w-full items-end justify-center">
                  <div
                    style={{
                      height: bar.mins > 0 ? `${Math.max(12, Math.round((bar.mins / 90) * 100))}%` : '4px',
                    }}
                    className={`w-full max-w-[28px] rounded-t-md ${
                      bar.mins > 0 ? 'bg-blue-600/85 dark:bg-blue-500/85' : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  />
                </div>
                <span className="text-xs text-slate-600 dark:text-slate-400">{bar.day}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <Award className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              {completedCodingIds.length >= 1
                ? `${completedCodingIds.length} Coding Challenge${completedCodingIds.length === 1 ? '' : 's'} Solved`
                : 'Solve 1 coding challenge to unlock milestone'}
            </span>
            <Link to="/student/achievements" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
              View All
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom 3-column grid: Study Planner, Bookmarks, Upcoming Exams & Announcements */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Today’s Study Planner</h2>
            <Link to="/student/study-planner" className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Manage
            </Link>
          </div>
          <ul className="mt-4 space-y-2.5">
            {studyPlans.slice(0, 4).map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5 text-sm dark:border-slate-800"
              >
                <div className="min-w-0">
                  <p className={`truncate font-medium ${task.completed ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-100'}`}>
                    {task.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{task.subject}</p>
                </div>
                <span className="font-mono text-xs tabular-nums text-slate-500">{task.durationMinutes}m</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Bookmarked Lessons</h2>
            <Link to="/student/notes" className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">
              All Bookmarks
            </Link>
          </div>
          {bookmarkedLessons.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              No bookmarked lessons yet. Open any reference lesson and click Bookmark to save it here.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {bookmarkedLessons.map((item) => (
                <li key={item.id}>
                  <Link
                    to={`/student/lessons/${item.id}`}
                    className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2.5 text-sm hover:border-blue-400 dark:border-slate-800"
                  >
                    <Bookmark className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                    <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                      {item.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Upcoming Tests & Notices</h2>
            <Link to="/student/exams" className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Exam Centre
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {examinations.slice(0, 2).map((exam) => (
              <Link
                key={exam.id}
                to="/student/exams"
                className="block rounded-lg border border-slate-200 p-3 hover:border-blue-400 dark:border-slate-800"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {exam.board} · Class {exam.classLevel} · {exam.durationMinutes} min
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">{exam.title}</p>
              </Link>
            ))}
            {announcements.slice(0, 1).map((ann) => (
              <div key={ann.id} className="rounded-lg bg-slate-100 p-3 text-xs dark:bg-slate-800/70">
                <p className="font-semibold text-slate-900 dark:text-white">{ann.title}</p>
                <p className="mt-1 text-slate-600 dark:text-slate-300">{ann.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Coding Track Launchers */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Code2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Jump Into Coding Modules
          </div>
          <Link
            to="/student/coding-lab?mode=playground"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            <Terminal className="h-3.5 w-3.5" />
            Open Free Playground
          </Link>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {CODING_MODULES.slice(0, 9).map((mod) => (
            <Link
              key={mod.id}
              to={`/student/coding-lab?course=${mod.courseId}&module=${mod.id}`}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:text-slate-300 dark:hover:text-blue-400"
            >
              {mod.courseId.toUpperCase()} · {mod.title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
