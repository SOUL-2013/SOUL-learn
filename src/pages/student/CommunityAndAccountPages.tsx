import React, { useState } from 'react';
import { Award, Flag, MessageSquare, Moon, Send, ShieldCheck, Sun } from 'lucide-react';
import { BOARDS, CLASS_LEVELS, SUBJECTS_LIST } from '../../data/sampleCurriculum';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useToast } from '../../context/ToastContext';
import { computeCompletionStats } from '../../utils/academicFilters';
import type { BoardType, CommunityPost, LanguageType } from '../../types/soul';
import { EmptyState, PageHeader } from '../../components/ui/StateViews';

export function StudentAchievementsPage() {
  const { studentProfile } = useAuth();
  const { lessons, lessonProgress, submissions, notes, flashcards } = useWorkspace();
  const stats = computeCompletionStats(lessons, lessonProgress);

  const milestones = [
    { title: 'First Lesson Completed', unlocked: stats.completedCount >= 1, detail: 'Complete at least 1 school lesson.' },
    { title: 'Note Taker', unlocked: notes.length >= 2, detail: 'Write 2 or more personal study notes.' },
    { title: 'Active Recall', unlocked: flashcards.some((f) => f.reviewCount >= 3), detail: 'Review a flashcard 3+ times.' },
    { title: 'Exam Challenger', unlocked: submissions.length >= 1, detail: 'Submit an assessment in SOUL Exam Centre.' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Personal Milestones"
        title="Achievements & Progress Reports"
        description="Effort-based learning milestones and private progress metrics. No public student rankings are displayed."
      />

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500">Learning Points</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
            {studentProfile?.points ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500">Streak</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {studentProfile?.streakDays ?? 1} day
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500">Lessons Done</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {stats.completedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500">Tests Taken</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {submissions.length}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {milestones.map((m) => (
          <div
            key={m.title}
            className={`flex items-start gap-4 rounded-2xl border p-5 ${
              m.unlocked
                ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-800 dark:bg-emerald-950/20'
                : 'border-slate-200 bg-white opacity-75 dark:border-slate-800 dark:bg-slate-900'
            }`}
          >
            <div className={`rounded-xl p-2.5 ${m.unlocked ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-400 dark:bg-slate-800'}`}>
              <Award className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {m.title} · {m.unlocked ? 'Unlocked' : 'In Progress'}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{m.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StudentCommunityPage() {
  const { studentProfile } = useAuth();
  const { communityPosts, addCommunityPost, replyCommunityPost, reportCommunityPost, platformSettings } =
    useWorkspace();
  const { showToast } = useToast();

  const [category, setCategory] = useState<CommunityPost['category']>('question');
  const [subject, setSubject] = useState('Physical Science');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const visiblePosts = communityPosts.filter((p) => !p.isHidden);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!platformSettings.allowCommunityPosting) {
      showToast('Posting paused', 'error', 'Community posting is currently disabled by administrators.');
      return;
    }
    if (title.trim().length < 3 || body.trim().length < 3) {
      showToast('Post too short', 'error');
      return;
    }
    await addCommunityPost({
      board: studentProfile?.board || 'WBBSE',
      classLevel: studentProfile?.classLevel || 10,
      subject,
      category,
      title: title.trim(),
      body: body.trim(),
    });
    setTitle('');
    setBody('');
    showToast('Discussion posted', 'success');
  };

  const handleReport = async (post: CommunityPost) => {
    await reportCommunityPost(post.id, post.title, 'Flagged for moderator review by student.');
    showToast('Reported to moderators', 'info', 'Our safety team will review this post.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="SOUL Community"
        title="Moderated Academic Discussions"
        description="Ask subject questions and share Coding Lab projects safely. Personal contact info and private DMs are disabled for minor safety."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handlePost}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Start a Discussion</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cp-cat" className="block text-xs font-medium text-slate-500">Category</label>
              <select
                id="cp-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as CommunityPost['category'])}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="question">Question</option>
                <option value="discussion">Discussion</option>
                <option value="project">Project Showcase</option>
              </select>
            </div>
            <div>
              <label htmlFor="cp-subj" className="block text-xs font-medium text-slate-500">Subject</label>
              <select
                id="cp-subj"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                {SUBJECTS_LIST.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="cp-title" className="block text-xs font-medium text-slate-500">Title</label>
            <input
              id="cp-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ask a clear academic question..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label htmlFor="cp-body" className="block text-xs font-medium text-slate-500">Details</label>
            <textarea
              id="cp-body"
              rows={4}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share what you tried so far..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Publish Post
          </button>
        </form>

        <div className="space-y-4 lg:col-span-8">
          {visiblePosts.length === 0 ? (
            <EmptyState title="No posts yet" description="Start the first discussion on the left." />
          ) : (
            visiblePosts.map((post) => (
              <article
                key={post.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-medium text-slate-500">
                    {post.authorDisplayName} · {post.board} Class {post.classLevel} · {post.subject} · {post.category}
                  </p>
                  <button
                    type="button"
                    aria-label={`Report post ${post.title}`}
                    onClick={() => void handleReport(post)}
                    className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-600"
                  >
                    <Flag className="h-3.5 w-3.5" /> Report
                  </button>
                </div>
                <h3 className="mt-1.5 text-base font-bold text-slate-900 dark:text-white">{post.title}</h3>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{post.body}</p>

                {post.replies.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                    {post.replies.map((rep) => (
                      <div key={rep.id} className="rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs dark:bg-slate-950">
                        <p className="font-semibold text-slate-900 dark:text-white">{rep.authorDisplayName}</p>
                        <p className="mt-1 text-slate-600 dark:text-slate-300">{rep.body}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    aria-label={`Reply to ${post.title}`}
                    value={replyDrafts[post.id] || ''}
                    onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                    placeholder="Write a helpful reply..."
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const text = (replyDrafts[post.id] || '').trim();
                      if (!text) return;
                      replyCommunityPost(post.id, text);
                      setReplyDrafts((prev) => ({ ...prev, [post.id]: '' }));
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-blue-600"
                  >
                    <Send className="h-3 w-3" /> Reply
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function StudentProfilePage() {
  const { studentProfile, account, updateStudentProfileState } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(studentProfile?.fullName || account?.displayName || '');
  const [board, setBoard] = useState<BoardType>(studentProfile?.board || 'WBBSE');
  const [classLevel, setClassLevel] = useState(studentProfile?.classLevel || 10);
  const [schoolName, setSchoolName] = useState(studentProfile?.schoolName || '');
  const [language, setLanguage] = useState<LanguageType>(studentProfile?.preferredLanguage || 'English');
  const [guardianEmail, setGuardianEmail] = useState(studentProfile?.guardianEmail || '');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateStudentProfileState({
      fullName: fullName.trim(),
      board,
      classLevel,
      schoolName: schoolName.trim(),
      preferredLanguage: language,
      guardianEmail: guardianEmail.trim(),
    });
    showToast('Profile updated', 'success');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        kicker="Student Identity"
        title="Academic Profile"
        description="Update your board, class, medium of instruction, and guardian contact."
      />
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-medium text-slate-500">Full Name</label>
            <input
              id="prof-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label htmlFor="prof-school" className="block text-xs font-medium text-slate-500">School Name</label>
            <input
              id="prof-school"
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="prof-board" className="block text-xs font-medium text-slate-500">Board</label>
            <select
              id="prof-board"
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
            <label htmlFor="prof-class" className="block text-xs font-medium text-slate-500">Class</label>
            <select
              id="prof-class"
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
            <label htmlFor="prof-lang" className="block text-xs font-medium text-slate-500">Preferred Language</label>
            <select
              id="prof-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageType)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="English">English</option>
              <option value="Bengali">Bengali</option>
              <option value="Hindi">Hindi</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="prof-guardian" className="block text-xs font-medium text-slate-500">Guardian Email</label>
          <input
            id="prof-guardian"
            type="email"
            value={guardianEmail}
            onChange={(e) => setGuardianEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <button type="submit" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
          Save Profile Changes
        </button>
      </form>
    </div>
  );
}

export function StudentSettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { studentProfile, updateStudentProfileState } = useAuth();
  const { showToast } = useToast();
  const [goalMinutes, setGoalMinutes] = useState(studentProfile?.dailyGoalMinutes || 45);

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateStudentProfileState({ dailyGoalMinutes: goalMinutes });
    showToast('Study goal saved', 'success', `Daily target set to ${goalMinutes} minutes.`);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        kicker="Preferences"
        title="Workspace Settings"
        description="Manage theme appearance, daily study goals, and privacy controls."
      />
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 pb-5 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Interface Theme</h2>
            <p className="text-xs text-slate-500">Switch between Clean White and Midnight Navy dark mode.</p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
          </button>
        </div>

        <form onSubmit={handleSaveGoal} className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
          <div>
            <label htmlFor="set-goal" className="block text-sm font-bold text-slate-900 dark:text-white">
              Daily Study Goal (Minutes)
            </label>
            <input
              id="set-goal"
              type="number"
              min={10}
              max={240}
              value={goalMinutes}
              onChange={(e) => setGoalMinutes(Number(e.target.value))}
              className="mt-2 w-36 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
            Update Goal
          </button>
        </form>

        <div className="flex items-start gap-3 text-xs text-slate-600 dark:text-slate-300">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <p>
            Minor safety controls are enforced automatically: your profile and notes remain private unless explicitly linked to a verified guardian account.
          </p>
        </div>
      </div>
    </div>
  );
}
