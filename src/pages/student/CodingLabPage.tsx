import React, { useMemo, useState } from 'react';
import { Code2, Play, RotateCcw, Save } from 'lucide-react';
import { CODING_LAB_STARTERS } from '../../data/sampleCurriculum';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/ui/StateViews';

export function CodingLabPage() {
  const { codingProjects, saveCodingProject } = useWorkspace();
  const { showToast } = useToast();

  const [track, setTrack] = useState<'web' | 'python' | 'c'>('web');
  const [title, setTitle] = useState(CODING_LAB_STARTERS[0].title);
  const [html, setHtml] = useState(CODING_LAB_STARTERS[0].html);
  const [css, setCss] = useState(CODING_LAB_STARTERS[0].css);
  const [js, setJs] = useState(CODING_LAB_STARTERS[0].js);
  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js'>('html');
  const [activeProjectId, setActiveProjectId] = useState<string | undefined>(undefined);
  const [runNonce, setRunNonce] = useState(0);

  const srcDoc = useMemo(() => {
    return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>${css}</style>
  </head>
  <body>
    ${html}
    <script>
      try {
        ${js}
      } catch (e) {
        document.body.insertAdjacentHTML('beforeend', '<pre style="color:#ef4444;font-family:monospace;">Runtime Error: ' + e.message + '</pre>');
      }
    <\/script>
  </body>
</html>`;
  }, [html, css, js, runNonce]);

  const handleLoadStarter = (starterId: string) => {
    const found = CODING_LAB_STARTERS.find((s) => s.id === starterId);
    if (!found) return;
    setActiveProjectId(undefined);
    setTitle(found.title);
    setHtml(found.html);
    setCss(found.css);
    setJs(found.js);
    setTrack('web');
  };

  const handleReset = () => {
    handleLoadStarter(CODING_LAB_STARTERS[0].id);
    showToast('Workspace reset', 'info');
  };

  const handleSave = async () => {
    if (!title.trim()) {
      showToast('Enter project title', 'error');
      return;
    }
    const saved = await saveCodingProject(
      {
        title: title.trim(),
        language: track,
        html,
        css,
        js,
      },
      activeProjectId
    );
    setActiveProjectId(saved.id);
    showToast('Project saved', 'success', saved.title);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="SOUL Coding Lab"
        title="Interactive Programming Studio"
        description="Experiment with HTML, CSS, and JavaScript inside a sandboxed preview iframe, and explore Python & C learning tracks."
        actions={
          <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            {(
              [
                { id: 'web', label: 'HTML / CSS / JS (Live)' },
                { id: 'python', label: 'Python Path' },
                { id: 'c', label: 'C Language Path' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTrack(t.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                  track === t.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        }
      />

      {track === 'web' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="cl-title" className="sr-only">Project Title</label>
              <input
                id="cl-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium dark:border-slate-700 dark:bg-slate-950"
              />
              <select
                aria-label="Load starter challenge"
                onChange={(e) => handleLoadStarter(e.target.value)}
                defaultValue={CODING_LAB_STARTERS[0].id}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                {CODING_LAB_STARTERS.map((s) => (
                  <option key={s.id} value={s.id}>Starter: {s.title}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRunNonce((n) => n + 1)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Play className="h-3.5 w-3.5" /> Run
              </button>
              <button
                type="button"
                onClick={() => void handleSave()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Save className="h-3.5 w-3.5" /> Save
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex border-b border-slate-200 dark:border-slate-800">
                {(['html', 'css', 'js'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2.5 font-mono text-xs font-semibold uppercase ${
                      activeTab === tab
                        ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400'
                        : 'text-slate-500'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <textarea
                aria-label={`${activeTab.toUpperCase()} code editor`}
                value={activeTab === 'html' ? html : activeTab === 'css' ? css : js}
                onChange={(e) => {
                  if (activeTab === 'html') setHtml(e.target.value);
                  else if (activeTab === 'css') setCss(e.target.value);
                  else setJs(e.target.value);
                }}
                rows={16}
                spellCheck={false}
                className="w-full resize-none bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 focus:outline-none"
              />
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-300">
                <span>Sandboxed Live Preview</span>
                <span className="font-mono text-[11px] text-slate-400">sandbox=&quot;allow-scripts&quot;</span>
              </div>
              <iframe
                key={runNonce}
                title="Coding Lab Sandboxed Preview"
                sandbox="allow-scripts"
                srcDoc={srcDoc}
                className="h-[372px] w-full bg-white"
              />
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
                      setTitle(proj.title);
                      setHtml(proj.html);
                      setCss(proj.css);
                      setJs(proj.js);
                    }}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium hover:border-blue-400 dark:border-slate-700"
                  >
                    {proj.title}
                  </button>
                ))}
              </div>
            </section>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Code2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            {track === 'python' ? 'Python Learning Path (Planned Isolated Sandbox)' : 'C Programming Path (Planned Isolated Sandbox)'}
          </div>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            For server security, untrusted Python and C code is never executed on the main web server. Below is the structured syllabus track; live container execution is planned as an isolated runtime module.
          </p>
          <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs text-slate-100">
            {track === 'python'
              ? `# Python Sample Lesson: Quadratic Discriminant\na, b, c = 1, -5, 6\ndiscriminant = b**2 - 4*a*c\nprint("Discriminant:", discriminant)`
              : `/* C Programming Sample Lesson: Sum of Natural Numbers */\n#include <stdio.h>\nint main() {\n  int n = 10;\n  printf("Sum = %d\\n", n * (n + 1) / 2);\n  return 0;\n}`}
          </pre>
        </div>
      )}
    </div>
  );
}
