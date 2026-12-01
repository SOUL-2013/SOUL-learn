import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Library,
  Plus,
  Settings,
  ShieldAlert,
  UserCheck,
  Users,
} from 'lucide-react';
import { BOARDS, CLASS_LEVELS, SUBJECTS_LIST } from '../../data/sampleCurriculum';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useToast } from '../../context/ToastContext';
import type { BoardType, LibraryResource } from '../../types/soul';
import { EmptyState, PageHeader } from '../../components/ui/StateViews';

export function AdminDashboardPage() {
  const {
    adminUsers,
    courses,
    lessons,
    examinations,
    communityReports,
    auditLogs,
    updateAdminUserStatus,
  } = useWorkspace();
  const { showToast } = useToast();

  const pendingTeachers = adminUsers.filter((u) => u.role === 'teacher' && u.status === 'pending_approval');
  const openReports = communityReports.filter((r) => r.status === 'open');

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="SOUL Governance Console"
        title="Platform Administration Overview"
        description="Monitor platform accounts, approve teacher applicants, review community reports, and audit configuration changes."
      />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Managed Accounts</span>
            <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {adminUsers.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {pendingTeachers.length} teacher approval pending
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Academic Content</span>
            <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {courses.length} / {lessons.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Courses / published lessons</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Assessments</span>
            <ClipboardCheck className="h-4 w-4 text-violet-600 dark:text-violet-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {examinations.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Published sample exams</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Open Moderation</span>
            <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {openReports.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Flagged items in queue</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Pending Teacher Approvals</h2>
            <Link to="/admin/teachers" className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Manage Teachers
            </Link>
          </div>
          {pendingTeachers.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              All pending teacher applications have been reviewed.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {pendingTeachers.map((teacher) => (
                <div
                  key={teacher.uid}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{teacher.displayName}</p>
                    <p className="text-xs text-slate-500">{teacher.email}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        updateAdminUserStatus(teacher.uid, 'active');
                        showToast('Teacher approved', 'success', `${teacher.displayName} is now active.`);
                      }}
                      className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateAdminUserStatus(teacher.uid, 'suspended');
                        showToast('Application declined', 'info', `${teacher.displayName} marked suspended.`);
                      }}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold dark:border-slate-700"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Audit Trail</h2>
            <Link to="/admin/reports" className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Full Logs
            </Link>
          </div>
          <ul className="mt-4 space-y-2.5">
            {auditLogs.slice(0, 4).map((log) => (
              <li key={log.id} className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800">
                <p className="font-mono font-semibold text-blue-600 dark:text-blue-400">{log.action}</p>
                <p className="mt-0.5 text-slate-700 dark:text-slate-300">{log.summary}</p>
                <p className="mt-1 text-slate-500">
                  {log.actorEmail} · {new Date(log.createdAt).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function AdminUsersPage({ roleFilter }: { roleFilter?: 'student' | 'teacher' }) {
  const { adminUsers, updateAdminUserStatus } = useWorkspace();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');

  const filtered = adminUsers.filter((u) => {
    if (roleFilter && u.role !== roleFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${u.displayName} ${u.email} ${u.role}`.toLowerCase().includes(q);
  });

  const title =
    roleFilter === 'student'
      ? 'Student Accounts'
      : roleFilter === 'teacher'
      ? 'Teacher Approvals & Faculty'
      : 'All Platform Users';

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Access Control"
        title={title}
        description="Inspect account status and approve or suspend platform access with immutable audit logging."
        actions={
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name or email..."
            aria-label="Search users"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<UserCheck className="h-6 w-6" />}
          title="No matching accounts"
          description="Try clearing the search query."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5 font-medium">User</th>
                <th className="px-5 py-3.5 font-medium">Role</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((user) => (
                <tr key={user.uid}>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900 dark:text-white">{user.displayName}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </td>
                  <td className="px-5 py-3.5 capitalize">{user.role}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`text-xs font-semibold capitalize ${
                        user.status === 'active'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : user.status === 'pending_approval'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {user.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-2">
                      {user.status !== 'active' && (
                        <button
                          type="button"
                          onClick={() => {
                            updateAdminUserStatus(user.uid, 'active');
                            showToast('Account activated', 'success', `${user.displayName} is now active.`);
                          }}
                          className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          Approve / Activate
                        </button>
                      )}
                      {user.status !== 'suspended' && (
                        <button
                          type="button"
                          onClick={() => {
                            updateAdminUserStatus(user.uid, 'suspended');
                            showToast('Account suspended', 'info', `${user.displayName} suspended.`);
                          }}
                          className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                        >
                          Suspend
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AdminCoursesPage() {
  const { courses, createCourse } = useWorkspace();
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [board, setBoard] = useState<BoardType>('CBSE');
  const [classLevel, setClassLevel] = useState(10);
  const [subject, setSubject] = useState('Mathematics');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createCourse({
      title: title.trim(),
      description: `Admin-curated ${board} Class ${classLevel} ${subject} track.`,
      board,
      classLevel,
      subject,
      isPublished: true,
    });
    setTitle('');
    showToast('Course added', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Curriculum Management"
        title="Platform Courses"
        description="Inspect all courses across WBBSE, CBSE, and ICSE or publish new tracks."
      />
      <form onSubmit={handleAdd} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-5 dark:border-slate-800 dark:bg-slate-900">
        <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New course title..." aria-label="New course title" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-2 dark:border-slate-700 dark:bg-slate-950" />
        <select value={board} onChange={(e) => setBoard(e.target.value as BoardType)} aria-label="Board" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950">
          {BOARDS.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
        <select value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Subject" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950">
          {SUBJECTS_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          <Plus className="h-4 w-4" />
          Add Course
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              {c.board} · Class {c.classLevel} · {c.subject}
            </p>
            <h3 className="mt-1 font-bold text-slate-900 dark:text-white">{c.title}</h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{c.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSubjectsPage() {
  const { courses, lessons, examinations } = useWorkspace();

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Boards & Taxonomy"
        title="Boards & Subject Coverage"
        description="Curriculum distribution across WBBSE, CBSE, ICSE, and core school subjects."
      />

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <tr>
              <th className="px-5 py-3.5 font-medium">Subject</th>
              <th className="px-5 py-3.5 font-medium">WBBSE Courses</th>
              <th className="px-5 py-3.5 font-medium">CBSE Courses</th>
              <th className="px-5 py-3.5 font-medium">ICSE Courses</th>
              <th className="px-5 py-3.5 font-medium">Lessons</th>
              <th className="px-5 py-3.5 font-medium">Exams</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {SUBJECTS_LIST.map((subject) => (
              <tr key={subject}>
                <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">{subject}</td>
                {BOARDS.map((b) => (
                  <td key={b} className="px-5 py-3 font-mono tabular-nums">
                    {courses.filter((c) => c.subject === subject && c.board === b).length}
                  </td>
                ))}
                <td className="px-5 py-3 font-mono tabular-nums">
                  {lessons.filter((l) => l.subject === subject).length}
                </td>
                <td className="px-5 py-3 font-mono tabular-nums">
                  {examinations.filter((e) => e.subject === subject).length}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminContentPage() {
  const { libraryResources, createLibraryResource } = useWorkspace();
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Physical Science');
  const [board, setBoard] = useState<BoardType>('WBBSE');
  const [classLevel, setClassLevel] = useState(10);
  const [fileType, setFileType] = useState<LibraryResource['fileType']>('PDF');
  const [previewContent, setPreviewContent] = useState('');

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !previewContent.trim()) return;
    createLibraryResource({
      title: title.trim(),
      description: `Verified open educational study resource for ${board} Class ${classLevel}.`,
      subject,
      board,
      classLevel,
      author: 'SOUL Academic Council',
      fileType,
      licenseType: 'Open Educational Resource (CC BY 4.0)',
      previewContent: previewContent.trim(),
      isPublished: true,
    });
    setTitle('');
    setPreviewContent('');
    showToast('Library resource added', 'success');
  };

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Digital Library & Content"
        title="Manage Educational Resources"
        description="Publish verified open-licensed reference PDFs, study notes, and diagrams."
      />

      <form onSubmit={handlePublish} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">Publish Library Resource</h2>
        <div className="grid gap-4 sm:grid-cols-4">
          <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Resource title" aria-label="Resource title" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-2 dark:border-slate-700 dark:bg-slate-950" />
          <select value={board} onChange={(e) => setBoard(e.target.value as BoardType)} aria-label="Board" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950">
            {BOARDS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
          <select value={fileType} onChange={(e) => setFileType(e.target.value as LibraryResource['fileType'])} aria-label="File type" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950">
            <option value="PDF">PDF</option>
            <option value="Notes">Notes</option>
            <option value="Diagram">Diagram</option>
            <option value="Book">Book</option>
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <select value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Subject" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950">
            {SUBJECTS_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={classLevel} onChange={(e) => setClassLevel(Number(e.target.value))} aria-label="Class" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950">
            {CLASS_LEVELS.map((c) => <option key={c} value={c}>Class {c}</option>)}
          </select>
        </div>
        <textarea rows={3} required value={previewContent} onChange={(e) => setPreviewContent(e.target.value)} placeholder="Reference summary or reading excerpt..." aria-label="Preview content" className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          <Library className="h-4 w-4" />
          Publish Resource
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2">
        {libraryResources.map((res) => (
          <div key={res.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              {res.fileType} · {res.board} Class {res.classLevel} · {res.subject}
            </p>
            <h3 className="mt-1 font-bold text-slate-900 dark:text-white">{res.title}</h3>
            <p className="mt-1 text-xs text-slate-500">{res.licenseType}</p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{res.previewContent}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminExamsPage() {
  const { examinations } = useWorkspace();

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Assessment Oversight"
        title="Platform Examinations"
        description="Audit published chapter tests and subject assessments across boards."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {examinations.map((exam) => (
          <div key={exam.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              {exam.board} · Class {exam.classLevel} · {exam.subject}
            </p>
            <h3 className="mt-1 font-bold text-slate-900 dark:text-white">{exam.title}</h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{exam.description}</p>
            <p className="mt-3 font-mono text-xs text-slate-500">
              {exam.questions.length} questions · {exam.totalMarks} marks · {exam.durationMinutes} min
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminModerationPage() {
  const { communityReports, resolveCommunityReport } = useWorkspace();
  const { showToast } = useToast();

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Community Safety"
        title="Moderation Queue"
        description="Review student and teacher flagged threads. Resolving hides non-compliant posts and writes an audit log."
      />

      {communityReports.length === 0 ? (
        <EmptyState
          icon={<ShieldAlert className="h-6 w-6" />}
          title="Moderation queue clear"
          description="No community posts are currently flagged for review."
        />
      ) : (
        <div className="space-y-4">
          {communityReports.map((report) => (
            <div key={report.id} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Status: <span className="capitalize font-semibold">{report.status}</span> · Post ID {report.postId}
                  </p>
                  <h3 className="mt-1 font-bold text-slate-900 dark:text-white">{report.postTitle}</h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Reason: {report.reason}</p>
                </div>
                {report.status === 'open' && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resolveCommunityReport(report.id, true);
                        showToast('Post hidden', 'success', 'Thread removed from public view and logged.');
                      }}
                      className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                    >
                      Hide Post & Resolve
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resolveCommunityReport(report.id, false);
                        showToast('Report dismissed', 'info', 'Post remains visible.');
                      }}
                      className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold dark:border-slate-700"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminReportsPage() {
  const { auditLogs, submissions, communityPosts } = useWorkspace();

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Compliance & Analytics"
        title="Platform Reports & Audit Logs"
        description="Review activity totals and immutable administrative audit history."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Exam Submissions</span>
            <BarChart3 className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums">{submissions.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Visible Community Posts</span>
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums">
            {communityPosts.filter((p) => !p.isHidden).length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Audit Entries</span>
            <ShieldAlert className="h-4 w-4 text-violet-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums">{auditLogs.length}</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <tr>
              <th className="px-5 py-3.5 font-medium">Action</th>
              <th className="px-5 py-3.5 font-medium">Actor</th>
              <th className="px-5 py-3.5 font-medium">Summary</th>
              <th className="px-5 py-3.5 font-medium">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {auditLogs.map((log) => (
              <tr key={log.id}>
                <td className="px-5 py-3 font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {log.action}
                </td>
                <td className="px-5 py-3 text-xs">{log.actorEmail}</td>
                <td className="px-5 py-3 text-xs text-slate-600 dark:text-slate-300">{log.summary}</td>
                <td className="px-5 py-3 font-mono text-xs text-slate-500">
                  {new Date(log.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const { platformSettings, updatePlatformSettings } = useWorkspace();
  const { showToast } = useToast();

  const handleToggle = (key: 'allowRegistrations' | 'allowCommunityPosting' | 'aiTutorEnabled', value: boolean) => {
    updatePlatformSettings({ [key]: value });
    showToast('Configuration updated', 'success', 'Change recorded in platform audit log.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="System Configuration"
        title="Platform Settings"
        description="Manage registration availability, AI Tutor access, community posting, and default school board."
      />

      <div className="max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <Settings className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          Global Governance Controls
        </div>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
          <span>
            <span className="block font-semibold text-slate-900 dark:text-white">New Account Registrations</span>
            <span className="text-xs text-slate-500">Allow students, teachers, and parents to register accounts.</span>
          </span>
          <input
            type="checkbox"
            checked={platformSettings.allowRegistrations}
            onChange={(e) => handleToggle('allowRegistrations', e.target.checked)}
            className="h-4 w-4 rounded"
          />
        </label>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
          <span>
            <span className="block font-semibold text-slate-900 dark:text-white">Community Posting</span>
            <span className="text-xs text-slate-500">Enable moderated academic Q&A threads in student community.</span>
          </span>
          <input
            type="checkbox"
            checked={platformSettings.allowCommunityPosting}
            onChange={(e) => handleToggle('allowCommunityPosting', e.target.checked)}
            className="h-4 w-4 rounded"
          />
        </label>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
          <span>
            <span className="block font-semibold text-slate-900 dark:text-white">SOUL AI Tutor Endpoint</span>
            <span className="text-xs text-slate-500">Expose server-side Gemini tutoring to authenticated students.</span>
          </span>
          <input
            type="checkbox"
            checked={platformSettings.aiTutorEnabled}
            onChange={(e) => handleToggle('aiTutorEnabled', e.target.checked)}
            className="h-4 w-4 rounded"
          />
        </label>

        <div>
          <label htmlFor="admin-default-board" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Default Onboarding Board
          </label>
          <select
            id="admin-default-board"
            value={platformSettings.defaultBoard}
            onChange={(e) => {
              updatePlatformSettings({ defaultBoard: e.target.value as BoardType });
              showToast('Default board updated', 'success');
            }}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          >
            {BOARDS.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
