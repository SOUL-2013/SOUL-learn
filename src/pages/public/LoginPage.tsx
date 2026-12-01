import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getDefaultDashboardPath } from '../../utils/academicFilters';
import type { UserRole } from '../../types/soul';

export function LoginPage() {
  const { signInWithGoogle, loginWithEmail, sendResetPasswordEmail, enterSandboxSession } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const acct = await signInWithGoogle('student');
      showToast('Welcome back', 'success', `Signed in as ${acct.displayName}`);
      navigate(getDefaultDashboardPath(acct.role));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      showToast('Sign-in error', 'error', msg);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      showToast('Missing credentials', 'error', 'Please enter both email and password.');
      return;
    }
    setLoading(true);
    try {
      const acct = await loginWithEmail(email, password);
      showToast('Signed in', 'success', `Welcome back, ${acct.displayName}`);
      navigate(getDefaultDashboardPath(acct.role));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      if (msg.includes('operation-not-allowed')) {
        showToast(
          'Email sign-in not enabled in Firebase',
          'error',
          'Use Continue with Google or enable Email/Password sign-in in Firebase Console.'
        );
      } else {
        showToast('Authentication failed', 'error', msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) {
      showToast('Enter your email', 'error', 'Provide the email associated with your account.');
      return;
    }
    try {
      await sendResetPasswordEmail(resetEmail);
      showToast('Reset link sent', 'success', 'Check your inbox for password reset instructions.');
      setShowReset(false);
    } catch (err) {
      showToast('Reset failed', 'error', err instanceof Error ? err.message : 'Could not send reset email.');
    }
  };

  const handleSandboxEntry = (role: UserRole) => {
    const acct = enterSandboxSession(role);
    showToast('Sample preview active', 'info', `Exploring ${role} workspace (${acct.displayName})`);
    navigate(getDefaultDashboardPath(role));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Sign in to SOUL Learn</h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Access your personalized board curriculum, AI tutor, exams, and notes.
          </p>

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleLogin}
            className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <LogIn className="h-4 w-4 text-blue-600" />
            Continue with Google
          </button>

          <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            <span>or sign in with email</span>
            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          </div>

          {!showReset ? (
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="login-password" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowReset(true)}
                    className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handlePasswordReset} className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <KeyRound className="h-4 w-4 text-blue-600" />
                Reset Password
              </div>
              <div>
                <label htmlFor="reset-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Account Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowReset(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Send Reset Email
                </button>
              </div>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
            New to SOUL Learn?{' '}
            <Link to="/register" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Create an account
            </Link>
          </p>
        </div>

        {/* Sample Preview Portals */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Explore Sample Portals
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Preview any role immediately in a local sandbox session without modifying production Firebase accounts.
          </p>

          <div className="mt-5 space-y-2.5">
            {(
              [
                { role: 'student', title: 'Sample Student Portal', desc: 'WBBSE Class 10 · Lessons, Exam Centre, Coding Lab & Study Tools' },
                { role: 'teacher', title: 'Sample Teacher Portal', desc: 'Create classes, assignments, exams & evaluate submissions' },
                { role: 'parent', title: 'Sample Parent Portal', desc: 'Monitor linked student progress, test results & consent' },
                { role: 'admin', title: 'Sample Admin Console', desc: 'Teacher approvals, moderation queue, audit logs & settings' },
              ] as const
            ).map((item) => (
              <button
                key={item.role}
                type="button"
                onClick={() => handleSandboxEntry(item.role)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left transition-colors hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-blue-700 dark:hover:bg-blue-950/30"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{item.desc}</p>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
