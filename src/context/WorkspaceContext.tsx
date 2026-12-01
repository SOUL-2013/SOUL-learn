import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_PLATFORM_SETTINGS,
  SAMPLE_ADMIN_USERS,
  SAMPLE_ANNOUNCEMENTS,
  SAMPLE_ASSIGNMENTS,
  SAMPLE_AUDIT_LOGS,
  SAMPLE_COMMUNITY_POSTS,
  SAMPLE_COURSES,
  SAMPLE_EXAMS,
  SAMPLE_FLASHCARDS,
  SAMPLE_LESSONS,
  SAMPLE_LIBRARY_RESOURCES,
  SAMPLE_NOTES,
  SAMPLE_REPORTS,
  SAMPLE_STUDY_PLANS,
  SAMPLE_TIMETABLE,
} from '../data/sampleCurriculum';
import {
  createCommunityPost,
  createCommunityReport,
  createSubmission,
  fetchCodingProjects,
  fetchPublishedCommunityPosts,
  fetchUserFlashcards,
  fetchUserLessonProgress,
  fetchUserNotes,
  fetchUserStudyPlans,
  fetchUserSubmissions,
  removeFlashcard,
  removeNote,
  removeStudyPlan,
  upsertCodingProject,
  upsertFlashcard,
  upsertLessonProgress,
  upsertNote,
  upsertStudyPlan,
} from '../services/firebase/firestoreService';
import type {
  AiConversation,
  Announcement,
  Assignment,
  AuditLog,
  BoardType,
  CodingProject,
  CommunityPost,
  CommunityReport,
  Course,
  Examination,
  Flashcard,
  Lesson,
  LessonProgress,
  LibraryResource,
  Note,
  PlatformSettings,
  StudyPlan,
  Submission,
  TimetableSlot,
  UserAccount,
} from '../types/soul';
import { useAuth } from './AuthContext';

interface WorkspaceContextValue {
  courses: Course[];
  lessons: Lesson[];
  lessonProgress: LessonProgress[];
  notes: Note[];
  flashcards: Flashcard[];
  studyPlans: StudyPlan[];
  timetable: TimetableSlot[];
  examinations: Examination[];
  submissions: Submission[];
  assignments: Assignment[];
  libraryResources: LibraryResource[];
  codingProjects: CodingProject[];
  communityPosts: CommunityPost[];
  communityReports: CommunityReport[];
  announcements: Announcement[];
  auditLogs: AuditLog[];
  adminUsers: UserAccount[];
  platformSettings: PlatformSettings;
  aiConversations: AiConversation[];
  loadingData: boolean;
  toggleLessonCompleted: (lesson: Lesson) => Promise<void>;
  toggleLessonBookmark: (lesson: Lesson) => Promise<void>;
  saveNote: (note: Omit<Note, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  saveFlashcard: (card: Omit<Flashcard, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deleteFlashcard: (id: string) => Promise<void>;
  incrementFlashcardReview: (id: string) => Promise<void>;
  saveStudyPlan: (plan: Omit<StudyPlan, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deleteStudyPlan: (id: string) => Promise<void>;
  addTimetableSlot: (slot: Omit<TimetableSlot, 'id' | 'userId'>) => void;
  deleteTimetableSlot: (id: string) => void;
  submitExamAttempt: (submission: Submission) => Promise<void>;
  evaluateSubmission: (submissionId: string, descriptiveScore: number, feedback: string) => void;
  saveCodingProject: (project: Omit<CodingProject, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<CodingProject>;
  addCommunityPost: (post: Omit<CommunityPost, 'id' | 'authorUid' | 'authorDisplayName' | 'authorRole' | 'replies' | 'isHidden' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  replyCommunityPost: (postId: string, body: string) => void;
  reportCommunityPost: (postId: string, postTitle: string, reason: string) => Promise<void>;
  resolveCommunityReport: (reportId: string, hidePost: boolean) => void;
  createCourse: (course: Omit<Course, 'id' | 'teacherUid' | 'teacherName' | 'createdAt' | 'updatedAt'>) => void;
  createLesson: (lesson: Omit<Lesson, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>) => void;
  createAssignment: (assignment: Omit<Assignment, 'id' | 'teacherUid' | 'teacherName' | 'createdAt' | 'updatedAt'>) => void;
  createExam: (exam: Omit<Examination, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>) => void;
  createLibraryResource: (res: Omit<LibraryResource, 'id' | 'uploadedBy' | 'createdAt' | 'updatedAt'>) => void;
  createAnnouncement: (ann: Omit<Announcement, 'id' | 'authorUid' | 'authorName' | 'createdAt'>) => void;
  updateAdminUserStatus: (uid: string, status: UserAccount['status']) => void;
  updatePlatformSettings: (patch: Partial<PlatformSettings>) => void;
  setAiConversations: React.Dispatch<React.SetStateAction<AiConversation[]>>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(undefined);
const LOCAL_WORKSPACE_PREFIX = 'soul_learn_ws_v1_';

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { account, firebaseUser, emailVerified, updateStudentProfileState, studentProfile } = useAuth();
  const [loadingData, setLoadingData] = useState(false);

  const [courses, setCourses] = useState<Course[]>(SAMPLE_COURSES);
  const [lessons, setLessons] = useState<Lesson[]>(SAMPLE_LESSONS);
  const [lessonProgress, setLessonProgress] = useState<LessonProgress[]>([]);
  const [notes, setNotes] = useState<Note[]>(SAMPLE_NOTES);
  const [flashcards, setFlashcards] = useState<Flashcard[]>(SAMPLE_FLASHCARDS);
  const [studyPlans, setStudyPlans] = useState<StudyPlan[]>(SAMPLE_STUDY_PLANS);
  const [timetable, setTimetable] = useState<TimetableSlot[]>(SAMPLE_TIMETABLE);
  const [examinations, setExaminations] = useState<Examination[]>(SAMPLE_EXAMS);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>(SAMPLE_ASSIGNMENTS);
  const [libraryResources, setLibraryResources] = useState<LibraryResource[]>(SAMPLE_LIBRARY_RESOURCES);
  const [codingProjects, setCodingProjects] = useState<CodingProject[]>([]);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(SAMPLE_COMMUNITY_POSTS);
  const [communityReports, setCommunityReports] = useState<CommunityReport[]>(SAMPLE_REPORTS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(SAMPLE_ANNOUNCEMENTS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(SAMPLE_AUDIT_LOGS);
  const [adminUsers, setAdminUsers] = useState<UserAccount[]>(SAMPLE_ADMIN_USERS);
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>(DEFAULT_PLATFORM_SETTINGS);
  const [aiConversations, setAiConversations] = useState<AiConversation[]>([]);

  const isCloudUser = Boolean(firebaseUser && emailVerified && account && !account.isSandbox);
  const storageKey = `${LOCAL_WORKSPACE_PREFIX}${account?.uid || 'guest'}`;

  // Load workspace state either from Firestore (authenticated user) or localStorage (sandbox/guest)
  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      if (isCloudUser && account) {
        setLoadingData(true);
        try {
          const [lp, n, fc, sp, subs, cp, posts] = await Promise.all([
            fetchUserLessonProgress(account.uid).catch(() => []),
            fetchUserNotes(account.uid).catch(() => []),
            fetchUserFlashcards(account.uid).catch(() => []),
            fetchUserStudyPlans(account.uid).catch(() => []),
            fetchUserSubmissions(account.uid).catch(() => []),
            fetchCodingProjects(account.uid).catch(() => []),
            fetchPublishedCommunityPosts().catch(() => []),
          ]);
          if (cancelled) return;
          setLessonProgress(lp);
          setNotes(n.length ? n : SAMPLE_NOTES);
          setFlashcards(fc.length ? fc : SAMPLE_FLASHCARDS);
          setStudyPlans(sp.length ? sp : SAMPLE_STUDY_PLANS);
          setSubmissions(subs);
          setCodingProjects(cp);
          if (posts.length) setCommunityPosts(posts);
        } finally {
          if (!cancelled) setLoadingData(false);
        }
        return;
      }

      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.lessonProgress)) setLessonProgress(parsed.lessonProgress);
          if (Array.isArray(parsed.notes)) setNotes(parsed.notes);
          if (Array.isArray(parsed.flashcards)) setFlashcards(parsed.flashcards);
          if (Array.isArray(parsed.studyPlans)) setStudyPlans(parsed.studyPlans);
          if (Array.isArray(parsed.timetable)) setTimetable(parsed.timetable);
          if (Array.isArray(parsed.submissions)) setSubmissions(parsed.submissions);
          if (Array.isArray(parsed.codingProjects)) setCodingProjects(parsed.codingProjects);
          if (Array.isArray(parsed.aiConversations)) setAiConversations(parsed.aiConversations);
          if (Array.isArray(parsed.communityPosts)) setCommunityPosts(parsed.communityPosts);
        }
      } catch {
        // ignore parse errors
      }
    }
    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [isCloudUser, account?.uid, storageKey]);

  // Persist local sandbox mutations cleanly
  useEffect(() => {
    if (isCloudUser) return;
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          lessonProgress,
          notes,
          flashcards,
          studyPlans,
          timetable,
          submissions,
          codingProjects,
          aiConversations,
          communityPosts,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [
    isCloudUser,
    storageKey,
    lessonProgress,
    notes,
    flashcards,
    studyPlans,
    timetable,
    submissions,
    codingProjects,
    aiConversations,
    communityPosts,
  ]);

  const uid = account?.uid || 'sandbox_student';

  const toggleLessonCompleted = async (lesson: Lesson) => {
    const existing = lessonProgress.find((p) => p.lessonId === lesson.id);
    const nextCompleted = !(existing?.completed ?? false);
    const updated: LessonProgress = {
      id: existing?.id || `${uid}_${lesson.id}`,
      userId: uid,
      lessonId: lesson.id,
      courseId: lesson.courseId,
      completed: nextCompleted,
      bookmarked: existing?.bookmarked ?? false,
      updatedAt: new Date().toISOString(),
    };
    setLessonProgress((prev) =>
      existing ? prev.map((p) => (p.lessonId === lesson.id ? updated : p)) : [...prev, updated]
    );
    if (studentProfile) {
      const deltaPoints = nextCompleted ? 25 : -25;
      await updateStudentProfileState({
        lastLessonId: lesson.id,
        points: Math.max(0, (studentProfile.points || 0) + deltaPoints),
      });
    }
    if (isCloudUser) {
      await upsertLessonProgress(updated, !existing);
    }
  };

  const toggleLessonBookmark = async (lesson: Lesson) => {
    const existing = lessonProgress.find((p) => p.lessonId === lesson.id);
    const updated: LessonProgress = {
      id: existing?.id || `${uid}_${lesson.id}`,
      userId: uid,
      lessonId: lesson.id,
      courseId: lesson.courseId,
      completed: existing?.completed ?? false,
      bookmarked: !(existing?.bookmarked ?? false),
      updatedAt: new Date().toISOString(),
    };
    setLessonProgress((prev) =>
      existing ? prev.map((p) => (p.lessonId === lesson.id ? updated : p)) : [...prev, updated]
    );
    if (isCloudUser) {
      await upsertLessonProgress(updated, !existing);
    }
  };

  const saveNote = async (
    input: Omit<Note, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    const existing = existingId ? notes.find((n) => n.id === existingId) : undefined;
    const note: Note = {
      id: existing?.id || `note_${Date.now()}`,
      userId: uid,
      ...input,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    setNotes((prev) => (existing ? prev.map((n) => (n.id === note.id ? note : n)) : [note, ...prev]));
    if (isCloudUser) {
      await upsertNote(note, !existing);
    }
  };

  const deleteNote = async (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (isCloudUser) {
      await removeNote(id);
    }
  };

  const saveFlashcard = async (
    input: Omit<Flashcard, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    const existing = existingId ? flashcards.find((c) => c.id === existingId) : undefined;
    const card: Flashcard = {
      id: existing?.id || `fc_${Date.now()}`,
      userId: uid,
      ...input,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    setFlashcards((prev) => (existing ? prev.map((c) => (c.id === card.id ? card : c)) : [card, ...prev]));
    if (isCloudUser) {
      await upsertFlashcard(card, !existing);
    }
  };

  const deleteFlashcard = async (id: string) => {
    setFlashcards((prev) => prev.filter((c) => c.id !== id));
    if (isCloudUser) {
      await removeFlashcard(id);
    }
  };

  const incrementFlashcardReview = async (id: string) => {
    const target = flashcards.find((c) => c.id === id);
    if (!target) return;
    const updated = { ...target, reviewCount: target.reviewCount + 1, updatedAt: new Date().toISOString() };
    setFlashcards((prev) => prev.map((c) => (c.id === id ? updated : c)));
    if (isCloudUser) {
      await upsertFlashcard(updated, false);
    }
  };

  const saveStudyPlan = async (
    input: Omit<StudyPlan, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    const existing = existingId ? studyPlans.find((s) => s.id === existingId) : undefined;
    const plan: StudyPlan = {
      id: existing?.id || `sp_${Date.now()}`,
      userId: uid,
      ...input,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    setStudyPlans((prev) => (existing ? prev.map((s) => (s.id === plan.id ? plan : s)) : [plan, ...prev]));
    if (isCloudUser) {
      await upsertStudyPlan(plan, !existing);
    }
  };

  const deleteStudyPlan = async (id: string) => {
    setStudyPlans((prev) => prev.filter((s) => s.id !== id));
    if (isCloudUser) {
      await removeStudyPlan(id);
    }
  };

  const addTimetableSlot = (slot: Omit<TimetableSlot, 'id' | 'userId'>) => {
    setTimetable((prev) => [...prev, { ...slot, id: `tt_${Date.now()}`, userId: uid }]);
  };

  const deleteTimetableSlot = (id: string) => {
    setTimetable((prev) => prev.filter((t) => t.id !== id));
  };

  const submitExamAttempt = async (submission: Submission) => {
    setSubmissions((prev) => [submission, ...prev]);
    if (studentProfile) {
      await updateStudentProfileState({
        points: (studentProfile.points || 0) + 40,
      });
    }
    if (isCloudUser) {
      await createSubmission(submission);
    }
  };

  const evaluateSubmission = (submissionId: string, descriptiveScore: number, feedback: string) => {
    setSubmissions((prev) =>
      prev.map((sub) => {
        if (sub.id !== submissionId) return sub;
        const totalScore = Math.min(sub.maxMarks, sub.objectiveScore + descriptiveScore);
        return {
          ...sub,
          descriptiveScore,
          totalScore,
          status: 'evaluated',
          feedback,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const saveCodingProject = async (
    input: Omit<CodingProject, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    const existing = existingId ? codingProjects.find((p) => p.id === existingId) : undefined;
    const project: CodingProject = {
      id: existing?.id || `proj_${Date.now()}`,
      userId: uid,
      ...input,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    setCodingProjects((prev) =>
      existing ? prev.map((p) => (p.id === project.id ? project : p)) : [project, ...prev]
    );
    if (isCloudUser) {
      await upsertCodingProject(project, !existing);
    }
    return project;
  };

  const addCommunityPost = async (
    input: Omit<
      CommunityPost,
      'id' | 'authorUid' | 'authorDisplayName' | 'authorRole' | 'replies' | 'isHidden' | 'createdAt' | 'updatedAt'
    >
  ) => {
    const now = new Date().toISOString();
    const role = account?.role === 'teacher' || account?.role === 'admin' ? account.role : 'student';
    const post: CommunityPost = {
      id: `post_${Date.now()}`,
      authorUid: uid,
      authorDisplayName: account?.displayName.split(' (')[0] || 'Learner',
      authorRole: role,
      ...input,
      replies: [],
      isHidden: false,
      createdAt: now,
      updatedAt: now,
    };
    setCommunityPosts((prev) => [post, ...prev]);
    if (isCloudUser) {
      await createCommunityPost(post);
    }
  };

  const replyCommunityPost = (postId: string, body: string) => {
    const role = account?.role === 'teacher' || account?.role === 'admin' ? account.role : 'student';
    setCommunityPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          replies: [
            ...post.replies,
            {
              id: `rep_${Date.now()}`,
              authorDisplayName: account?.displayName.split(' (')[0] || 'Learner',
              authorRole: role,
              body,
              createdAt: new Date().toISOString(),
            },
          ],
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const reportCommunityPost = async (postId: string, postTitle: string, reason: string) => {
    const now = new Date().toISOString();
    const report: CommunityReport = {
      id: `rep_${Date.now()}`,
      postId,
      postTitle,
      reporterUid: uid,
      reason,
      status: 'open',
      createdAt: now,
      updatedAt: now,
    };
    setCommunityReports((prev) => [report, ...prev]);
    if (isCloudUser) {
      await createCommunityReport(report);
    }
  };

  const resolveCommunityReport = (reportId: string, hidePost: boolean) => {
    const target = communityReports.find((r) => r.id === reportId);
    setCommunityReports((prev) =>
      prev.map((r) =>
        r.id === reportId ? { ...r, status: hidePost ? 'resolved' : 'dismissed', updatedAt: new Date().toISOString() } : r
      )
    );
    if (hidePost && target) {
      setCommunityPosts((prev) =>
        prev.map((p) => (p.id === target.postId ? { ...p, isHidden: true } : p))
      );
    }
    setAuditLogs((prev) => [
      {
        id: `audit_${Date.now()}`,
        actorUid: uid,
        actorEmail: account?.email || 'admin@soullearn.in',
        action: hidePost ? 'MODERATION_HIDE_POST' : 'MODERATION_DISMISS_REPORT',
        targetCollection: 'communityReports',
        targetId: reportId,
        summary: `${hidePost ? 'Hid post and resolved' : 'Dismissed'} report ${reportId}`,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const createCourse = (
    input: Omit<Course, 'id' | 'teacherUid' | 'teacherName' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = new Date().toISOString();
    setCourses((prev) => [
      {
        ...input,
        id: `course_${Date.now()}`,
        teacherUid: uid,
        teacherName: account?.displayName || 'SOUL Faculty',
        createdAt: now,
        updatedAt: now,
      },
      ...prev,
    ]);
  };

  const createLesson = (
    input: Omit<Lesson, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = new Date().toISOString();
    setLessons((prev) => [
      {
        ...input,
        id: `lesson_${Date.now()}`,
        createdBy: uid,
        createdAt: now,
        updatedAt: now,
      },
      ...prev,
    ]);
  };

  const createAssignment = (
    input: Omit<Assignment, 'id' | 'teacherUid' | 'teacherName' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = new Date().toISOString();
    setAssignments((prev) => [
      {
        ...input,
        id: `assign_${Date.now()}`,
        teacherUid: uid,
        teacherName: account?.displayName || 'SOUL Faculty',
        createdAt: now,
        updatedAt: now,
      },
      ...prev,
    ]);
  };

  const createExam = (
    input: Omit<Examination, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = new Date().toISOString();
    setExaminations((prev) => [
      {
        ...input,
        id: `exam_${Date.now()}`,
        createdBy: uid,
        createdAt: now,
        updatedAt: now,
      },
      ...prev,
    ]);
  };

  const createLibraryResource = (
    input: Omit<LibraryResource, 'id' | 'uploadedBy' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = new Date().toISOString();
    setLibraryResources((prev) => [
      {
        ...input,
        id: `lib_${Date.now()}`,
        uploadedBy: uid,
        createdAt: now,
        updatedAt: now,
      },
      ...prev,
    ]);
  };

  const createAnnouncement = (
    input: Omit<Announcement, 'id' | 'authorUid' | 'authorName' | 'createdAt'>
  ) => {
    setAnnouncements((prev) => [
      {
        ...input,
        id: `ann_${Date.now()}`,
        authorUid: uid,
        authorName: account?.displayName || 'SOUL Faculty',
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const updateAdminUserStatus = (targetUid: string, status: UserAccount['status']) => {
    setAdminUsers((prev) =>
      prev.map((u) => (u.uid === targetUid ? { ...u, status, updatedAt: new Date().toISOString() } : u))
    );
    setAuditLogs((prev) => [
      {
        id: `audit_${Date.now()}`,
        actorUid: uid,
        actorEmail: account?.email || 'admin@soullearn.in',
        action: `USER_STATUS_${status.toUpperCase()}`,
        targetCollection: 'users',
        targetId: targetUid,
        summary: `Changed status of account ${targetUid} to ${status}`,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const updatePlatformSettings = (patch: Partial<PlatformSettings>) => {
    setPlatformSettings((prev) => ({
      ...prev,
      ...patch,
      updatedBy: uid,
      updatedAt: new Date().toISOString(),
    }));
    setAuditLogs((prev) => [
      {
        id: `audit_${Date.now()}`,
        actorUid: uid,
        actorEmail: account?.email || 'admin@soullearn.in',
        action: 'UPDATE_PLATFORM_SETTINGS',
        targetCollection: 'platformSettings',
        targetId: 'global',
        summary: `Updated platform settings (${Object.keys(patch).join(', ')})`,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  return (
    <WorkspaceContext.Provider
      value={{
        courses,
        lessons,
        lessonProgress,
        notes,
        flashcards,
        studyPlans,
        timetable,
        examinations,
        submissions,
        assignments,
        libraryResources,
        codingProjects,
        communityPosts,
        communityReports,
        announcements,
        auditLogs,
        adminUsers,
        platformSettings,
        aiConversations,
        loadingData,
        toggleLessonCompleted,
        toggleLessonBookmark,
        saveNote,
        deleteNote,
        saveFlashcard,
        deleteFlashcard,
        incrementFlashcardReview,
        saveStudyPlan,
        deleteStudyPlan,
        addTimetableSlot,
        deleteTimetableSlot,
        submitExamAttempt,
        evaluateSubmission,
        saveCodingProject,
        addCommunityPost,
        replyCommunityPost,
        reportCommunityPost,
        resolveCommunityReport,
        createCourse,
        createLesson,
        createAssignment,
        createExam,
        createLibraryResource,
        createAnnouncement,
        updateAdminUserStatus,
        updatePlatformSettings,
        setAiConversations,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
