import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronRight,
  Code2,
  HelpCircle,
  Lightbulb,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { CODING_COURSES, CODING_MODULES, type CodingModule } from '../../data/codingCourses';
import { CODING_LAB_STARTERS } from '../../data/sampleCurriculum';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useToast } from '../../context/ToastContext';
import { runPythonCode, type PythonRunResult } from '../../utils/pythonRunner';
import {
  verifyCodingChallenge,
  type ChallengeResult,
  type CodingTrackId,
} from '../../utils/codingChallengeVerifier';
import { PageHeader } from '../../components/ui/StateViews';

const CODING_PROGRESS_PREFIX = 'soul_coding_progress_v1_';

export function CodingLabPage() {
  const { account } = useAuth();
  const { codingProjects, saveCodingProject } = useWorkspace();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCourse = (searchParams.get('course') as CodingTrackId) || 'html';
  const validCourse: CodingTrackId =
    initialCourse === 'css' || initialCourse === 'python' ? initialCourse : 'html';
  const initialMode = searchParams.get('mode') === 'playground' ? 'playground' : 'courses';

  const [mode, setMode] = useState<'courses' | 'playground'>(initialMode);
  const [activeCourse, setActiveCourse] = useState<CodingTrackId>(validCourse);

  const courseModules = useMemo(
    () => CODING_MODULES.filter((m) => m.courseId === activeCourse),
    [activeCourse]
  );

  const [selectedModuleId, setSelectedModuleId] = useState<string>(() => {
    const paramMod = searchParams.get('module');
    if (paramMod && CODING_MODULES.some((m) => m.id === paramMod)) return paramMod;
    return CODING_MODULES.find((m) => m.courseId === validCourse)?.id || CODING_MODULES[0].id;
  });

  const activeModule: CodingModule = useMemo(() => {
    return (
      courseModules.find((m) => m.id === selectedModuleId) ||
      courseModules[0] ||
      CODING_MODULES[0]
    );
  }, [courseModules, selectedModuleId]);

  const progressStorageKey = `${CODING_PROGRESS_PREFIX}${account?.uid || 'guest'}`;
  const [completedModuleIds, setCompletedModuleIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(progressStorageKey);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(progressStorageKey, JSON.stringify(completedModuleIds));
    } catch {
      // ignore storage quota
    }
  }, [completedModuleIds, progressStorageKey]);

  // Course editor state synced to activeModule
  const [courseHtml, setCourseHtml] = useState(activeModule.starterHtml || '');
  const [courseCss, setCourseCss] = useState(activeModule.starterCss || '');
  const [coursePython, setCoursePython] = useState(activeModule.starterPython || '');
  const [webTab, setWebTab] = useState<'html' | 'css'>(
    activeCourse === 'css' ? 'css' : 'html'
  );
  const [showHint, setShowHint] = useState(false);
  const [challengeFeedback, setChallengeFeedback] = useState<ChallengeResult | null>(null);
  const [pythonOutput, setPythonOutput] = useState<PythonRunResult | null>(null);
  const [courseRunNonce, setCourseRunNonce] = useState(0);

  // Sync URL params cleanly
  useEffect(() => {
    const paramCourse = searchParams.get('course') as CodingTrackId | null;
    const paramMod = searchParams.get('module');
    if (paramCourse && (paramCourse === 'html' || paramCourse === 'css' || paramCourse === 'python')) {
      setActiveCourse(paramCourse);
      setWebTab(paramCourse === 'css' ? 'css' : 'html');
      if (!paramMod) {
        const first = CODING_MODULES.find((m) => m.courseId === paramCourse);
        if (first) setSelectedModuleId(first.id);
      }
    }
    if (paramMod && CODING_MODULES.some((m) => m.id === paramMod)) {
      const found = CODING_MODULES.find((m) => m.id === paramMod)!;
      setActiveCourse(found.courseId);
      setSelectedModuleId(found.id);
      setWebTab(found.courseId === 'css' ? 'css' : 'html');
    }
  }, [searchParams]);

  // Reset editor code when active module changes
  useEffect(() => {
    setCourseHtml(activeModule.starterHtml || '');
    setCourseCss(activeModule.starterCss || '');
    setCoursePython(activeModule.starterPython || '');
    setShowHint(false);
    setChallengeFeedback(null);
    if (activeModule.courseId === 'python' && activeModule.starterPython) {
      setPythonOutput(runPythonCode(activeModule.starterPython));
    } else {
      setPythonOutput(null);
    }
  }, [activeModule.id]);

  // Playground state
  const [pgLang, setPgLang] = useState<'web' | 'python'>('web');
  const [pgTitle, setPgTitle] = useState(CODING_LAB_STARTERS[0].title);
  const [pgHtml, setPgHtml] = useState(CODING_LAB_STARTERS[0].html);
  const [pgCss, setPgCss] = useState(CODING_LAB_STARTERS[0].css);
  const [pgJs, setPgJs] = useState(CODING_LAB_STARTERS[0].js);
  const [pgPython, setPgPython] = useState(
    `# Python Playground\ndef greet(name):\n    return f"Hello, {name}!"\n\nfor i in range(1, 4):\n    print(i, greet("Developer"))`
  );
  const [pgPyResult, setPgPyResult] = useState<PythonRunResult>(() =>
    runPythonCode(
      `def greet(name):\n    return f"Hello, {name}!"\n\nfor i in range(1, 4):\n    print(i, greet("Developer"))`
    )
  );
  const [pgTab, setPgTab] = useState<'html' | 'css' | 'js'>('html');
  const [activeProjectId, setActiveProjectId] = useState<string | undefined>(undefined);
  const [pgRunNonce, setPgRunNonce] = useState(0);

  const courseSrcDoc = useMemo(() => {
    return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>${courseCss}</style>
  </head>
  <body>
    ${courseHtml}
  </body>
</html>`;
  }, [courseHtml, courseCss, courseRunNonce]);

  const pgSrcDoc = useMemo(() => {
    return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>${pgCss}</style>
  </head>
  <body>
    ${pgHtml}
    <script>
      try {
        ${pgJs}
      } catch (e) {
        document.body.insertAdjacentHTML('beforeend', '<pre style="color:#ef4444;font-family:monospace;">Runtime Error: ' + e.message + '</pre>');
      }
    <\/script>
  </body>
</html>`;
  }, [pgHtml, pgCss, pgJs, pgRunNonce]);

  const handleSelectCourse = (courseId: CodingTrackId) => {
    const firstMod = CODING_MODULES.find((m) => m.courseId === courseId)!;
    setActiveCourse(courseId);
    setSelectedModuleId(firstMod.id);
    setWebTab(courseId === 'css' ? 'css' : 'html');
    setSearchParams({ course: courseId, module: firstMod.id });
  };

  const handleSelectModule = (mod: CodingModule) => {
    setSelectedModuleId(mod.id);
    setSearchParams({ course: mod.courseId, module: mod.id });
  };

  const handleRunCourseCode = () => {
    if (activeModule.courseId === 'python') {
      const res = runPythonCode(coursePython);
      setPythonOutput(res);
    } else {
      setCourseRunNonce((n) => n + 1);
    }
  };

  const handleCheckChallenge = () => {
    const result = verifyCodingChallenge(
      activeModule.courseId,
      {
        html: courseHtml,
        css: courseCss,
        python: coursePython,
      },
      activeModule.check
    );
    setChallengeFeedback(result);
    if (result.pythonResult) {
      setPythonOutput(result.pythonResult);
    }
    if (result.passed) {
      if (!completedModuleIds.includes(activeModule.id)) {
        setCompletedModuleIds((prev) => [...prev, activeModule.id]);
      }
      showToast('Module completed', 'success', activeModule.title);
    } else {
      showToast('Check failed', 'error', result.message);
    }
  };

  const handleLoadSolution = () => {
    if (activeModule.courseId === 'python') {
      const sol = activeModule.solutionPython || '';
      setCoursePython(sol);
      setPythonOutput(runPythonCode(sol));
    } else {
      setCourseHtml(activeModule.solutionHtml || '');
      setCourseCss(activeModule.solutionCss || '');
      setCourseRunNonce((n) => n + 1);
    }
    setChallengeFeedback(null);
  };

  const handleResetModule = () => {
    setCourseHtml(activeModule.starterHtml || '');
    setCourseCss(activeModule.starterCss || '');
    setCoursePython(activeModule.starterPython || '');
    setChallengeFeedback(null);
    if (activeModule.courseId === 'python' && activeModule.starterPython) {
      setPythonOutput(runPythonCode(activeModule.starterPython));
    }
  };

  const currentIdx = courseModules.findIndex((m) => m.id === activeModule.id);
  const nextModule = currentIdx >= 0 && currentIdx < courseModules.length - 1 ? courseModules[currentIdx + 1] : null;
  const courseMeta = CODING_COURSES.find((c) => c.id === activeCourse)!;

  const handleSavePlayground = async () => {
    if (!pgTitle.trim()) {
      showToast('Enter project title', 'error');
      return;
    }
    const saved = await saveCodingProject(
      {
        title: pgTitle.trim(),
        language: pgLang,
        html: pgLang === 'web' ? pgHtml : pgPython,
        css: pgLang === 'web' ? pgCss : '',
        js: pgLang === 'web' ? pgJs : '',
      },
      activeProjectId
    );
    setActiveProjectId(saved.id);
    showToast('Project saved', 'success', saved.title);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="SOUL Interactive Coding Studio · HTML · CSS · Python"
        title="Full Coding Courses & Live Lab"
        description="Learn HTML5, CSS3, and Python through 25 hands-on interactive modules with live code execution and instant verification."
        actions={
          <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setMode('courses')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                mode === 'courses'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Full Courses ({completedModuleIds.length}/{CODING_MODULES.length})
            </button>
            <button
              type="button"
              onClick={() => setMode('playground')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                mode === 'playground'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Free Playground
            </button>
          </div>
        }
      />

      {mode === 'courses' ? (
        <>
          {/* Track Selector Strip */}
          <div className="grid gap-3 md:grid-cols-3">
            {CODING_COURSES.map((track) => {
              const trackMods = CODING_MODULES.filter((m) => m.courseId === track.id);
              const doneCount = trackMods.filter((m) => completedModuleIds.includes(m.id)).length;
              const active = activeCourse === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => handleSelectCourse(track.id)}
                  className={`rounded-2xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-50/60 dark:border-blue-500 dark:bg-blue-950/35'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                      {track.level}
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                      {doneCount} / {trackMods.length}
                    </span>
                  </div>
                  <h2 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                    {track.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {track.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* 2-Zone Interactive Course Layout */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Syllabus Rail */}
            <aside className="rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-4 xl:col-span-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Course Syllabus</p>
                <h3 className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                  {courseMeta.title}
                </h3>
              </div>
              <nav className="mt-3 space-y-1.5" aria-label={`${courseMeta.title} modules`}>
                {courseModules.map((mod) => {
                  const isCurrent = mod.id === activeModule.id;
                  const isDone = completedModuleIds.includes(mod.id);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => handleSelectModule(mod)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs transition-colors ${
                        isCurrent
                          ? 'bg-blue-600 font-semibold text-white'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate">{mod.title}</span>
                      <span className="flex shrink-0 items-center gap-1.5">
                        {isDone && (
                          <CheckCircle2
                            className={`h-3.5 w-3.5 ${
                              isCurrent ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* Right Interactive Stage */}
            <div className="space-y-5 lg:col-span-8 xl:col-span-9">
              {/* Concise Concept & Challenge Brief */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                      {courseMeta.title} · Module {activeModule.order} of {courseModules.length} · {activeModule.durationMinutes} min
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                      {activeModule.title}
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowHint((h) => !h)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      {showHint ? 'Hide Hint' : 'Hint'}
                    </button>
                    <button
                      type="button"
                      onClick={handleLoadSolution}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Load Solution
                    </button>
                    <button
                      type="button"
                      onClick={handleResetModule}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {activeModule.concept}
                </p>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-950">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Your Coding Task
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {activeModule.challengePrompt}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-950 p-3.5 text-slate-100">
                    <p className="text-[11px] font-medium text-slate-400">Syntax Pattern</p>
                    <pre className="mt-1 overflow-x-auto font-mono text-xs leading-relaxed text-blue-300">
                      {activeModule.keySyntax}
                    </pre>
                  </div>
                </div>

                {showHint && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
                    <pre className="whitespace-pre-wrap font-sans">{activeModule.hint}</pre>
                  </div>
                )}

                {challengeFeedback && (
                  <div
                    role="status"
                    className={`mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium ${
                      challengeFeedback.passed
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                        : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                    }`}
                  >
                    <span>{challengeFeedback.message}</span>
                    {challengeFeedback.passed && nextModule && (
                      <button
                        type="button"
                        onClick={() => handleSelectModule(nextModule)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        Next: {nextModule.title}
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </section>

              {/* Editor + Live Output Split */}
              <div className="grid gap-5 xl:grid-cols-12">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white xl:col-span-6 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2 dark:border-slate-800">
                    {activeModule.courseId === 'python' ? (
                      <span className="inline-flex items-center gap-1.5 px-2 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                        <Terminal className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                        main.py
                      </span>
                    ) : (
                      <div className="flex items-center gap-1">
                        {(['html', 'css'] as const).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setWebTab(t)}
                            className={`rounded-md px-3 py-1 font-mono text-xs font-semibold uppercase ${
                              webTab === t
                                ? 'bg-blue-600 text-white'
                                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleRunCourseCode}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <Play className="h-3.5 w-3.5" />
                        {activeModule.courseId === 'python' ? 'Run Python' : 'Run'}
                      </button>
                      <button
                        type="button"
                        onClick={handleCheckChallenge}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Check Challenge
                      </button>
                    </div>
                  </div>

                  {activeModule.courseId === 'python' ? (
                    <textarea
                      aria-label="Python course editor"
                      value={coursePython}
                      onChange={(e) => setCoursePython(e.target.value)}
                      rows={15}
                      spellCheck={false}
                      className="w-full resize-none bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 focus:outline-none"
                    />
                  ) : (
                    <textarea
                      aria-label={`${webTab.toUpperCase()} course editor`}
                      value={webTab === 'html' ? courseHtml : courseCss}
                      onChange={(e) => {
                        if (webTab === 'html') setCourseHtml(e.target.value);
                        else setCourseCss(e.target.value);
                      }}
                      rows={15}
                      spellCheck={false}
                      className="w-full resize-none bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 focus:outline-none"
                    />
                  )}
                </div>

                {/* Live Preview or Python Console */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white xl:col-span-6 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-300">
                    <span>
                      {activeModule.courseId === 'python'
                        ? 'Python Console Output'
                        : 'Sandboxed Browser Preview'}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {activeModule.courseId === 'python'
                        ? `${pythonOutput?.steps ?? 0} steps`
                        : 'sandbox="allow-scripts"'}
                    </span>
                  </div>

                  {activeModule.courseId === 'python' ? (
                    <div
                      data-testid="python-console-output"
                      className="h-[348px] overflow-y-auto bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-300"
                    >
                      {pythonOutput?.stdout ? (
                        <pre className="whitespace-pre-wrap">{pythonOutput.stdout}</pre>
                      ) : !pythonOutput?.error ? (
                        <p className="text-slate-500">
                          Click &quot;Run Python&quot; to execute your script and view output here.
                        </p>
                      ) : null}
                      {pythonOutput?.error && (
                        <pre className="mt-2 whitespace-pre-wrap text-rose-400">
                          {pythonOutput.error}
                        </pre>
                      )}
                    </div>
                  ) : (
                    <iframe
                      key={`${activeModule.id}_${courseRunNonce}`}
                      title="Course Sandboxed Live Preview"
                      sandbox="allow-scripts"
                      srcDoc={courseSrcDoc}
                      className="h-[348px] w-full bg-white"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Free Playground Mode (Web HTML/CSS/JS or Python) */
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-950">
                <button
                  type="button"
                  onClick={() => setPgLang('web')}
                  className={`rounded-md px-3 py-1 text-xs font-semibold ${
                    pgLang === 'web' ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white' : 'text-slate-500'
                  }`}
                >
                  HTML / CSS / JS
                </button>
                <button
                  type="button"
                  onClick={() => setPgLang('python')}
                  className={`rounded-md px-3 py-1 text-xs font-semibold ${
                    pgLang === 'python' ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white' : 'text-slate-500'
                  }`}
                >
                  Python
                </button>
              </div>
              <label htmlFor="cl-title" className="sr-only">Project Title</label>
              <input
                id="cl-title"
                type="text"
                value={pgTitle}
                onChange={(e) => setPgTitle(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium dark:border-slate-700 dark:bg-slate-950"
              />
              {pgLang === 'web' && (
                <select
                  aria-label="Load starter project"
                  onChange={(e) => {
                    const found = CODING_LAB_STARTERS.find((s) => s.id === e.target.value);
                    if (found) {
                      setPgTitle(found.title);
                      setPgHtml(found.html);
                      setPgCss(found.css);
                      setPgJs(found.js);
                    }
                  }}
                  defaultValue={CODING_LAB_STARTERS[0].id}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  {CODING_LAB_STARTERS.map((s) => (
                    <option key={s.id} value={s.id}>Starter: {s.title}</option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (pgLang === 'python') setPgPyResult(runPythonCode(pgPython));
                  else setPgRunNonce((n) => n + 1);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Play className="h-3.5 w-3.5" /> Run
              </button>
              <button
                type="button"
                onClick={() => void handleSavePlayground()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Save className="h-3.5 w-3.5" /> Save
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
              {pgLang === 'web' ? (
                <>
                  <div className="flex border-b border-slate-200 dark:border-slate-800">
                    {(['html', 'css', 'js'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setPgTab(tab)}
                        className={`px-4 py-2.5 font-mono text-xs font-semibold uppercase ${
                          pgTab === tab ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400' : 'text-slate-500'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                  <textarea
                    aria-label={`${pgTab.toUpperCase()} code editor`}
                    value={pgTab === 'html' ? pgHtml : pgTab === 'css' ? pgCss : pgJs}
                    onChange={(e) => {
                      if (pgTab === 'html') setPgHtml(e.target.value);
                      else if (pgTab === 'css') setPgCss(e.target.value);
                      else setPgJs(e.target.value);
                    }}
                    rows={16}
                    spellCheck={false}
                    className="w-full resize-none bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 focus:outline-none"
                  />
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-2.5 font-mono text-xs font-semibold text-slate-700 dark:border-slate-800 dark:text-slate-200">
                    <Code2 className="h-4 w-4 text-blue-600" />
                    playground.py
                  </div>
                  <textarea
                    aria-label="Python playground editor"
                    value={pgPython}
                    onChange={(e) => setPgPython(e.target.value)}
                    rows={16}
                    spellCheck={false}
                    className="w-full resize-none bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 focus:outline-none"
                  />
                </>
              )}
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-300">
                <span>{pgLang === 'python' ? 'Python Console Output' : 'Sandboxed Live Preview'}</span>
                <span className="font-mono text-[11px] text-slate-400">
                  {pgLang === 'python' ? `${pgPyResult.steps} steps` : 'sandbox="allow-scripts"'}
                </span>
              </div>
              {pgLang === 'python' ? (
                <div className="h-[372px] overflow-y-auto bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-300">
                  <pre className="whitespace-pre-wrap">{pgPyResult.stdout}</pre>
                  {pgPyResult.error && (
                    <pre className="mt-2 whitespace-pre-wrap text-rose-400">{pgPyResult.error}</pre>
                  )}
                </div>
              ) : (
                <iframe
                  key={pgRunNonce}
                  title="Coding Lab Sandboxed Preview"
                  sandbox="allow-scripts"
                  srcDoc={pgSrcDoc}
                  className="h-[372px] w-full bg-white"
                />
              )}
            </div>
          </div>

          {codingProjects.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Saved Project History</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {codingProjects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => {
                      setActiveProjectId(proj.id);
                      setPgTitle(proj.title);
                      if (proj.language === 'python') {
                        setPgLang('python');
                        setPgPython(proj.html);
                        setPgPyResult(runPythonCode(proj.html));
                      } else {
                        setPgLang('web');
                        setPgHtml(proj.html);
                        setPgCss(proj.css);
                        setPgJs(proj.js);
                      }
                    }}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium hover:border-blue-400 dark:border-slate-700"
                  >
                    {proj.title} · {proj.language.toUpperCase()}
                  </button>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
