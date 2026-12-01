import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../services/firebase/config';
import {
  createUserAccount,
  fetchStudentProfile,
  fetchUserAccount,
  saveStudentProfile,
  saveTeacherProfile,
} from '../services/firebase/firestoreService';
import type { BoardType, LanguageType, StudentProfile, UserAccount, UserRole } from '../types/soul';

const SANDBOX_STORAGE_KEY = 'soul_learn_sandbox_session';

export interface StudentOnboardingInput {
  fullName: string;
  classLevel: number;
  board: BoardType;
  schoolName?: string;
  preferredLanguage: LanguageType;
  learningInterests: string[];
  guardianEmail?: string;
  guardianConsent: boolean;
}

export interface TeacherOnboardingInput {
  fullName: string;
  qualification: string;
  subjects: string[];
  boards: BoardType[];
}

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  account: UserAccount | null;
  studentProfile: StudentProfile | null;
  authReady: boolean;
  emailVerified: boolean;
  signInWithGoogle: (intendedRole?: 'student' | 'teacher' | 'parent') => Promise<UserAccount>;
  loginWithEmail: (email: string, password: string) => Promise<UserAccount>;
  registerWithEmail: (params: {
    email: string;
    password: string;
    role: 'student' | 'teacher' | 'parent';
    studentOnboarding?: StudentOnboardingInput;
    teacherOnboarding?: TeacherOnboardingInput;
    fullName: string;
  }) => Promise<UserAccount>;
  completeStudentOnboarding: (input: StudentOnboardingInput) => Promise<void>;
  updateStudentProfileState: (patch: Partial<StudentProfile>) => Promise<void>;
  sendResetPasswordEmail: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  enterSandboxSession: (role: UserRole, customProfile?: Partial<StudentProfile>) => UserAccount;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Restore local Sandbox Preview session if no real Firebase auth is active
  const restoreSandbox = () => {
    try {
      const raw = localStorage.getItem(SANDBOX_STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw) as { account: UserAccount; studentProfile: StudentProfile | null };
      if (parsed.account) {
        setAccount(parsed.account);
        setStudentProfile(parsed.studentProfile);
        return true;
      }
    } catch {
      // ignore invalid cache
    }
    return false;
  };

  useEffect(() => {
    if (!isFirebaseConfigured) {
      restoreSandbox();
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          let acct = await fetchUserAccount(user.uid);
          if (!acct) {
            const isOwnerAdmin = user.email === 'soumadipbiswas2007@gmail.com' && user.emailVerified;
            acct = await createUserAccount({
              uid: user.uid,
              email: user.email || 'learner@soullearn.in',
              displayName: user.displayName || 'SOUL Learner',
              role: isOwnerAdmin ? 'student' : 'student',
            });
            if (isOwnerAdmin) {
              acct = { ...acct, role: 'admin' };
            }
          } else if (user.email === 'soumadipbiswas2007@gmail.com' && user.emailVerified) {
            acct = { ...acct, role: 'admin' };
          }
          setAccount(acct);
          if (acct.role === 'student') {
            const sp = await fetchStudentProfile(user.uid);
            setStudentProfile(sp);
          } else {
            setStudentProfile(null);
          }
        } catch {
          // If Firestore rules deny or offline, still keep signed-in metadata safely
          setAccount({
            uid: user.uid,
            email: user.email || '',
            displayName: user.displayName || 'SOUL Learner',
            role: user.email === 'soumadipbiswas2007@gmail.com' && user.emailVerified ? 'admin' : 'student',
            status: 'active',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      } else {
        if (!restoreSandbox()) {
          setAccount(null);
          setStudentProfile(null);
        }
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const enterSandboxSession = (role: UserRole, customProfile?: Partial<StudentProfile>): UserAccount => {
    const now = new Date().toISOString();
    const displayNames: Record<UserRole, string> = {
      student: customProfile?.fullName || 'Aarav Sen (Sample Student)',
      teacher: 'Ananya Chatterjee (Sample Teacher)',
      parent: 'Sanjay Sen (Sample Guardian)',
      admin: 'SOUL Platform Admin (Sample)',
    };
    const sandboxAccount: UserAccount = {
      uid: `sandbox_${role}`,
      email: `${role}.preview@soullearn.in`,
      displayName: displayNames[role],
      role,
      status: 'active',
      isSandbox: true,
      createdAt: now,
      updatedAt: now,
    };

    const sandboxStudent: StudentProfile | null =
      role === 'student'
        ? {
            uid: 'sandbox_student',
            fullName: customProfile?.fullName || 'Aarav Sen',
            classLevel: customProfile?.classLevel || 10,
            board: customProfile?.board || 'WBBSE',
            schoolName: customProfile?.schoolName || 'Kolkata Model High School',
            preferredLanguage: customProfile?.preferredLanguage || 'English',
            learningInterests: customProfile?.learningInterests || ['Physical Science', 'Mathematics', 'Coding'],
            guardianEmail: customProfile?.guardianEmail || 'sanjay.guardian@example.in',
            guardianConsent: customProfile?.guardianConsent ?? true,
            points: 0,
            streakDays: 1,
            dailyGoalMinutes: 45,
            lastLessonId: 'lesson_prism_dispersion',
            createdAt: now,
            updatedAt: now,
          }
        : null;

    setAccount(sandboxAccount);
    setStudentProfile(sandboxStudent);
    try {
      localStorage.setItem(
        SANDBOX_STORAGE_KEY,
        JSON.stringify({ account: sandboxAccount, studentProfile: sandboxStudent })
      );
    } catch {
      // ignore
    }
    return sandboxAccount;
  };

  const signInWithGoogle = async (intendedRole: 'student' | 'teacher' | 'parent' = 'student') => {
    localStorage.removeItem(SANDBOX_STORAGE_KEY);
    const cred = await signInWithPopup(auth, googleProvider);
    const user = cred.user;
    let acct = await fetchUserAccount(user.uid);
    if (!acct) {
      acct = await createUserAccount({
        uid: user.uid,
        email: user.email || 'user@soullearn.in',
        displayName: user.displayName || 'SOUL Learner',
        role: intendedRole,
      });
    }
    if (user.email === 'soumadipbiswas2007@gmail.com' && user.emailVerified) {
      acct = { ...acct, role: 'admin' };
    }
    setAccount(acct);
    if (acct.role === 'student') {
      const sp = await fetchStudentProfile(user.uid);
      setStudentProfile(sp);
    }
    return acct;
  };

  const loginWithEmail = async (email: string, password: string) => {
    localStorage.removeItem(SANDBOX_STORAGE_KEY);
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const user = cred.user;
    let acct = await fetchUserAccount(user.uid);
    if (!acct) {
      acct = await createUserAccount({
        uid: user.uid,
        email: user.email || email.trim(),
        displayName: user.displayName || 'SOUL Learner',
        role: 'student',
      });
    }
    setAccount(acct);
    if (acct.role === 'student') {
      const sp = await fetchStudentProfile(user.uid);
      setStudentProfile(sp);
    }
    return acct;
  };

  const registerWithEmail = async (params: {
    email: string;
    password: string;
    role: 'student' | 'teacher' | 'parent';
    studentOnboarding?: StudentOnboardingInput;
    teacherOnboarding?: TeacherOnboardingInput;
    fullName: string;
  }) => {
    localStorage.removeItem(SANDBOX_STORAGE_KEY);
    const cred = await createUserWithEmailAndPassword(auth, params.email.trim(), params.password);
    const user = cred.user;
    await updateProfile(user, { displayName: params.fullName });

    try {
      await sendEmailVerification(user);
    } catch {
      // non-fatal if email delivery rate-limited
    }

    const acct = await createUserAccount({
      uid: user.uid,
      email: params.email.trim(),
      displayName: params.fullName,
      role: params.role,
    });
    setAccount(acct);

    if (params.role === 'student' && params.studentOnboarding) {
      const now = new Date().toISOString();
      const sp: StudentProfile = {
        uid: user.uid,
        fullName: params.studentOnboarding.fullName,
        classLevel: params.studentOnboarding.classLevel,
        board: params.studentOnboarding.board,
        schoolName: params.studentOnboarding.schoolName || '',
        preferredLanguage: params.studentOnboarding.preferredLanguage,
        learningInterests: params.studentOnboarding.learningInterests,
        guardianEmail: params.studentOnboarding.guardianEmail || '',
        guardianConsent: params.studentOnboarding.guardianConsent,
        points: 0,
        streakDays: 1,
        dailyGoalMinutes: 45,
        createdAt: now,
        updatedAt: now,
      };
      if (user.emailVerified) {
        await saveStudentProfile(sp, true);
      }
      setStudentProfile(sp);
    }

    if (params.role === 'teacher' && params.teacherOnboarding && user.emailVerified) {
      const now = new Date().toISOString();
      await saveTeacherProfile(
        {
          uid: user.uid,
          fullName: params.teacherOnboarding.fullName,
          qualification: params.teacherOnboarding.qualification,
          subjects: params.teacherOnboarding.subjects,
          boards: params.teacherOnboarding.boards,
          approvalStatus: 'pending',
          createdAt: now,
          updatedAt: now,
        },
        true
      );
    }

    return acct;
  };

  const completeStudentOnboarding = async (input: StudentOnboardingInput) => {
    const uid = account?.uid || 'sandbox_student';
    const now = new Date().toISOString();
    const nextProfile: StudentProfile = {
      uid,
      fullName: input.fullName,
      classLevel: input.classLevel,
      board: input.board,
      schoolName: input.schoolName || '',
      preferredLanguage: input.preferredLanguage,
      learningInterests: input.learningInterests,
      guardianEmail: input.guardianEmail || '',
      guardianConsent: input.guardianConsent,
      points: studentProfile?.points ?? 0,
      streakDays: studentProfile?.streakDays ?? 1,
      dailyGoalMinutes: studentProfile?.dailyGoalMinutes ?? 45,
      lastLessonId: studentProfile?.lastLessonId || 'lesson_prism_dispersion',
      createdAt: studentProfile?.createdAt || now,
      updatedAt: now,
    };

    if (firebaseUser && firebaseUser.emailVerified && !account?.isSandbox) {
      await saveStudentProfile(nextProfile, !studentProfile);
    } else if (account?.isSandbox) {
      try {
        localStorage.setItem(
          SANDBOX_STORAGE_KEY,
          JSON.stringify({ account, studentProfile: nextProfile })
        );
      } catch {
        // ignore
      }
    }
    setStudentProfile(nextProfile);
  };

  const updateStudentProfileState = async (patch: Partial<StudentProfile>) => {
    if (!studentProfile) return;
    const updated: StudentProfile = {
      ...studentProfile,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    setStudentProfile(updated);

    if (firebaseUser && firebaseUser.emailVerified && !account?.isSandbox) {
      await saveStudentProfile(updated, false);
    } else if (account?.isSandbox) {
      try {
        localStorage.setItem(
          SANDBOX_STORAGE_KEY,
          JSON.stringify({ account, studentProfile: updated })
        );
      } catch {
        // ignore
      }
    }
  };

  const sendResetPasswordEmail = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const resendVerificationEmail = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const logout = async () => {
    localStorage.removeItem(SANDBOX_STORAGE_KEY);
    if (firebaseUser) {
      await signOut(auth);
    }
    setFirebaseUser(null);
    setAccount(null);
    setStudentProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        account,
        studentProfile,
        authReady,
        emailVerified: Boolean(account?.isSandbox || firebaseUser?.emailVerified),
        signInWithGoogle,
        loginWithEmail,
        registerWithEmail,
        completeStudentOnboarding,
        updateStudentProfileState,
        sendResetPasswordEmail,
        resendVerificationEmail,
        enterSandboxSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
