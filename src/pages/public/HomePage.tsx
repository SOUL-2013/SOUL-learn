import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Library,
  ShieldCheck,
  Terminal,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { BOARDS, SAMPLE_COURSES } from '../../data/sampleCurriculum';
import { CODING_COURSES, CODING_MODULES } from '../../data/codingCourses';
import type { BoardType } from '../../types/soul';
import { MediaImage } from '../../components/ui/StateViews';
import { useAuth } from '../../context/AuthContext';

export function HomePage() {
  const [selectedCatalog, setSelectedCatalog] = useState<'CODING' | BoardType>('CODING');
  const { enterSandboxSession } = useAuth();
  const navigate = useNavigate();

  const boardCourses =
    selectedCatalog === 'CODING'
      ? []
      : SAMPLE_COURSES.filter((c) => c.board === selectedCatalog);

  const handleOpenCodingStudio = (courseId?: string) => {
    enterSandboxSession('student', { board: 'CBSE', classLevel: 10 });
    navigate(courseId ? `/student/coding-lab?course=${courseId}` : '/student/coding-lab');
  };

  const handleQuickExploreStudent = () => {
    enterSandboxSession('student', {
      board: selectedCatalog === 'CODING' ? 'WBBSE' : selectedCatalog,
      classLevel: 10,
    });
    navigate('/student/dashboard');
  };

  return (
    <div className="bg-slate-50 dark:bg-[#070B19]">
      {/* Hero Split Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-stretch gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col justify-center lg:col-span-6"
          >
            <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              SOUL · Soumadip Orbit Universal Labs
            </p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              HTML, CSS & Python Full Courses, Built Interactive.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Master semantic HTML5, modern CSS3 Flexbox and Grid, and real Python programming inside one live browser studio—with instant code execution, challenge checks, and AI tutoring.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => handleOpenCodingStudio()}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Explore Coding Courses
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                Create Free Account
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>8 HTML5 Modules</span>
              <span aria-hidden="true">·</span>
              <span>8 CSS3 Modules</span>
              <span aria-hidden="true">·</span>
              <span>9 Python Modules</span>
              <span aria-hidden="true">·</span>
              <span>Live Browser Runner</span>
            </div>
          </motion.div>

          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <MediaImage
                src="/src/assets/images/coding_lab_preview_1796035968183.jpg"
                alt="SOUL Learn interactive HTML, CSS, and Python coding studio"
                className="h-72 w-full object-cover sm:h-96 lg:h-full"
              />
            </div>
          </div>
        </div>

        {/* Clean 4-column summary strip below hero */}
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'HTML5 Full Course', value: '8 Modules', detail: 'Tags, forms, tables & portfolio' },
            { label: 'CSS3 Full Course', value: '8 Modules', detail: 'Box model, Flexbox, Grid & UI' },
            { label: 'Python Full Course', value: '9 Modules', detail: 'In-browser runner, loops & defs' },
            { label: 'Live Verification', value: '25 Challenges', detail: 'Instant checks & starter hints' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70"
            >
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
              <p className="mt-1.5 font-display text-xl font-bold text-slate-900 dark:text-white">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{stat.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Curriculum Switcher: Coding Courses First + Optional School Boards */}
      <section className="border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-[#0B1120]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Hands-On Interactive Curriculum
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                HTML5, CSS3 & Python Full Courses
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
                Write real code in every module, preview live web layouts, execute Python scripts directly in your browser, and check your solutions automatically.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter courses by track"
              className="inline-flex flex-wrap rounded-xl bg-slate-100 p-1 dark:bg-slate-900"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCatalog === 'CODING'}
                onClick={() => setSelectedCatalog('CODING')}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedCatalog === 'CODING'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                HTML · CSS · Python
              </button>
              {BOARDS.map((board) => (
                <button
                  key={board}
                  type="button"
                  role="tab"
                  aria-selected={selectedCatalog === board}
                  onClick={() => setSelectedCatalog(board)}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedCatalog === board
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {board}
                </button>
              ))}
            </div>
          </div>

          {selectedCatalog === 'CODING' ? (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {CODING_COURSES.map((track) => {
                const trackMods = CODING_MODULES.filter((m) => m.courseId === track.id);
                return (
                  <article
                    key={track.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-6 transition-colors hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                          {track.id.toUpperCase()} · {trackMods.length} Modules
                        </span>
                        <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          {track.totalMinutes} min
                        </span>
                      </div>
                      <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                        {track.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        {track.description}
                      </p>

                      <ul className="mt-4 space-y-1.5 border-t border-slate-200 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                        {trackMods.slice(0, 4).map((m) => (
                          <li key={m.id} className="truncate font-mono">
                            {m.title}
                          </li>
                        ))}
                        <li className="text-slate-500 dark:text-slate-400">
                          + {trackMods.length - 4} more hands-on modules
                        </li>
                      </ul>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {track.level}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenCodingStudio(track.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                      >
                        Open Course →
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {boardCourses.map((course) => (
                <article
                  key={course.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 transition-colors hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="h-44 overflow-hidden border-b border-slate-200 dark:border-slate-800">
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
                    <h3 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
                      {course.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm text-slate-600 dark:text-slate-300">
                      {course.description}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Faculty: {course.teacherName}
                      </span>
                      <button
                        type="button"
                        onClick={handleQuickExploreStudent}
                        className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                      >
                        Open Workspace →
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Six Interconnected Ecosystem Modules */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-violet-700 dark:text-violet-400">
            Unified Ecosystem
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Interactive Coding Plus Complete Student Workspace
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: <Code2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />,
              title: 'HTML5 & CSS3 Live Studio',
              body: 'Build pages, Flexbox rows, CSS Grids, and forms with instant sandboxed browser rendering and automated challenge checks.',
            },
            {
              icon: <Terminal className="h-5 w-5 text-violet-600 dark:text-violet-400" />,
              title: 'In-Browser Python Runner',
              body: 'Write variables, loops, lists, dictionaries, and functions with instant stdout console output and clear traceback messages.',
            },
            {
              icon: <Bot className="h-5 w-5 text-blue-600 dark:text-blue-400" />,
              title: 'SOUL AI Tutor',
              body: 'Step-by-step concept guidance in English, Bengali, and Hindi through a secure server-side Gemini endpoint.',
            },
            {
              icon: <ClipboardCheck className="h-5 w-5 text-violet-600 dark:text-violet-400" />,
              title: 'SOUL Exam Centre',
              body: 'Timed assessments supporting MCQs, True/False, Fill-in-the-Blanks, and Descriptive answers with answer-key protection.',
            },
            {
              icon: <Library className="h-5 w-5 text-blue-600 dark:text-blue-400" />,
              title: '8 Study Tools & Digital Library',
              body: 'Smart Notes, Flashcards, Study Planner, Timetable, Formula Book, Scientific Calculator, EN/BN Dictionary, and Library.',
            },
            {
              icon: <Users className="h-5 w-5 text-violet-600 dark:text-violet-400" />,
              title: 'Teacher, Parent & Admin Portals',
              body: 'Role-isolated dashboards for faculty grading, guardian progress oversight, teacher approval workflows, and audit logs.',
            },
          ].map((mod) => (
            <div
              key={mod.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
                {mod.icon}
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">{mod.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {mod.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Coding Lab & Safety Highlight */}
      <section className="border-t border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-[#0B1120]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
              <MediaImage
                src="/src/assets/images/coding_lab_preview_1796035968183.jpg"
                alt="SOUL Coding Lab modern interface preview"
                className="h-72 w-full object-cover sm:h-80"
              />
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              Child Safety & Privacy First
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Designed for Minors Under Indian Data Protection Standards
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                <span>Private student records are isolated by owner, verified guardian link, and admin rules.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                <span>No public competitive student leaderboards or unrestricted minor direct messaging.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                <span>Upcoming modular expansions (Live Classes, Virtual Science Labs, Offline PWA) fit cleanly into the architecture.</span>
              </li>
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/features"
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700"
              >
                Inspect All Features
              </Link>
              <Link
                to="/privacy"
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Read Privacy Commitments
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
