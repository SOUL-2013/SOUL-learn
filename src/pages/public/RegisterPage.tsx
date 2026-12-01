import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, UserPlus } from 'lucide-react';
import { BOARDS, CLASS_LEVELS, SUBJECTS_LIST } from '../../data/sampleCurriculum';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { BoardType, LanguageType } from '../../types/soul';
import { getDefaultDashboardPath } from '../../utils/academicFilters';
import { validateEmail } from '../../utils/validation';

type RegisterRole = 'student' | 'teacher' | 'parent';

export function RegisterPage() {
  const { registerWithEmail, signInWithGoogle, enterSandboxSession } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState<RegisterRole>('student');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Student onboarding
  const [classLevel, setClassLevel] = useState(10);
  const [board, setBoard] = useState<BoardType>('WBBSE');
  const [schoolName, setSchoolName] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageType>('English');
  const [learningInterests, setLearningInterests] = useState<string[]>(['Mathematics', 'Physical Science']);
  const [guardianEmail, setGuardianEmail] = useState('');
  const [guardianConsent, setGuardianConsent] = useState(false);

  // Teacher onboarding
  const [qualification, setQualification] = useState('');
  const [teacherSubjects, setTeacherSubjects] = useState<string[]>(['Physical Science']);
  const [teacherBoards, setTeacherBoards] = useState<BoardType[]>(['WBBSE']);

  const [loading, setLoading] = useState(false);

  const toggleInterest = (sub: string) => {
    setLearningInterests((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub].slice(0, 6)
    );
  };

  const handleGoogleOnboarding = async () => {
    setLoading(true);
    try {
      const acct = await signInWithGoogle(role);
      showToast('Account created', 'success', `Signed in as ${acct.displayName}`);
      navigate(getDefaultDashboardPath(acct.role));
    } catch (err) {
      showToast('Google registration failed', 'error', err instanceof Error ? err.message : 'Unable to register.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !validateEmail(email) || password.length < 6) {
      showToast('Invalid details', 'error', 'Enter your full name, a valid email, and a password of at least 6 characters.');
      return;
    }

    if (role === 'student' && !guardianConsent) {
      showToast('Guardian consent required', 'error', 'Please confirm guardian awareness/consent for minor learner protection.');
      return;
    }

    if (role === 'teacher' && qualification.trim().length < 2) {
      showToast('Qualification required', 'error', 'Please state your teaching qualification for admin verification.');
      return;
    }

    setLoading(true);
    try {
      const acct = await registerWithEmail({
        email,
        password,
        role,
        fullName: fullName.trim(),
        studentOnboarding:
          role === 'student'
            ? {
                fullName: fullName.trim(),
                classLevel,
                board,
                schoolName: schoolName.trim(),
                preferredLanguage,
                learningInterests,
                guardianEmail: guardianEmail.trim(),
                guardianConsent,
              }
            : undefined,
        teacherOnboarding:
          role === 'teacher'
            ? {
                fullName: fullName.trim(),
                qualification: qualification.trim(),
                subjects: teacherSubjects,
                boards: teacherBoards,
              }
            : undefined,
      });
      showToast(
        role === 'teacher' ? 'Teacher application submitted' : 'Account registered',
        'success',
        role === 'teacher'
          ? 'Your teacher profile is awaiting administrator approval.'
          : 'Verification email sent. Welcome to SOUL Learn!'
      );
      navigate(getDefaultDashboardPath(acct.role));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration error.';
      if (msg.includes('operation-not-allowed')) {
        showToast(
          'Email/Password disabled in Firebase',
          'error',
          'Enable Email/Password in Firebase Auth Console, use Google Sign-In, or preview the sandbox workspace below.'
        );
      } else {
        showToast('Registration failed', 'error', msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePreviewOnboarding = () => {
    if (!fullName.trim()) {
      showToast('Enter your name', 'error', 'Please provide your full name to personalize the preview workspace.');
      return;
    }
    enterSandboxSession(role, {
      fullName: fullName.trim(),
      classLevel,
      board,
      schoolName: schoolName.trim(),
      preferredLanguage,
      learningInterests,
      guardianEmail: guardianEmail.trim(),
      guardianConsent,
    });
    showToast('Workspace ready', 'success', `Personalized for ${board} Class ${classLevel} (${preferredLanguage}).`);
    navigate(getDefaultDashboardPath(role));
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Create Your SOUL Learn Account</h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Select your role to tailor onboarding. Administrator privileges are never self-assigned.
        </p>

        {/* Role Switcher */}
        <div
          role="tablist"
          aria-label="Account role"
          className="mt-6 grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-950"
        >
          {(['student', 'teacher', 'parent'] as const).map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={role === r}
              onClick={() => setRole(r)}
              className={`rounded-lg py-2 text-sm font-semibold capitalize transition-colors ${
                role === r
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleOnboarding}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          <LogIn className="h-4 w-4 text-blue-600" />
          Quick Register with Google ({role})
        </button>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5 border-t border-slate-200 pt-6 dark:border-slate-800">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Aarav Sen"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.in"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Password (minimum 6 characters)
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          {role === 'student' && (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Student Onboarding</p>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="reg-board" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    School Board
                  </label>
                  <select
                    id="reg-board"
                    value={board}
                    onChange={(e) => setBoard(e.target.value as BoardType)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  >
                    {BOARDS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="reg-class" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Class (1–12)
                  </label>
                  <select
                    id="reg-class"
                    value={classLevel}
                    onChange={(e) => setClassLevel(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  >
                    {CLASS_LEVELS.map((c) => (
                      <option key={c} value={c}>Class {c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="reg-lang" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Preferred Language
                  </label>
                  <select
                    id="reg-lang"
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value as LanguageType)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="English">English</option>
                    <option value="Bengali">Bengali (বাংলা)</option>
                    <option value="Hindi">Hindi (हिन्दी)</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-school" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    School Name (optional)
                  </label>
                  <input
                    id="reg-school"
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="Optional"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="reg-guardian-email" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Parent / Guardian Email (optional)
                  </label>
                  <input
                    id="reg-guardian-email"
                    type="email"
                    value={guardianEmail}
                    onChange={(e) => setGuardianEmail(e.target.value)}
                    placeholder="parent@example.in"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Learning Interests</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SUBJECTS_LIST.slice(0, 8).map((sub) => {
                    const selected = learningInterests.includes(sub);
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => toggleInterest(sub)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                            : 'border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                        }`}
                      >
                        {sub}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={guardianConsent}
                  onChange={(e) => setGuardianConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300"
                />
                <span>
                  I confirm parent/guardian consent for a minor student account in accordance with Indian DPDP guidelines.
                </span>
              </label>
            </div>
          )}

          {role === 'teacher' && (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Teacher Credentials (Requires Admin Approval)
              </p>
              <div>
                <label htmlFor="reg-qual" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Academic Qualification
                </label>
                <input
                  id="reg-qual"
                  type="text"
                  required
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  placeholder="e.g., M.Sc. Physics, B.Ed."
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-tsub" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Primary Subject
                  </label>
                  <select
                    id="reg-tsub"
                    value={teacherSubjects[0]}
                    onChange={(e) => setTeacherSubjects([e.target.value])}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  >
                    {SUBJECTS_LIST.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="reg-tboard" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Primary Board
                  </label>
                  <select
                    id="reg-tboard"
                    value={teacherBoards[0]}
                    onChange={(e) => setTeacherBoards([e.target.value as BoardType])}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  >
                    {BOARDS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {role === 'parent' && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
              Parent accounts can request links to student accounts after signing in and view only authorized progress, assignments, and test results.
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <UserPlus className="h-4 w-4" />
              {loading ? 'Creating account...' : 'Create Firebase Account'}
            </button>
            <button
              type="button"
              onClick={handlePreviewOnboarding}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Launch Sample Preview
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
