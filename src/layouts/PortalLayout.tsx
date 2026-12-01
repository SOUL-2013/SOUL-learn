import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  BookMarked,
  BookOpen,
  Bot,
  CalendarDays,
  ClipboardCheck,
  Code2,
  FileText,
  FolderKanban,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sun,
  UserCheck,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import type { UserRole } from '../types/soul';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

function getNavForRole(role: UserRole): NavItem[] {
  if (role === 'teacher') {
    return [
      { to: '/teacher/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
      { to: '/teacher/classes', label: 'Classes', icon: <Users className="h-4 w-4" /> },
      { to: '/teacher/students', label: 'Students', icon: <GraduationCap className="h-4 w-4" /> },
      { to: '/teacher/courses', label: 'Courses', icon: <BookOpen className="h-4 w-4" /> },
      { to: '/teacher/lessons', label: 'Lessons', icon: <FileText className="h-4 w-4" /> },
      { to: '/teacher/assignments', label: 'Assignments', icon: <FolderKanban className="h-4 w-4" /> },
      { to: '/teacher/exams', label: 'Examinations', icon: <ClipboardCheck className="h-4 w-4" /> },
      { to: '/teacher/results', label: 'Evaluate Results', icon: <BarChart3 className="h-4 w-4" /> },
      { to: '/teacher/announcements', label: 'Announcements', icon: <MessageSquare className="h-4 w-4" /> },
    ];
  }
  if (role === 'parent') {
    return [
      { to: '/parent/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
      { to: '/parent/progress', label: 'Academic Progress', icon: <BarChart3 className="h-4 w-4" /> },
      { to: '/parent/results', label: 'Exam Results', icon: <ClipboardCheck className="h-4 w-4" /> },
      { to: '/parent/assignments', label: 'Assignments', icon: <FolderKanban className="h-4 w-4" /> },
      { to: '/parent/settings', label: 'Consent & Settings', icon: <Settings className="h-4 w-4" /> },
    ];
  }
  if (role === 'admin') {
    return [
      { to: '/admin/dashboard', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
      { to: '/admin/users', label: 'Users', icon: <Users className="h-4 w-4" /> },
      { to: '/admin/students', label: 'Students', icon: <GraduationCap className="h-4 w-4" /> },
      { to: '/admin/teachers', label: 'Teacher Approval', icon: <UserCheck className="h-4 w-4" /> },
      { to: '/admin/courses', label: 'Courses', icon: <BookOpen className="h-4 w-4" /> },
      { to: '/admin/subjects', label: 'Boards & Subjects', icon: <Layers className="h-4 w-4" /> },
      { to: '/admin/content', label: 'Content & Library', icon: <Library className="h-4 w-4" /> },
      { to: '/admin/exams', label: 'Exams', icon: <ClipboardCheck className="h-4 w-4" /> },
      { to: '/admin/moderation', label: 'Moderation', icon: <ShieldAlert className="h-4 w-4" /> },
      { to: '/admin/reports', label: 'Audit & Reports', icon: <BarChart3 className="h-4 w-4" /> },
      { to: '/admin/settings', label: 'Configuration', icon: <Settings className="h-4 w-4" /> },
    ];
  }
  return [
    { to: '/student/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { to: '/student/coding-lab', label: 'HTML · CSS · Python', icon: <Code2 className="h-4 w-4" /> },
    { to: '/student/courses', label: 'All Courses', icon: <BookOpen className="h-4 w-4" /> },
    { to: '/student/subjects', label: 'Curriculum Tree', icon: <Layers className="h-4 w-4" /> },
    { to: '/student/lessons', label: 'Lessons', icon: <FileText className="h-4 w-4" /> },
    { to: '/student/exams', label: 'Exam Centre', icon: <ClipboardCheck className="h-4 w-4" /> },
    { to: '/student/results', label: 'Results', icon: <BarChart3 className="h-4 w-4" /> },
    { to: '/student/ai-tutor', label: 'SOUL AI Tutor', icon: <Bot className="h-4 w-4" /> },
    { to: '/student/notes', label: 'Notes & Bookmarks', icon: <BookMarked className="h-4 w-4" /> },
    { to: '/student/study-planner', label: 'Study Tools', icon: <CalendarDays className="h-4 w-4" /> },
    { to: '/student/flashcards', label: 'Flashcards', icon: <Layers className="h-4 w-4" /> },
    { to: '/student/library', label: 'Digital Library', icon: <Library className="h-4 w-4" /> },
    { to: '/student/achievements', label: 'Achievements', icon: <Award className="h-4 w-4" /> },
    { to: '/student/community', label: 'Community', icon: <MessageSquare className="h-4 w-4" /> },
    { to: '/student/profile', label: 'Profile', icon: <UserCircle className="h-4 w-4" /> },
    { to: '/student/settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
  ];
}

export function PortalLayout({ portalRole }: { portalRole: UserRole }) {
  const { account, studentProfile, emailVerified, resendVerificationEmail, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const activeRole = account?.role === 'admin' ? portalRole : account?.role || portalRole;
  const navItems = getNavForRole(activeRole);

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) return;
    if (activeRole === 'student') {
      navigate(`/student/courses?q=${encodeURIComponent(q)}`);
    } else if (activeRole === 'teacher') {
      navigate(`/teacher/courses?q=${encodeURIComponent(q)}`);
    } else if (activeRole === 'admin') {
      navigate(`/admin/users?q=${encodeURIComponent(q)}`);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('Signed out', 'info', 'Your SOUL Learn session has ended cleanly.');
    navigate('/login');
  };

  const handleResendVerify = async () => {
    try {
      await resendVerificationEmail();
      showToast('Verification email sent', 'success', 'Please check your inbox and reload after verifying.');
    } catch {
      showToast('Could not send email', 'error', 'Please wait a minute before requesting another verification email.');
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-[#0B1120]">
      <div className="overflow-y-auto px-4 py-5">
        <div className="flex items-center justify-between px-2">
          <Link to="/" className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            SOUL Learn
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-500 lg:hidden hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-1 px-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          {activeRole.charAt(0).toUpperCase() + activeRole.slice(1)} Portal
          {studentProfile ? ` · ${studentProfile.board} Class ${studentProfile.classLevel}` : ''}
        </p>

        <nav className="mt-5 space-y-1" aria-label={`${activeRole} portal navigation`}>
          {navItems.map((item) => {
            const active =
              location.pathname === item.to ||
              (item.to !== '/' && location.pathname.startsWith(`${item.to}/`));
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white'
                }`}
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
        <div className="mb-3 px-2">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            {account?.displayName || 'SOUL Learner'}
          </p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{account?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-[#070B19] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 lg:block dark:border-slate-800">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] border-r border-slate-200 dark:border-slate-800">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/85 px-4 py-3 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-[#070B19]/85">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden dark:border-slate-800 dark:text-slate-200"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="truncate text-sm font-medium text-slate-600 dark:text-slate-400">
              SOUL Learn · {activeRole.charAt(0).toUpperCase() + activeRole.slice(1)} Workspace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <form onSubmit={handleGlobalSearch} className="hidden sm:flex items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search courses or topics..."
                  aria-label="Search workspace"
                  className="w-56 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-950"
                />
              </div>
            </form>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {account?.isSandbox && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-200 bg-blue-50/70 px-4 py-2 text-xs text-blue-900 sm:px-6 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200">
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Sample Preview Session — Changes save locally in this browser. Sign in with Firebase to sync to Cloud Firestore.
            </span>
            <Link to="/login" className="font-semibold underline hover:no-underline">
              Sign in with Google or Email
            </Link>
          </div>
        )}

        {!emailVerified && !account?.isSandbox && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 sm:px-6 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
            <span>
              Please verify your email address ({account?.email}) to enable Cloud Firestore syncing.
            </span>
            <button
              type="button"
              onClick={handleResendVerify}
              className="font-semibold underline hover:no-underline"
            >
              Resend Verification Email
            </button>
          </div>
        )}

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
