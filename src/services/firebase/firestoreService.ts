import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './config';
import { handleFirestoreError, OperationType } from './errors';
import type {
  UserAccount,
  StudentProfile,
  TeacherProfile,
  Note,
  Flashcard,
  StudyPlan,
  TimetableSlot,
  CodingProject,
  LessonProgress,
  Submission,
  CommunityPost,
  CommunityReport,
  Assignment,
  Course,
  Lesson,
  Examination,
  LibraryResource,
  Announcement,
  AuditLog,
  PlatformSettings,
  ParentLink,
} from '../../types/soul';
import { sanitizeTextInput } from '../../utils/validation';

function isoFromField(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function fetchUserAccount(uid: string): Promise<UserAccount | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: d.uid,
      email: d.email,
      displayName: d.displayName,
      role: d.role,
      status: d.status,
      createdAt: isoFromField(d.createdAt),
      updatedAt: isoFromField(d.updatedAt),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function createUserAccount(payload: {
  uid: string;
  email: string;
  displayName: string;
  role: 'student' | 'teacher' | 'parent';
}): Promise<UserAccount> {
  const path = `users/${payload.uid}`;
  const status = payload.role === 'teacher' ? 'pending_approval' : 'active';
  try {
    await setDoc(doc(db, 'users', payload.uid), {
      uid: payload.uid,
      email: sanitizeTextInput(payload.email, 200),
      displayName: sanitizeTextInput(payload.displayName, 100) || 'SOUL Learner',
      role: payload.role,
      status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const now = new Date().toISOString();
    return {
      uid: payload.uid,
      email: payload.email,
      displayName: payload.displayName,
      role: payload.role,
      status,
      createdAt: now,
      updatedAt: now,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchStudentProfile(uid: string): Promise<StudentProfile | null> {
  const path = `studentProfiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'studentProfiles', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: d.uid,
      fullName: d.fullName,
      classLevel: Number(d.classLevel),
      board: d.board,
      schoolName: d.schoolName || '',
      preferredLanguage: d.preferredLanguage,
      learningInterests: Array.isArray(d.learningInterests) ? d.learningInterests : [],
      guardianEmail: d.guardianEmail || '',
      guardianConsent: Boolean(d.guardianConsent),
      points: Number(d.points ?? 0),
      streakDays: Number(d.streakDays ?? 1),
      dailyGoalMinutes: Number(d.dailyGoalMinutes ?? 45),
      lastLessonId: d.lastLessonId || '',
      createdAt: isoFromField(d.createdAt),
      updatedAt: isoFromField(d.updatedAt),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveStudentProfile(profile: StudentProfile, isNew: boolean): Promise<void> {
  const path = `studentProfiles/${profile.uid}`;
  try {
    const data = {
      uid: profile.uid,
      fullName: sanitizeTextInput(profile.fullName, 100) || 'Student',
      classLevel: Math.min(12, Math.max(1, Math.round(profile.classLevel))),
      board: profile.board,
      schoolName: sanitizeTextInput(profile.schoolName || '', 150),
      preferredLanguage: profile.preferredLanguage,
      learningInterests: profile.learningInterests.slice(0, 10).map((s) => sanitizeTextInput(s, 60)),
      guardianEmail: sanitizeTextInput(profile.guardianEmail || '', 200),
      guardianConsent: Boolean(profile.guardianConsent),
      points: isNew ? 0 : Math.max(0, Math.round(profile.points)),
      streakDays: isNew ? 1 : Math.max(0, Math.round(profile.streakDays)),
      dailyGoalMinutes: Math.min(480, Math.max(10, Math.round(profile.dailyGoalMinutes || 45))),
      lastLessonId: sanitizeTextInput(profile.lastLessonId || '', 128),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'studentProfiles', profile.uid), data);
    } else {
      await updateDoc(doc(db, 'studentProfiles', profile.uid), data);
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveTeacherProfile(profile: TeacherProfile, isNew: boolean): Promise<void> {
  const path = `teacherProfiles/${profile.uid}`;
  try {
    const data = {
      uid: profile.uid,
      fullName: sanitizeTextInput(profile.fullName, 100) || 'Educator',
      qualification: sanitizeTextInput(profile.qualification, 160) || 'B.Ed',
      subjects: profile.subjects.slice(0, 10).map((s) => sanitizeTextInput(s, 80)),
      boards: profile.boards.slice(0, 3),
      approvalStatus: isNew ? 'pending' : profile.approvalStatus,
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'teacherProfiles', profile.uid), data);
    } else {
      await updateDoc(doc(db, 'teacherProfiles', profile.uid), data);
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function fetchUserNotes(uid: string): Promise<Note[]> {
  const path = 'notes';
  try {
    const q = query(collection(db, 'notes'), where('userId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        userId: d.userId,
        title: d.title,
        content: d.content,
        folder: d.folder,
        subject: d.subject,
        pinned: Boolean(d.pinned),
        createdAt: isoFromField(d.createdAt),
        updatedAt: isoFromField(d.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function upsertNote(note: Note, isNew: boolean): Promise<void> {
  const path = `notes/${note.id}`;
  try {
    const payload = {
      userId: note.userId,
      title: sanitizeTextInput(note.title, 160) || 'Untitled Note',
      content: sanitizeTextInput(note.content, 12000),
      folder: sanitizeTextInput(note.folder, 60) || 'General',
      subject: sanitizeTextInput(note.subject, 80) || 'General',
      pinned: Boolean(note.pinned),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'notes', note.id), payload);
    } else {
      await updateDoc(doc(db, 'notes', note.id), payload);
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeNote(noteId: string): Promise<void> {
  const path = `notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'notes', noteId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchUserFlashcards(uid: string): Promise<Flashcard[]> {
  const path = 'flashcards';
  try {
    const q = query(collection(db, 'flashcards'), where('userId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((s) => {
      const d = s.data();
      return {
        id: s.id,
        userId: d.userId,
        front: d.front,
        back: d.back,
        subject: d.subject,
        reviewCount: Number(d.reviewCount ?? 0),
        createdAt: isoFromField(d.createdAt),
        updatedAt: isoFromField(d.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function upsertFlashcard(card: Flashcard, isNew: boolean): Promise<void> {
  const path = `flashcards/${card.id}`;
  try {
    const payload = {
      userId: card.userId,
      front: sanitizeTextInput(card.front, 500),
      back: sanitizeTextInput(card.back, 1200),
      subject: sanitizeTextInput(card.subject, 80) || 'General',
      reviewCount: Math.max(0, Math.round(card.reviewCount)),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'flashcards', card.id), payload);
    } else {
      await updateDoc(doc(db, 'flashcards', card.id), payload);
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeFlashcard(cardId: string): Promise<void> {
  const path = `flashcards/${cardId}`;
  try {
    await deleteDoc(doc(db, 'flashcards', cardId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchUserStudyPlans(uid: string): Promise<StudyPlan[]> {
  const path = 'studyPlans';
  try {
    const q = query(collection(db, 'studyPlans'), where('userId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((s) => {
      const d = s.data();
      return {
        id: s.id,
        userId: d.userId,
        title: d.title,
        subject: d.subject,
        scheduledDate: d.scheduledDate,
        durationMinutes: Number(d.durationMinutes ?? 30),
        completed: Boolean(d.completed),
        createdAt: isoFromField(d.createdAt),
        updatedAt: isoFromField(d.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function upsertStudyPlan(plan: StudyPlan, isNew: boolean): Promise<void> {
  const path = `studyPlans/${plan.id}`;
  try {
    const payload = {
      userId: plan.userId,
      title: sanitizeTextInput(plan.title, 160),
      subject: sanitizeTextInput(plan.subject, 80),
      scheduledDate: sanitizeTextInput(plan.scheduledDate, 30),
      durationMinutes: Math.min(600, Math.max(5, Math.round(plan.durationMinutes))),
      completed: Boolean(plan.completed),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'studyPlans', plan.id), payload);
    } else {
      await updateDoc(doc(db, 'studyPlans', plan.id), payload);
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeStudyPlan(planId: string): Promise<void> {
  const path = `studyPlans/${planId}`;
  try {
    await deleteDoc(doc(db, 'studyPlans', planId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchUserLessonProgress(uid: string): Promise<LessonProgress[]> {
  const path = 'lessonProgress';
  try {
    const q = query(collection(db, 'lessonProgress'), where('userId', '==', uid), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((s) => {
      const d = s.data();
      return {
        id: s.id,
        userId: d.userId,
        lessonId: d.lessonId,
        courseId: d.courseId,
        completed: Boolean(d.completed),
        bookmarked: Boolean(d.bookmarked),
        updatedAt: isoFromField(d.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function upsertLessonProgress(progress: LessonProgress, isNew: boolean): Promise<void> {
  const path = `lessonProgress/${progress.id}`;
  try {
    const payload = {
      userId: progress.userId,
      lessonId: progress.lessonId,
      courseId: progress.courseId,
      completed: Boolean(progress.completed),
      bookmarked: Boolean(progress.bookmarked),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'lessonProgress', progress.id), payload);
    } else {
      await updateDoc(doc(db, 'lessonProgress', progress.id), payload);
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function fetchUserSubmissions(uid: string): Promise<Submission[]> {
  const path = 'submissions';
  try {
    const q = query(collection(db, 'submissions'), where('studentUid', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((s) => {
      const d = s.data();
      return {
        id: s.id,
        examId: d.examId,
        examTitle: d.examTitle,
        subject: 'Assessment',
        studentUid: d.studentUid,
        studentName: 'Student',
        answers: {},
        objectiveScore: Number(d.objectiveScore ?? 0),
        descriptiveScore: Number(d.descriptiveScore ?? 0),
        totalScore: Number(d.totalScore ?? 0),
        maxMarks: Number(d.maxMarks ?? 100),
        status: d.status,
        feedback: d.feedback || '',
        submittedAt: isoFromField(d.submittedAt),
        updatedAt: isoFromField(d.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createSubmission(sub: Submission): Promise<void> {
  const path = `submissions/${sub.id}`;
  try {
    await setDoc(doc(db, 'submissions', sub.id), {
      examId: sub.examId,
      examTitle: sanitizeTextInput(sub.examTitle, 160),
      studentUid: sub.studentUid,
      objectiveScore: Math.max(0, Math.round(sub.objectiveScore)),
      descriptiveScore: 0,
      totalScore: Math.max(0, Math.round(sub.objectiveScore)),
      maxMarks: Math.max(1, Math.round(sub.maxMarks)),
      status: 'submitted',
      feedback: sanitizeTextInput(sub.feedback || '', 2000),
      submittedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchCodingProjects(uid: string): Promise<CodingProject[]> {
  const path = 'codingProjects';
  try {
    const q = query(collection(db, 'codingProjects'), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((s) => {
      const d = s.data();
      return {
        id: s.id,
        userId: d.userId,
        title: d.title,
        language: d.language,
        html: d.html,
        css: d.css,
        js: d.js,
        createdAt: isoFromField(d.createdAt),
        updatedAt: isoFromField(d.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function upsertCodingProject(project: CodingProject, isNew: boolean): Promise<void> {
  const path = `codingProjects/${project.id}`;
  try {
    const payload = {
      userId: project.userId,
      title: sanitizeTextInput(project.title, 120) || 'Untitled Project',
      language: project.language,
      html: project.html.slice(0, 20000),
      css: project.css.slice(0, 20000),
      js: project.js.slice(0, 20000),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'codingProjects', project.id), payload);
    } else {
      await updateDoc(doc(db, 'codingProjects', project.id), payload);
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function fetchPublishedCommunityPosts(): Promise<CommunityPost[]> {
  const path = 'communityPosts';
  try {
    const q = query(collection(db, 'communityPosts'), where('isHidden', '==', false), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((s) => {
      const d = s.data();
      return {
        id: s.id,
        authorUid: d.authorUid,
        authorDisplayName: d.authorDisplayName,
        authorRole: d.authorRole,
        board: d.board,
        classLevel: Number(d.classLevel),
        subject: d.subject,
        category: d.category,
        title: d.title,
        body: d.body,
        replies: [],
        isHidden: Boolean(d.isHidden),
        createdAt: isoFromField(d.createdAt),
        updatedAt: isoFromField(d.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createCommunityPost(post: CommunityPost): Promise<void> {
  const path = `communityPosts/${post.id}`;
  try {
    await setDoc(doc(db, 'communityPosts', post.id), {
      authorUid: post.authorUid,
      authorDisplayName: sanitizeTextInput(post.authorDisplayName, 80),
      authorRole: post.authorRole,
      board: post.board,
      classLevel: Math.min(12, Math.max(1, Math.round(post.classLevel))),
      subject: sanitizeTextInput(post.subject, 80),
      category: post.category,
      title: sanitizeTextInput(post.title, 160),
      body: sanitizeTextInput(post.body, 4000),
      isHidden: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function createCommunityReport(report: CommunityReport): Promise<void> {
  const path = `communityReports/${report.id}`;
  try {
    await setDoc(doc(db, 'communityReports', report.id), {
      postId: report.postId,
      reporterUid: report.reporterUid,
      reason: sanitizeTextInput(report.reason, 300),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

// Admin & Teacher cloud helpers
export async function fetchAllUsersForAdmin(): Promise<UserAccount[]> {
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    return snap.docs.map((s) => {
      const d = s.data();
      return {
        uid: d.uid,
        email: d.email,
        displayName: d.displayName,
        role: d.role,
        status: d.status,
        createdAt: isoFromField(d.createdAt),
        updatedAt: isoFromField(d.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateUserStatusAsAdmin(
  uid: string,
  status: UserAccount['status'],
  actorUid: string
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), { status, updatedAt: serverTimestamp() });
    await setDoc(doc(db, 'auditLogs', `log_${Date.now()}`), {
      actorUid,
      action: `USER_STATUS_${status.toUpperCase()}`,
      targetCollection: 'users',
      targetId: uid,
      summary: `Updated account ${uid} status to ${status}`,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fetchPublishedAnnouncements(): Promise<Announcement[]> {
  const path = 'announcements';
  try {
    const snap = await getDocs(
      query(collection(db, 'announcements'), where('isPublished', '==', true), limit(30))
    );
    return snap.docs.map((s) => {
      const d = s.data();
      return {
        id: s.id,
        title: d.title,
        body: d.body,
        targetRole: d.targetRole,
        authorUid: d.authorUid,
        authorName: 'SOUL Educator',
        isPublished: Boolean(d.isPublished),
        createdAt: isoFromField(d.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

// Suppress unused import lint warnings while exporting full collection support
export type {
  TimetableSlot,
  Assignment,
  Course,
  Lesson,
  Examination,
  LibraryResource,
  AuditLog,
  PlatformSettings,
  ParentLink,
};
