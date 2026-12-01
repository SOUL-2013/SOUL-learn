import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  FolderKanban,
  GraduationCap,
  MessageSquare,
  Plus,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { BOARDS, CLASS_LEVELS, SUBJECTS_LIST } from '../../data/sampleCurriculum';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useToast } from '../../context/ToastContext';
import type { BoardType, ExamQuestion, ExamQuestionType } from '../../types/soul';
import { EmptyState, PageHeader } from '../../components/ui/StateViews';

export function TeacherDashboardPage() {
  const { account } = useAuth();
  const { courses, lessons, assignments, examinations, submissions, announcements } = useWorkspace();

  const pendingSubmissions = submissions.filter((s) => s.status === 'submitted');
  const isPendingApproval = account?.status === 'pending_approval';

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Teacher Workspace · WBBSE, CBSE & ICSE"
        title={`Welcome, ${account?.displayName || 'Educator'}`}
        description="Manage courses, publish bilingual lessons, create exams, and evaluate student work."
        actions={
          <Link
            to="/teacher/lessons"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Create Lesson
          </Link>
        }
      />

      {isPendingApproval && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Administrator Verification Pending</p>
            <p className="mt-0.5 text-xs">
              Your teacher registration is awaiting administrator approval before public course publishing is unlocked across school cohorts.
            </p>
          </div>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Active Courses</span>
            <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {courses.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{lessons.length} published lessons</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Assignments</span>
            <FolderKanban className="h-4 w-4 text-violet-600 dark:text-violet-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {assignments.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Across Classes 1–12</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Examinations</span>
            <ClipboardCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {examinations.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {pendingSubmissions.length} awaiting descriptive grading
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Announcements</span>
            <MessageSquare className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {announcements.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">School-wide notices</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Exam Submissions</h2>
            <Link to="/teacher/results" className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Evaluate All
            </Link>
          </div>
          {submissions.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon={<ClipboardCheck className="h-5 w-5" />}
                title="No submissions waiting yet"
                description="When students complete examinations, objective scores auto-grade and descriptive responses appear here for review."
              />
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {submissions.slice(0, 4).map((sub) => (
                <div
                  key={sub.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{sub.examTitle}</p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {sub.studentName} · {sub.subject} · {sub.status === 'evaluated' ? 'Evaluated' : 'Pending Review'}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                    {sub.totalScore} / {sub.maxMarks}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Quick Faculty Actions</h2>
          <div className="mt-4 grid gap-2.5">
            {[
              { to: '/teacher/courses', title: 'Publish a New Course', desc: 'Organize board & class subject modules' },
              { to: '/teacher/lessons', title: 'Author Bilingual Lesson', desc: 'Add English & Bengali notes + practice checks' },
              { to: '/teacher/assignments', title: 'Assign Homework', desc: 'Set due date and rubric marks' },
              { to: '/teacher/exams', title: 'Build Assessment', desc: 'Combine MCQs, True/False & Short Answer' },
              { to: '/teacher/announcements', title: 'Post Class Notice', desc: 'Reach students and parents instantly' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 transition-colors hover:border-blue-400 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-blue-700"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TeacherClassesPage() {
  const { courses, lessons, assignments } = useWorkspace();
  const [boardFilter, setBoardFilter] = useState<BoardType | 'ALL'>('ALL');

  const classCohorts = Array.from(
    courses.reduce((acc, c) => {
      if (boardFilter !== 'ALL' && c.board !== boardFilter) return acc;
      const key = `${c.board}_${c.classLevel}`;
      if (!acc.has(key)) {
        acc.set(key, {
          key,
          board: c.board,
          classLevel: c.classLevel,
          subjects: new Set<string>(),
          courseCount: 0,
        });
      }
      const entry = acc.get(key)!;
      entry.courseCount += 1;
      entry.subjects.add(c.subject);
      return acc;
    }, new Map<string, { key: string; board: BoardType; classLevel: number; subjects: Set<string>; courseCount: number }>())
      .values()
  ).sort((a, b) => a.classLevel - b.classLevel);

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Class Cohorts"
        title="Classes & Curriculum Cohorts"
        description="View active school cohorts organized by Board and Class Level (Classes 1–12)."
        actions={
          <select
            aria-label="Filter cohorts by board"
            value={boardFilter}
            onChange={(e) => setBoardFilter(e.target.value as BoardType | 'ALL')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="ALL">All Boards</option>
            {BOARDS.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        }
      />

      {classCohorts.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No cohorts match this filter"
          description="Select All Boards or create a course for this board."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {classCohorts.map((cohort) => {
            const lessonCount = lessons.filter(
              (l) => l.board === cohort.board && l.classLevel === cohort.classLevel
            ).length;
            const assignmentCount = assignments.filter(
              (a) => a.board === cohort.board && a.classLevel === cohort.classLevel
            ).length;
            return (
              <div
                key={cohort.key}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                  {cohort.board} · Class {cohort.classLevel}
                </p>
                <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  Class {cohort.classLevel} ({cohort.board})
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Subjects: {Array.from(cohort.subjects).join(', ')}
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center dark:border-slate-800">
                  <div>
                    <p className="font-mono text-base font-bold tabular-nums">{cohort.courseCount}</p>
                    <p className="text-[11px] text-slate-500">Courses</p>
                  </div>
                  <div>
                    <p className="font-mono text-base font-bold tabular-nums">{lessonCount}</p>
                    <p className="text-[11px] text-slate-500">Lessons</p>
                  </div>
                  <div>
                    <p className="font-mono text-base font-bold tabular-nums">{assignmentCount}</p>
                    <p className="text-[11px] text-slate-500">Tasks</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function TeacherStudentsPage() {
  const { adminUsers, submissions } = useWorkspace();
  const [query, setQuery] = useState('');

  const studentRoster = adminUsers
    .filter((u) => u.role === 'student')
    .filter((u) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return u.displayName.toLowerCase().includes(q);
    });

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Minor-Safe Roster"
        title="Enrolled Students Overview"
        description="Monitor student academic participation without exposing private contact details."
        actions={
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter student name..."
            aria-label="Filter student name"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        }
      />

      {studentRoster.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="h-6 w-6" />}
          title="No matching students"
          description="Try clearing the search query to see enrolled student accounts."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5 font-medium">Student Name</th>
                <th className="px-5 py-3.5 font-medium">Account Status</th>
                <th className="px-5 py-3.5 font-medium">Exam Submissions</th>
                <th className="px-5 py-3.5 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {studentRoster.map((student) => {
                const subCount = submissions.filter((s) => s.studentUid === student.uid).length;
                return (
                  <tr key={student.uid}>
                    <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {student.displayName}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium capitalize text-emerald-700 dark:text-emerald-400">
                      {student.status.replace('_', ' ')}
                    </td>
                    <td className="px-5 py-3.5 font-mono tabular-nums">{subCount}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {new Date(student.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function TeacherCoursesPage() {
  const { courses, createCourse } = useWorkspace();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [board, setBoard] = useState<BoardType>('WBBSE');
  const [classLevel, setClassLevel] = useState(10);
  const [subject, setSubject] = useState(SUBJECTS_LIST[0]);
  const [filterText, setFilterText] = useState(initialQuery);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      showToast('Missing fields', 'error', 'Provide both course title and description.');
      return;
    }
    createCourse({
      title: title.trim(),
      description: description.trim(),
      board,
      classLevel,
      subject,
      isPublished: true,
    });
    setTitle('');
    setDescription('');
    showToast('Course published', 'success', `${board} Class ${classLevel} · ${subject} added.`);
  };

  const visibleCourses = courses.filter((c) => {
    const q = filterText.trim().toLowerCase();
    if (!q) return true;
    return `${c.title} ${c.subject} ${c.board}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Course Authoring"
        title="Manage Courses"
        description="Create structured board courses and review published modules."
      />

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-base font-bold text-slate-900 dark:text-white">Create New Course</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="tc-board" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Board
            </label>
            <select
              id="tc-board"
              value={board}
              onChange={(e) => setBoard(e.target.value as BoardType)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {BOARDS.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tc-class" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Class
            </label>
            <select
              id="tc-class"
              value={classLevel}
              onChange={(e) => setClassLevel(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {CLASS_LEVELS.map((c) => (
                <option key={c} value={c}>Class {c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tc-subject" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Subject
            </label>
            <select
              id="tc-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {SUBJECTS_LIST.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tc-title" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Course Title
            </label>
            <input
              id="tc-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Motion & Laws of Force (Class 9)"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label htmlFor="tc-desc" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Course Summary
            </label>
            <input
              id="tc-desc"
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Concise syllabus scope and learning focus"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        </div>
        <button
          type="submit"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Publish Course
        </button>
      </form>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Catalog ({visibleCourses.length})
          </h2>
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter courses..."
            aria-label="Filter teacher courses"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCourses.map((course) => (
            <article
              key={course.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                {course.board} · Class {course.classLevel} · {course.subject}
              </p>
              <h3 className="mt-1 font-bold text-slate-900 dark:text-white">{course.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {course.description}
              </p>
              <p className="mt-3 text-xs text-slate-500">Faculty: {course.teacherName}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TeacherLessonsPage() {
  const { courses, lessons, createLesson } = useWorkspace();
  const { showToast } = useToast();

  const [courseId, setCourseId] = useState(courses[0]?.id || '');
  const [chapterTitle, setChapterTitle] = useState('Chapter 1: Core Principles');
  const [topicTitle, setTopicTitle] = useState('Conceptual Overview');
  const [title, setTitle] = useState('');
  const [titleBn, setTitleBn] = useState('');
  const [summary, setSummary] = useState('');
  const [contentEn, setContentEn] = useState('');
  const [contentBn, setContentBn] = useState('');

  const handlePublishLesson = (e: React.FormEvent) => {
    e.preventDefault();
    const course = courses.find((c) => c.id === courseId) || courses[0];
    if (!course || !title.trim() || !contentEn.trim()) {
      showToast('Incomplete lesson', 'error', 'Select a course and provide title + English lesson content.');
      return;
    }
    createLesson({
      courseId: course.id,
      board: course.board,
      classLevel: course.classLevel,
      subject: course.subject,
      chapterTitle: chapterTitle.trim() || 'Chapter 1',
      topicTitle: topicTitle.trim() || 'Topic 1',
      title: title.trim(),
      titleBn: titleBn.trim() || undefined,
      orderIndex: lessons.filter((l) => l.courseId === course.id).length + 1,
      durationMinutes: 15,
      objectives: ['Understand key concepts from this module', 'Apply ideas to board-level practice questions'],
      summary: summary.trim() || contentEn.trim().slice(0, 140),
      contentEn: contentEn.trim(),
      contentBn: contentBn.trim() || undefined,
      importantPoints: ['Review definitions and SI units carefully.'],
      practiceQuestions: [],
      isPublished: true,
    });
    setTitle('');
    setTitleBn('');
    setSummary('');
    setContentEn('');
    setContentBn('');
    showToast('Lesson published', 'success', 'Students can now open this lesson in English or Bengali.');
  };

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Lesson Authoring"
        title="Bilingual Lesson Studio"
        description="Author lessons in English and optional Bengali within any existing course."
      />

      <form
        onSubmit={handlePublishLesson}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-base font-bold text-slate-900 dark:text-white">Publish New Lesson</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="tl-course" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Course
            </label>
            <select
              id="tl-course"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.board} C{c.classLevel} · {c.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tl-chapter" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Chapter Title
            </label>
            <input
              id="tl-chapter"
              type="text"
              value={chapterTitle}
              onChange={(e) => setChapterTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label htmlFor="tl-topic" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Topic Title
            </label>
            <input
              id="tl-topic"
              type="text"
              value={topicTitle}
              onChange={(e) => setTopicTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tl-title" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Lesson Title (English)
            </label>
            <input
              id="tl-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label htmlFor="tl-title-bn" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Lesson Title (বাংলা · Optional)
            </label>
            <input
              id="tl-title-bn"
              type="text"
              value={titleBn}
              onChange={(e) => setTitleBn(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        </div>

        <div>
          <label htmlFor="tl-summary" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Brief Summary
          </label>
          <input
            id="tl-summary"
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="One-sentence takeaway for learners"
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tl-en" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Lesson Content (English)
            </label>
            <textarea
              id="tl-en"
              rows={5}
              required
              value={contentEn}
              onChange={(e) => setContentEn(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label htmlFor="tl-bn" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Lesson Content (বাংলা · Optional)
            </label>
            <textarea
              id="tl-bn"
              rows={5}
              value={contentBn}
              onChange={(e) => setContentBn(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <FilePlus2 className="h-4 w-4" />
          Publish Lesson
        </button>
      </form>

      <div className="space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">Published Lessons ({lessons.length})</h2>
        <div className="grid gap-3">
          {lessons.map((l) => (
            <div
              key={l.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {l.board} · Class {l.classLevel} · {l.subject} · {l.chapterTitle}
                </p>
                <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">{l.title}</p>
              </div>
              <span className="font-mono text-xs text-slate-500">
                {l.durationMinutes} min {l.contentBn ? '· EN / বাংলা' : '· EN'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TeacherAssignmentsPage() {
  const { assignments, createAssignment } = useWorkspace();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [board, setBoard] = useState<BoardType>('WBBSE');
  const [classLevel, setClassLevel] = useState(10);
  const [subject, setSubject] = useState('Physical Science');
  const [dueDate, setDueDate] = useState('2026-12-15');
  const [maxMarks, setMaxMarks] = useState(20);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    createAssignment({
      title: title.trim(),
      description: description.trim(),
      board,
      classLevel,
      subject,
      dueDate,
      maxMarks,
      isPublished: true,
    });
    setTitle('');
    setDescription('');
    showToast('Assignment published', 'success', 'Visible to students and parents in the linked cohort.');
  };

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Homework & Practice"
        title="Assignments"
        description="Assign structured worksheets and track deadlines across Classes 1–12."
      />

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-base font-bold text-slate-900 dark:text-white">Create Assignment</h2>
        <div className="grid gap-4 sm:grid-cols-5">
          <div>
            <label htmlFor="ta-board" className="block text-xs font-medium text-slate-600 dark:text-slate-400">Board</label>
            <select id="ta-board" value={board} onChange={(e) => setBoard(e.target.value as BoardType)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950">
              {BOARDS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="ta-class" className="block text-xs font-medium text-slate-600 dark:text-slate-400">Class</label>
            <select id="ta-class" value={classLevel} onChange={(e) => setClassLevel(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950">
              {CLASS_LEVELS.map((c) => <option key={c} value={c}>Class {c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="ta-subj" className="block text-xs font-medium text-slate-600 dark:text-slate-400">Subject</label>
            <select id="ta-subj" value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950">
              {SUBJECTS_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="ta-due" className="block text-xs font-medium text-slate-600 dark:text-slate-400">Due Date</label>
            <input id="ta-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <div>
            <label htmlFor="ta-marks" className="block text-xs font-medium text-slate-600 dark:text-slate-400">Max Marks</label>
            <input id="ta-marks" type="number" min={1} max={100} value={maxMarks} onChange={(e) => setMaxMarks(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ta-title" className="block text-xs font-medium text-slate-600 dark:text-slate-400">Title</label>
            <input id="ta-title" type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <div>
            <label htmlFor="ta-desc" className="block text-xs font-medium text-slate-600 dark:text-slate-400">Instructions</label>
            <input id="ta-desc" type="text" required value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          </div>
        </div>
        <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          Publish Assignment
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2">
        {assignments.map((a) => (
          <div key={a.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              {a.board} · Class {a.classLevel} · {a.subject}
            </p>
            <h3 className="mt-1 font-bold text-slate-900 dark:text-white">{a.title}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{a.description}</p>
            <p className="mt-3 font-mono text-xs text-slate-500">
              Due {a.dueDate} · {a.maxMarks} marks
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TeacherExamsPage() {
  const { examinations, createExam } = useWorkspace();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [board, setBoard] = useState<BoardType>('WBBSE');
  const [classLevel, setClassLevel] = useState(10);
  const [subject, setSubject] = useState('Physical Science');
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [qType, setQType] = useState<ExamQuestionType>('mcq');
  const [qPrompt, setQPrompt] = useState('');
  const [qOptions, setQOptions] = useState('Option A, Option B, Option C, Option D');
  const [qAnswer, setQAnswer] = useState('Option A');
  const [qMarks, setQMarks] = useState(2);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);

  const handleAddQuestion = () => {
    if (!qPrompt.trim()) {
      showToast('Enter question prompt', 'error');
      return;
    }
    const parsedOptions =
      qType === 'mcq'
        ? qOptions.split(',').map((o) => o.trim()).filter(Boolean)
        : qType === 'true_false'
        ? ['True', 'False']
        : undefined;

    setQuestions((prev) => [
      ...prev,
      {
        id: `q_${Date.now()}`,
        type: qType,
        prompt: qPrompt.trim(),
        options: parsedOptions,
        correctAnswer: qType === 'short_answer' || qType === 'long_answer' ? undefined : qAnswer.trim(),
        marks: qMarks,
        explanation: 'Evaluated according to board marking scheme.',
      },
    ]);
    setQPrompt('');
  };

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || questions.length === 0) {
      showToast('Exam incomplete', 'error', 'Add a title and at least one question before publishing.');
      return;
    }
    const totalMarks = questions.reduce((sum, q) => sum + q.marks, 0);
    createExam({
      title: title.trim(),
      description: `Created by faculty for ${board} Class ${classLevel} ${subject}.`,
      board,
      classLevel,
      subject,
      examType: 'chapter',
      durationMinutes,
      totalMarks,
      questions,
      isPublished: true,
    });
    setTitle('');
    setQuestions([]);
    showToast('Examination published', 'success', `Published with ${totalMarks} total marks.`);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Assessment Builder"
        title="Examinations"
        description="Compose chapter tests and full mock exams supporting MCQs, True/False, Fill-in-Blank, and Descriptive questions."
      />

      <form
        onSubmit={handleCreateExam}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-base font-bold text-slate-900 dark:text-white">Create Examination</h2>
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label htmlFor="te-title" className="block text-xs font-medium text-slate-600 dark:text-slate-400">Exam Title</label>
            <input id="te-title" type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <div>
            <label htmlFor="te-board" className="block text-xs font-medium text-slate-600 dark:text-slate-400">Board</label>
            <select id="te-board" value={board} onChange={(e) => setBoard(e.target.value as BoardType)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950">
              {BOARDS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="te-dur" className="block text-xs font-medium text-slate-600 dark:text-slate-400">Duration (min)</label>
            <input id="te-dur" type="number" min={5} max={180} value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="te-class" className="block text-xs font-medium text-slate-600 dark:text-slate-400">Class Level</label>
            <select id="te-class" value={classLevel} onChange={(e) => setClassLevel(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950">
              {CLASS_LEVELS.map((c) => <option key={c} value={c}>Class {c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="te-subj" className="block text-xs font-medium text-slate-600 dark:text-slate-400">Subject</label>
            <select id="te-subj" value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950">
              {SUBJECTS_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Add Question</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <select
              aria-label="Question type"
              value={qType}
              onChange={(e) => setQType(e.target.value as ExamQuestionType)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="mcq">Multiple Choice</option>
              <option value="true_false">True / False</option>
              <option value="fill_blank">Fill in the Blank</option>
              <option value="short_answer">Short Descriptive</option>
            </select>
            <input
              type="number"
              min={1}
              max={20}
              value={qMarks}
              onChange={(e) => setQMarks(Number(e.target.value))}
              aria-label="Question marks"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
            <button
              type="button"
              onClick={handleAddQuestion}
              className="rounded-lg border border-blue-600 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950"
            >
              + Add Question ({questions.length} added)
            </button>
          </div>
          <input
            type="text"
            value={qPrompt}
            onChange={(e) => setQPrompt(e.target.value)}
            placeholder="Question prompt..."
            aria-label="Question prompt"
            className="mt-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
          {qType === 'mcq' && (
            <input
              type="text"
              value={qOptions}
              onChange={(e) => setQOptions(e.target.value)}
              placeholder="Comma-separated options"
              aria-label="MCQ options"
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          )}
          {qType !== 'short_answer' && qType !== 'long_answer' && (
            <input
              type="text"
              value={qAnswer}
              onChange={(e) => setQAnswer(e.target.value)}
              placeholder="Exact correct answer"
              aria-label="Correct answer"
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          )}
        </div>

        <button type="submit" className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
          Publish Examination
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2">
        {examinations.map((exam) => (
          <div key={exam.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              {exam.board} · Class {exam.classLevel} · {exam.subject}
            </p>
            <h3 className="mt-1 font-bold text-slate-900 dark:text-white">{exam.title}</h3>
            <p className="mt-2 font-mono text-xs text-slate-500">
              {exam.questions.length} questions · {exam.totalMarks} marks · {exam.durationMinutes} min
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TeacherResultsPage() {
  const { submissions, evaluateSubmission } = useWorkspace();
  const { showToast } = useToast();
  const [scores, setScores] = useState<Record<string, number>>({});
  const [feedbacks, setFeedbacks] = useState<Record<string, string>>({});

  const handleEvaluate = (id: string) => {
    const score = scores[id] ?? 3;
    const fb = feedbacks[id] || 'Good conceptual clarity. Reviewed by faculty.';
    evaluateSubmission(id, score, fb);
    showToast('Evaluation saved', 'success', 'Student result updated with descriptive score and feedback.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Grading & Feedback"
        title="Evaluate Student Submissions"
        description="Review objective auto-graded scores and assign marks + personalized feedback for descriptive responses."
      />

      {submissions.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="h-6 w-6" />}
          title="No submissions to evaluate yet"
          description="Submissions appear here once a student submits an exam in the Student Exam Centre."
        />
      ) : (
        <div className="space-y-4">
          {submissions.map((sub) => (
            <div key={sub.id} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {sub.studentName} · {sub.subject} · {sub.status === 'evaluated' ? 'Evaluated' : 'Pending Review'}
                  </p>
                  <h3 className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">{sub.examTitle}</h3>
                </div>
                <p className="font-mono text-lg font-bold tabular-nums text-blue-600 dark:text-blue-400">
                  {sub.totalScore} / {sub.maxMarks}
                </p>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Objective Score: {sub.objectiveScore} · Descriptive Score: {sub.descriptiveScore}
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor={`score-${sub.id}`} className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Descriptive Marks
                  </label>
                  <input
                    id={`score-${sub.id}`}
                    type="number"
                    min={0}
                    max={sub.maxMarks}
                    value={scores[sub.id] ?? sub.descriptiveScore}
                    onChange={(e) => setScores((p) => ({ ...p, [sub.id]: Number(e.target.value) }))}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`fb-${sub.id}`} className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Faculty Feedback
                  </label>
                  <div className="mt-1 flex gap-2">
                    <input
                      id={`fb-${sub.id}`}
                      type="text"
                      value={feedbacks[sub.id] ?? sub.feedback ?? ''}
                      onChange={(e) => setFeedbacks((p) => ({ ...p, [sub.id]: e.target.value }))}
                      placeholder="Write constructive feedback..."
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                    <button
                      type="button"
                      onClick={() => handleEvaluate(sub.id)}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Save Grade
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function TeacherAnnouncementsPage() {
  const { announcements, createAnnouncement } = useWorkspace();
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [targetRole, setTargetRole] = useState<'all' | 'student' | 'teacher' | 'parent'>('student');

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    createAnnouncement({
      title: title.trim(),
      body: body.trim(),
      targetRole,
      isPublished: true,
    });
    setTitle('');
    setBody('');
    showToast('Announcement posted', 'success', `Shared with ${targetRole} audience.`);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Class Communication"
        title="Announcements"
        description="Share exam timetables, study tips, and assignment reminders with students and guardians."
      />

      <form
        onSubmit={handlePublish}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="ann-title" className="block text-xs font-medium text-slate-600 dark:text-slate-400">Title</label>
            <input id="ann-title" type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <div>
            <label htmlFor="ann-role" className="block text-xs font-medium text-slate-600 dark:text-slate-400">Audience</label>
            <select id="ann-role" value={targetRole} onChange={(e) => setTargetRole(e.target.value as typeof targetRole)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950">
              <option value="all">All Portals</option>
              <option value="student">Students</option>
              <option value="parent">Parents & Guardians</option>
              <option value="teacher">Teachers</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="ann-body" className="block text-xs font-medium text-slate-600 dark:text-slate-400">Message</label>
          <textarea id="ann-body" rows={3} required value={body} onChange={(e) => setBody(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
        </div>
        <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          Publish Notice
        </button>
      </form>

      <div className="space-y-3">
        {announcements.map((a) => (
          <div key={a.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              Audience: {a.targetRole.toUpperCase()} · By {a.authorName}
            </p>
            <h3 className="mt-1 font-bold text-slate-900 dark:text-white">{a.title}</h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{a.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
