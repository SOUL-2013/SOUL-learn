import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Code2,
  PlayCircle,
  Terminal,
  Video,
} from 'lucide-react';
import { BOARDS, CLASS_LEVELS, SUBJECTS_LIST } from '../../data/sampleCurriculum';
import { CODING_COURSES, CODING_MODULES } from '../../data/codingCourses';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useToast } from '../../context/ToastContext';
import { filterCourses, getAdjacentLessons, groupLessonsByChapter } from '../../utils/academicFilters';
import type { BoardType } from '../../types/soul';
import { EmptyState, MediaImage, PageHeader } from '../../components/ui/StateViews';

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

export function StudentCoursesPage() {
  const { account, studentProfile } = useAuth();
  const { courses, lessons } = useWorkspace();
  const [searchParams] = useSearchParams();

  const initialSubject = searchParams.get('subject') || 'ALL';
  const [catalogTab, setCatalogTab] = useState<'coding' | 'school'>(
    initialSubject !== 'ALL' ? 'school' : 'coding'
  );

  const [boardFilter, setBoardFilter] = useState<BoardType | 'ALL'>(studentProfile?.board || 'ALL');
  const [classFilter, setClassFilter] = useState<number | 'ALL'>('ALL');
  const [subjectFilter, setSubjectFilter] = useState<string>(initialSubject);
  const [query, setQuery] = useState(searchParams.get('q') || '');

  const completedCodingIds = useMemo(() => readCompletedCodingIds(account?.uid), [account?.uid]);

  const filteredCodingTracks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CODING_COURSES;
    return CODING_COURSES.filter((track) => {
      if (
        track.title.toLowerCase().includes(q) ||
        track.description.toLowerCase().includes(q) ||
        track.id.toLowerCase().includes(q)
      ) {
        return true;
      }
      return CODING_MODULES.some(
        (m) =>
          m.courseId === track.id &&
          (m.title.toLowerCase().includes(q) || m.concept.toLowerCase().includes(q))
      );
    });
  }, [query]);

  const filtered = useMemo(
    () =>
      filterCourses(courses, {
        board: boardFilter,
        classLevel: classFilter,
        subject: subjectFilter,
        query,
      }),
    [courses, boardFilter, classFilter, subjectFilter, query]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="SOUL Interactive Coding Academy"
        title="HTML, CSS & Python Full Courses"
        description="Complete hands-on coding tracks with live browser preview, real Python execution, and automated challenge verification."
        actions={
          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setCatalogTab('coding')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                catalogTab === 'coding'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              HTML · CSS · Python ({CODING_MODULES.length})
            </button>
            <button
              type="button"
              onClick={() => setCatalogTab('school')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                catalogTab === 'school'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              School Reference ({courses.length})
            </button>
          </div>
        }
      />

      {catalogTab === 'coding' ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-900 dark:text-white">
                Overall Progress: {completedCodingIds.length} / {CODING_MODULES.length} modules
              </span>
              <span aria-hidden="true">·</span>
              <span>Instant in-browser execution & challenge checks</span>
            </div>
            <div className="flex items-center gap-3">
              <label htmlFor="coding-search" className="sr-only">Search coding modules</label>
              <input
                id="coding-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search HTML, CSS, Python topics..."
                className="w-64 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <Link
                to="/student/coding-lab?mode=playground"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Terminal className="h-3.5 w-3.5" />
                Free Playground
              </Link>
            </div>
          </div>

          {filteredCodingTracks.length === 0 ? (
            <EmptyState
              title="No coding tracks match your search"
              description="Clear the search keyword to browse HTML5, CSS3, and Python modules."
              action={
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
                >
                  Clear Search
                </button>
              }
            />
          ) : (
            <div className="space-y-6">
              {filteredCodingTracks.map((track) => {
                const trackMods = CODING_MODULES.filter((m) => m.courseId === track.id);
                const doneCount = trackMods.filter((m) => completedCodingIds.includes(m.id)).length;
                const nextMod =
                  trackMods.find((m) => !completedCodingIds.includes(m.id)) || trackMods[0];
                const pct = Math.round((doneCount / Math.max(1, trackMods.length)) * 100);

                return (
                  <section
                    key={track.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-center dark:border-slate-800">
                      <div className="max-w-2xl">
                        <p className="font-mono text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                          {track.id.toUpperCase()} Track · {track.level} · {track.totalMinutes} min total
                        </p>
                        <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                          {track.title}
                        </h2>
                        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                          {track.description}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
                        <div className="font-mono text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                          {doneCount} / {trackMods.length} completed ({pct}%)
                        </div>
                        <div className="h-2 w-48 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            style={{ width: `${pct}%` }}
                            className="h-full bg-blue-600 transition-all dark:bg-blue-500"
                          />
                        </div>
                        {nextMod && (
                          <Link
                            to={`/student/coding-lab?course=${track.id}&module=${nextMod.id}`}
                            className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                          >
                            <Code2 className="h-3.5 w-3.5" />
                            {doneCount > 0 ? 'Continue Track' : 'Start Course'}
                            <ChevronRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {trackMods.map((mod) => {
                        const isDone = completedCodingIds.includes(mod.id);
                        return (
                          <Link
                            key={mod.id}
                            to={`/student/coding-lab?course=${track.id}&module=${mod.id}`}
                            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition-colors hover:border-blue-400 hover:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-blue-600 dark:hover:bg-slate-950"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                                  {mod.title}
                                </h3>
                                {isDone ? (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <PlayCircle className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                                )}
                              </div>
                              <p className="mt-1.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                                {mod.concept}
                              </p>
                            </div>
                            <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                              <span>{mod.durationMinutes} min</span>
                              <span className="font-sans font-semibold text-blue-600 dark:text-blue-400">
                                {isDone ? 'Review →' : 'Practice →'}
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Secondary School Reference Filter Bar */}
          <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <label htmlFor="cf-board" className="block text-xs font-medium text-slate-500">Board</label>
              <select
                id="cf-board"
                value={boardFilter}
                onChange={(e) => setBoardFilter(e.target.value as BoardType | 'ALL')}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="ALL">All Boards</option>
                {BOARDS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cf-class" className="block text-xs font-medium text-slate-500">Class</label>
              <select
                id="cf-class"
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="ALL">All Classes (1–12)</option>
                {CLASS_LEVELS.map((c) => (
                  <option key={c} value={c}>Class {c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cf-subject" className="block text-xs font-medium text-slate-500">Subject</label>
              <select
                id="cf-subject"
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="ALL">All Subjects</option>
                {SUBJECTS_LIST.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cf-search" className="block text-xs font-medium text-slate-500">Search</label>
              <input
                id="cf-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Keyword..."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No courses match these filters"
              description="Try clearing your board, class, or keyword filter to explore available modules."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setBoardFilter('ALL');
                    setClassFilter('ALL');
                    setSubjectFilter('ALL');
                    setQuery('');
                  }}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
                >
                  Reset Filters
                </button>
              }
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((course) => {
                const firstLesson = lessons.find((l) => l.courseId === course.id);
                const lessonCount = lessons.filter((l) => l.courseId === course.id).length;
                return (
                  <article
                    key={course.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="h-40 overflow-hidden border-b border-slate-200 dark:border-slate-800">
                      <MediaImage
                        src={course.coverImage}
                        alt={course.title}
                        fallbackTitle={course.subject}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {course.board} · Class {course.classLevel} · {course.subject}
                      </p>
                      <h2 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                        {course.title}
                      </h2>
                      <p className="mt-2 flex-1 text-sm text-slate-600 dark:text-slate-300">
                        {course.description}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-800">
                        <span className="font-mono text-xs text-slate-500">
                          {lessonCount} lesson{lessonCount === 1 ? '' : 's'}
                        </span>
                        {firstLesson ? (
                          <Link
                            to={`/student/lessons/${firstLesson.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                          >
                            Start Lesson <ChevronRight className="h-3.5 w-3.5" />
                          </Link>
                        ) : (
                          <Link
                            to="/student/subjects"
                            className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                          >
                            View Tree
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function StudentSubjectsPage() {
  const { studentProfile } = useAuth();
  const { courses, lessons, lessonProgress } = useWorkspace();
  const [board, setBoard] = useState<BoardType | 'ALL'>(studentProfile?.board || 'ALL');

  const visibleCourses = board === 'ALL' ? courses : courses.filter((c) => c.board === board);

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Board → Class → Subject → Chapter → Topic → Lesson"
        title="Curriculum Hierarchy"
        description="Navigate structured chapters and topics across school boards."
        actions={
          <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            {(['ALL', ...BOARDS] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBoard(b)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                  board === b
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        }
      />

      <div className="space-y-5">
        {visibleCourses.map((course) => {
          const courseLessons = lessons.filter((l) => l.courseId === course.id);
          const chapters = groupLessonsByChapter(courseLessons);
          return (
            <section
              key={course.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                {course.board} · Class {course.classLevel} · {course.subject}
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{course.title}</h2>
              {chapters.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">Lessons for this module are being prepared.</p>
              ) : (
                <div className="mt-4 space-y-4">
                  {chapters.map((chap) => (
                    <div key={chap.chapterTitle} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {chap.chapterTitle}
                      </h3>
                      <div className="mt-3 space-y-2">
                        {chap.lessons.map((lesson) => {
                          const prog = lessonProgress.find((p) => p.lessonId === lesson.id);
                          return (
                            <Link
                              key={lesson.id}
                              to={`/student/lessons/${lesson.id}`}
                              className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3.5 py-2.5 text-sm hover:bg-blue-50/70 dark:bg-slate-950 dark:hover:bg-blue-950/30"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-medium text-slate-900 dark:text-white">
                                  {lesson.topicTitle} — {lesson.title}
                                </p>
                                <p className="text-xs text-slate-500">{lesson.durationMinutes} min</p>
                              </div>
                              <div className="flex shrink-0 items-center gap-2 text-xs">
                                {prog?.completed && (
                                  <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                                    <CheckCircle2 className="h-4 w-4" /> Completed
                                  </span>
                                )}
                                <PlayCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function StudentLessonsPage() {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  const { studentProfile } = useAuth();
  const { lessons, lessonProgress, toggleLessonCompleted, toggleLessonBookmark } = useWorkspace();
  const { showToast } = useToast();

  const currentLesson =
    lessons.find((l) => l.id === lessonId) ||
    lessons.find((l) => l.board === studentProfile?.board) ||
    lessons[0];

  const [langMode, setLangMode] = useState<'en' | 'bn'>(
    studentProfile?.preferredLanguage === 'Bengali' ? 'bn' : 'en'
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<string, boolean>>({});

  if (!currentLesson) {
    return <EmptyState title="No lessons available" description="Check back soon for new lessons." />;
  }

  const prog = lessonProgress.find((p) => p.lessonId === currentLesson.id);
  const isCompleted = prog?.completed ?? false;
  const isBookmarked = prog?.bookmarked ?? false;
  const { previous, next } = getAdjacentLessons(lessons, currentLesson.id);

  const handleToggleComplete = async () => {
    await toggleLessonCompleted(currentLesson);
    showToast(
      isCompleted ? 'Lesson marked incomplete' : 'Lesson completed (+25 pts)',
      'success',
      currentLesson.title
    );
  };

  const handleToggleBookmark = async () => {
    await toggleLessonBookmark(currentLesson);
    showToast(
      isBookmarked ? 'Bookmark removed' : 'Lesson bookmarked',
      'info',
      currentLesson.title
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
            {currentLesson.board} · Class {currentLesson.classLevel} · {currentLesson.subject} · {currentLesson.chapterTitle}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {langMode === 'bn' && currentLesson.titleBn ? currentLesson.titleBn : currentLesson.title}
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Topic: {currentLesson.topicTitle} · {currentLesson.durationMinutes} min · Original Sample Lesson
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {currentLesson.contentBn && (
            <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setLangMode('en')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                  langMode === 'en' ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLangMode('bn')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                  langMode === 'bn' ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                বাংলা
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleToggleBookmark}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold ${
              isBookmarked
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-200'
            }`}
          >
            <Bookmark className="h-4 w-4" />
            {isBookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>

          <button
            type="button"
            onClick={handleToggleComplete}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white ${
              isCompleted ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {isCompleted ? 'Completed' : 'Mark as Completed'}
          </button>
        </div>
      </div>

      {/* Lesson Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {lessons.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => navigate(`/student/lessons/${l.id}`)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
              l.id === currentLesson.id
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {l.subject}: {l.title}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Learning Objectives */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Learning Objectives</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
              {currentLesson.objectives.map((obj) => (
                <li key={obj}>{obj}</li>
              ))}
            </ul>
          </section>

          {/* Core Content */}
          <article className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Lesson Notes</h2>
            <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {langMode === 'bn' && currentLesson.contentBn
                ? currentLesson.contentBn
                : currentLesson.contentEn}
            </div>

            {currentLesson.diagramImage && (
              <figure className="mt-6 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <MediaImage
                  src={currentLesson.diagramImage}
                  alt={currentLesson.diagramCaption || currentLesson.title}
                  className="max-h-96 w-full object-cover"
                />
                {currentLesson.diagramCaption && (
                  <figcaption className="bg-slate-50 px-4 py-2.5 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-400">
                    {currentLesson.diagramCaption}
                  </figcaption>
                )}
              </figure>
            )}
          </article>

          {/* Practice Questions */}
          {currentLesson.practiceQuestions.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Practice Check</h2>
              <div className="mt-4 space-y-5">
                {currentLesson.practiceQuestions.map((pq, qIdx) => {
                  const chosen = selectedAnswers[pq.id];
                  const isChecked = checkedQuestions[pq.id];
                  const correct = chosen === pq.correctIndex;
                  return (
                    <div key={pq.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Q{qIdx + 1}. {langMode === 'bn' && pq.questionBn ? pq.questionBn : pq.question}
                      </p>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {pq.options.map((opt, optIdx) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setSelectedAnswers((prev) => ({ ...prev, [pq.id]: optIdx }))}
                            className={`rounded-lg border px-3 py-2 text-left text-xs font-medium ${
                              chosen === optIdx
                                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200'
                                : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          disabled={chosen === undefined}
                          onClick={() => setCheckedQuestions((prev) => ({ ...prev, [pq.id]: true }))}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40 dark:bg-blue-600"
                        >
                          Check Answer
                        </button>
                        {isChecked && (
                          <p className={`text-xs font-medium ${correct ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                            {correct ? 'Correct — ' : 'Try reviewing — '}
                            {pq.explanation}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Right Column: Important Points, Summary, Video Resource */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Important Points</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              {currentLesson.importantPoints.map((pt) => (
                <li key={pt} className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-950">
                  {pt}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Chapter Summary</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {currentLesson.summary}
            </p>
            {currentLesson.videoLabel && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                <Video className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                {currentLesson.videoLabel}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Previous & Next Lesson Navigation */}
      <div className="flex items-center justify-between border-t border-slate-200 pt-5 dark:border-slate-800">
        {previous ? (
          <Link
            to={`/student/lessons/${previous.id}`}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous: {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            to={`/student/lessons/${next.id}`}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-blue-600"
          >
            Next: {next.title}
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
