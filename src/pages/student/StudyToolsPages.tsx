import React, { useState } from 'react';
import { Calculator, CheckCircle2, Clock, Plus, RotateCw, Trash2 } from 'lucide-react';
import { DICTIONARY_ENTRIES, FORMULA_BOOK_ENTRIES, SUBJECTS_LIST } from '../../data/sampleCurriculum';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useToast } from '../../context/ToastContext';
import type { TimetableSlot } from '../../types/soul';
import { EmptyState, PageHeader } from '../../components/ui/StateViews';

type StudyToolTab = 'planner' | 'timetable' | 'formulas' | 'calculator' | 'dictionary';

function evaluateMathExpression(expr: string): string {
  const cleaned = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, String(Math.PI))
    .replace(/√\(/g, 'Math.sqrt(')
    .replace(/sin\(/g, 'Math.sin(')
    .replace(/cos\(/g, 'Math.cos(')
    .replace(/tan\(/g, 'Math.tan(')
    .replace(/log\(/g, 'Math.log10(')
    .replace(/\^/g, '**');

  if (!/^[0-9+\-*/().\sMathsqrtincoalgEPI]+$/.test(cleaned)) {
    return 'Invalid input';
  }
  try {
    const fn = new Function(`"use strict"; return (${cleaned});`);
    const out = fn();
    if (typeof out !== 'number' || !Number.isFinite(out)) return 'Error';
    return String(Number(out.toFixed(8)));
  } catch {
    return 'Syntax Error';
  }
}

export function StudentStudyPlannerPage() {
  const {
    studyPlans,
    saveStudyPlan,
    deleteStudyPlan,
    timetable,
    addTimetableSlot,
    deleteTimetableSlot,
  } = useWorkspace();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<StudyToolTab>('planner');

  // Study planner state
  const [planTitle, setPlanTitle] = useState('');
  const [planSubject, setPlanSubject] = useState('Mathematics');
  const [planDate, setPlanDate] = useState(new Date().toISOString().slice(0, 10));
  const [planMins, setPlanMins] = useState(30);

  // Timetable state
  const [ttDay, setTtDay] = useState<TimetableSlot['dayOfWeek']>('Monday');
  const [ttStart, setTtStart] = useState('16:00');
  const [ttEnd, setTtEnd] = useState('17:00');
  const [ttSubj, setTtSubj] = useState('Physical Science');

  // Formula & Dictionary search
  const [formulaCat, setFormulaCat] = useState('ALL');
  const [dictQuery, setDictQuery] = useState('');

  // Calculator
  const [calcExpr, setCalcExpr] = useState('');
  const [calcResult, setCalcResult] = useState('0');
  const [sciMode, setSciMode] = useState(true);

  const handleAddPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planTitle.trim()) return;
    await saveStudyPlan({
      title: planTitle.trim(),
      subject: planSubject,
      scheduledDate: planDate,
      durationMinutes: planMins,
      completed: false,
    });
    setPlanTitle('');
    showToast('Study goal added', 'success');
  };

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    addTimetableSlot({
      dayOfWeek: ttDay,
      startTime: ttStart,
      endTime: ttEnd,
      subject: ttSubj,
    });
    showToast('Timetable period saved', 'success');
  };

  const filteredFormulas = FORMULA_BOOK_ENTRIES.filter(
    (f) => formulaCat === 'ALL' || f.category === formulaCat
  );

  const filteredDict = DICTIONARY_ENTRIES.filter((d) => {
    const q = dictQuery.trim().toLowerCase();
    if (!q) return true;
    return `${d.word} ${d.bengali} ${d.definition}`.toLowerCase().includes(q);
  });

  const calcButtons = [
    '7', '8', '9', '÷',
    '4', '5', '6', '×',
    '1', '2', '3', '-',
    '0', '.', '(', '+',
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="SOUL Study Tools Suite"
        title="Planner, Timetable, Formulas, Calculator & Dictionary"
        description="Integrated daily study utilities built to keep your focus in one place."
      />

      <div
        role="tablist"
        aria-label="Study tools navigation"
        className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1.5 dark:bg-slate-900"
      >
        {(
          [
            { id: 'planner', label: 'Study Planner' },
            { id: 'timetable', label: 'Weekly Timetable' },
            { id: 'formulas', label: 'Formula Book' },
            { id: 'calculator', label: 'Scientific Calculator' },
            { id: 'dictionary', label: 'EN / BN Dictionary' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            onClick={() => setActiveTab(t.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === t.id
                ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'planner' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddPlan}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Schedule Study Task</h2>
            <div>
              <label htmlFor="sp-title" className="block text-xs font-medium text-slate-500">Task Goal</label>
              <input
                id="sp-title"
                type="text"
                required
                value={planTitle}
                onChange={(e) => setPlanTitle(e.target.value)}
                placeholder="e.g., Revise Chapter 5 Optics"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label htmlFor="sp-subj" className="block text-xs font-medium text-slate-500">Subject</label>
              <select
                id="sp-subj"
                value={planSubject}
                onChange={(e) => setPlanSubject(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {SUBJECTS_LIST.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="sp-date" className="block text-xs font-medium text-slate-500">Date</label>
                <input
                  id="sp-date"
                  type="date"
                  value={planDate}
                  onChange={(e) => setPlanDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label htmlFor="sp-mins" className="block text-xs font-medium text-slate-500">Minutes</label>
                <input
                  id="sp-mins"
                  type="number"
                  min={5}
                  max={240}
                  value={planMins}
                  onChange={(e) => setPlanMins(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" /> Add Study Task
            </button>
          </form>

          <div className="space-y-3 lg:col-span-8">
            {studyPlans.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    aria-label={`Toggle completion for ${task.title}`}
                    onClick={() =>
                      void saveStudyPlan(
                        {
                          title: task.title,
                          subject: task.subject,
                          scheduledDate: task.scheduledDate,
                          durationMinutes: task.durationMinutes,
                          completed: !task.completed,
                        },
                        task.id
                      )
                    }
                    className={`rounded-full p-1 ${task.completed ? 'text-emerald-600' : 'text-slate-400 hover:text-blue-600'}`}
                  >
                    <CheckCircle2 className="h-5 w-5" />
                  </button>
                  <div className="min-w-0">
                    <p className={`truncate text-sm font-semibold ${task.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {task.subject} · {task.scheduledDate} · {task.durationMinutes} min
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Remove task ${task.title}`}
                  onClick={() => void deleteStudyPlan(task.id)}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'timetable' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddSlot}
            className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <select
              aria-label="Day of week"
              value={ttDay}
              onChange={(e) => setTtDay(e.target.value as TimetableSlot['dayOfWeek'])}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <input
              type="time"
              aria-label="Start time"
              value={ttStart}
              onChange={(e) => setTtStart(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              type="time"
              aria-label="End time"
              value={ttEnd}
              onChange={(e) => setTtEnd(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <select
              aria-label="Subject"
              value={ttSubj}
              onChange={(e) => setTtSubj(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {SUBJECTS_LIST.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
              Add Period
            </button>
          </form>

          <div className="grid gap-4 md:grid-cols-3">
            {timetable.map((slot) => (
              <div
                key={slot.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">{slot.dayOfWeek}</p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{slot.subject}</p>
                  <p className="mt-1 flex items-center gap-1 font-mono text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" /> {slot.startTime} – {slot.endTime}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Delete ${slot.subject} slot`}
                  onClick={() => deleteTimetableSlot(slot.id)}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'formulas' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            {['ALL', 'Mathematics', 'Physics', 'Chemistry & Science'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFormulaCat(cat)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  formulaCat === cat
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {filteredFormulas.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-xs font-medium text-slate-500">{f.category}</p>
                <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{f.title}</h3>
                <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 font-mono text-sm font-semibold text-blue-700 dark:bg-slate-950 dark:text-blue-300">
                  {f.formula}
                </p>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">{f.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'calculator' && (
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Calculator className="h-4 w-4 text-blue-600" />
              SOUL Calculator
            </span>
            <button
              type="button"
              onClick={() => setSciMode((s) => !s)}
              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium dark:border-slate-700"
            >
              {sciMode ? 'Scientific' : 'Basic'}
            </button>
          </div>
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-right dark:border-slate-800 dark:bg-slate-950">
            <input
              type="text"
              aria-label="Calculator expression"
              value={calcExpr}
              onChange={(e) => setCalcExpr(e.target.value)}
              placeholder="0"
              className="w-full bg-transparent text-right font-mono text-sm text-slate-500 focus:outline-none"
            />
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {calcResult}
            </p>
          </div>

          {sciMode && (
            <div className="mt-3 grid grid-cols-5 gap-2">
              {['sin(', 'cos(', 'tan(', '√(', 'π'].map((fn) => (
                <button
                  key={fn}
                  type="button"
                  onClick={() => setCalcExpr((p) => p + fn)}
                  className="rounded-lg border border-slate-200 bg-slate-50 py-2 font-mono text-xs font-semibold hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950"
                >
                  {fn}
                </button>
              ))}
            </div>
          )}

          <div className="mt-3 grid grid-cols-4 gap-2">
            {calcButtons.map((btn) => (
              <button
                key={btn}
                type="button"
                onClick={() => setCalcExpr((p) => p + btn)}
                className="rounded-lg border border-slate-200 py-2.5 font-mono text-sm font-semibold hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
              >
                {btn}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setCalcExpr((p) => p + ')')}
              className="rounded-lg border border-slate-200 py-2.5 font-mono text-sm font-semibold dark:border-slate-800"
            >
              )
            </button>
            <button
              type="button"
              onClick={() => {
                setCalcExpr('');
                setCalcResult('0');
              }}
              className="rounded-lg border border-rose-200 bg-rose-50 py-2.5 text-xs font-bold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
            >
              AC
            </button>
            <button
              type="button"
              onClick={() => setCalcExpr((p) => p.slice(0, -1))}
              className="rounded-lg border border-slate-200 py-2.5 text-xs font-semibold dark:border-slate-800"
            >
              DEL
            </button>
            <button
              type="button"
              onClick={() => setCalcResult(evaluateMathExpression(calcExpr || '0'))}
              className="rounded-lg bg-blue-600 py-2.5 font-mono text-sm font-bold text-white hover:bg-blue-700"
            >
              =
            </button>
          </div>
        </div>
      )}

      {activeTab === 'dictionary' && (
        <div className="space-y-4">
          <input
            type="search"
            aria-label="Lookup English or Bengali academic term"
            value={dictQuery}
            onChange={(e) => setDictQuery(e.target.value)}
            placeholder="Search English or Bengali word (e.g., Refraction, সালোকসংশ্লেষ)..."
            className="w-full max-w-lg rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
          <div className="grid gap-4 md:grid-cols-2">
            {filteredDict.map((entry) => (
              <div
                key={entry.word}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-xs font-medium text-slate-500">{entry.pos}</p>
                <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{entry.word}</h3>
                  <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">{entry.bengali}</span>
                </div>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{entry.definition}</p>
                <p className="mt-2 text-xs italic text-slate-500 dark:text-slate-400">
                  Example: “{entry.example}”
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function StudentFlashcardsPage() {
  const { flashcards, saveFlashcard, deleteFlashcard, incrementFlashcardReview } = useWorkspace();
  const { showToast } = useToast();

  const [subject, setSubject] = useState('Physical Science');
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [revIdx, setRevIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const activeCard = flashcards[revIdx] || flashcards[0];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    await saveFlashcard({
      front: front.trim(),
      back: back.trim(),
      subject,
      reviewCount: 0,
    });
    setFront('');
    setBack('');
    showToast('Flashcard created', 'success');
  };

  const handleNextReview = async () => {
    if (!activeCard) return;
    await incrementFlashcardReview(activeCard.id);
    setFlipped(false);
    setRevIdx((i) => (i + 1) % Math.max(1, flashcards.length));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Active Recall"
        title="Flashcards & Revision Deck"
        description="Create front/back concept cards and cycle through spaced revision sessions."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">New Flashcard</h2>
          <div>
            <label htmlFor="fc-subj" className="block text-xs font-medium text-slate-500">Subject</label>
            <select
              id="fc-subj"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {SUBJECTS_LIST.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="fc-front" className="block text-xs font-medium text-slate-500">Front (Prompt)</label>
            <textarea
              id="fc-front"
              rows={2}
              required
              value={front}
              onChange={(e) => setFront(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label htmlFor="fc-back" className="block text-xs font-medium text-slate-500">Back (Answer)</label>
            <textarea
              id="fc-back"
              rows={3}
              required
              value={back}
              onChange={(e) => setBack(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Add Flashcard
          </button>
        </form>

        <div className="space-y-5 lg:col-span-8">
          {activeCard ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Revision Mode · {activeCard.subject}</span>
                <span className="font-mono tabular-nums">
                  Card {(revIdx % flashcards.length) + 1} / {flashcards.length} · Reviewed {activeCard.reviewCount}×
                </span>
              </div>
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="mt-4 flex min-h-[160px] w-full flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-6 text-center transition-colors hover:border-blue-400 dark:border-slate-800 dark:bg-slate-950"
              >
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {flipped ? 'Answer' : 'Prompt (Click to Flip)'}
                </p>
                <p className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
                  {flipped ? activeCard.back : activeCard.front}
                </p>
              </button>
              <div className="mt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold dark:border-slate-700"
                >
                  <RotateCw className="h-3.5 w-3.5" /> Flip Card
                </button>
                <button
                  type="button"
                  onClick={() => void handleNextReview()}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Mark Reviewed & Next
                </button>
              </div>
            </div>
          ) : (
            <EmptyState title="No flashcards yet" description="Add your first flashcard to begin revision." />
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {flashcards.map((card) => (
              <div
                key={card.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">{card.subject}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{card.front}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Delete flashcard ${card.front}`}
                  onClick={() => void deleteFlashcard(card.id)}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
