export type BoardType = 'WBBSE' | 'CBSE' | 'ICSE';
export type LanguageType = 'English' | 'Bengali' | 'Hindi';
export type UserRole = 'student' | 'teacher' | 'parent' | 'admin';
export type AccountStatus = 'active' | 'pending_approval' | 'suspended';

export interface UserAccount {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  status: AccountStatus;
  isSandbox?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudentProfile {
  uid: string;
  fullName: string;
  classLevel: number;
  board: BoardType;
  schoolName?: string;
  preferredLanguage: LanguageType;
  learningInterests: string[];
  guardianEmail?: string;
  guardianConsent: boolean;
  points: number;
  streakDays: number;
  dailyGoalMinutes: number;
  lastLessonId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeacherProfile {
  uid: string;
  fullName: string;
  qualification: string;
  subjects: string[];
  boards: BoardType[];
  approvalStatus: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export interface ParentLink {
  id: string;
  parentUid: string;
  studentUid: string;
  studentName: string;
  relationship: string;
  status: 'pending' | 'approved';
  createdAt: string;
  updatedAt: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  board: BoardType;
  classLevel: number;
  subject: string;
  teacherUid: string;
  teacherName: string;
  coverImage?: string;
  isPublished: boolean;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PracticeQuestion {
  id: string;
  question: string;
  questionBn?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  board: BoardType;
  classLevel: number;
  subject: string;
  chapterTitle: string;
  topicTitle: string;
  title: string;
  titleBn?: string;
  orderIndex: number;
  durationMinutes: number;
  objectives: string[];
  summary: string;
  contentEn: string;
  contentBn?: string;
  importantPoints: string[];
  diagramImage?: string;
  diagramCaption?: string;
  videoLabel?: string;
  practiceQuestions: PracticeQuestion[];
  createdBy: string;
  isPublished: boolean;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LessonProgress {
  id: string;
  userId: string;
  lessonId: string;
  courseId: string;
  completed: boolean;
  bookmarked: boolean;
  updatedAt: string;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  folder: string;
  subject: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Flashcard {
  id: string;
  userId: string;
  front: string;
  back: string;
  subject: string;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface StudyPlan {
  id: string;
  userId: string;
  title: string;
  subject: string;
  scheduledDate: string;
  durationMinutes: number;
  completed: boolean;
  reminderTime?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TimetableSlot {
  id: string;
  userId: string;
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  startTime: string;
  endTime: string;
  subject: string;
  note?: string;
}

export type ExamQuestionType = 'mcq' | 'true_false' | 'fill_blank' | 'short_answer' | 'long_answer';

export interface ExamQuestion {
  id: string;
  type: ExamQuestionType;
  prompt: string;
  options?: string[];
  correctAnswer?: string;
  marks: number;
  explanation: string;
}

export interface Examination {
  id: string;
  title: string;
  description: string;
  board: BoardType;
  classLevel: number;
  subject: string;
  examType: 'chapter' | 'subject' | 'full';
  durationMinutes: number;
  totalMarks: number;
  questions: ExamQuestion[];
  createdBy: string;
  isPublished: boolean;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Submission {
  id: string;
  examId: string;
  examTitle: string;
  subject: string;
  studentUid: string;
  studentName: string;
  answers: Record<string, string>;
  objectiveScore: number;
  descriptiveScore: number;
  totalScore: number;
  maxMarks: number;
  status: 'submitted' | 'evaluated';
  feedback?: string;
  submittedAt: string;
  updatedAt: string;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  board: BoardType;
  classLevel: number;
  subject: string;
  dueDate: string;
  maxMarks: number;
  teacherUid: string;
  teacherName: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LibraryResource {
  id: string;
  title: string;
  description: string;
  subject: string;
  classLevel: number;
  board: BoardType;
  author: string;
  fileType: 'PDF' | 'Book' | 'Notes' | 'Diagram' | 'Video';
  licenseType: string;
  previewContent: string;
  uploadedBy: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CodingProject {
  id: string;
  userId: string;
  title: string;
  language: 'web' | 'python' | 'c';
  html: string;
  css: string;
  js: string;
  updatedAt: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorUid: string;
  authorDisplayName: string;
  authorRole: 'student' | 'teacher' | 'admin';
  board: BoardType;
  classLevel: number;
  subject: string;
  category: 'discussion' | 'question' | 'project' | 'announcement';
  title: string;
  body: string;
  replies: {
    id: string;
    authorDisplayName: string;
    authorRole: 'student' | 'teacher' | 'admin';
    body: string;
    createdAt: string;
  }[];
  isHidden: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityReport {
  id: string;
  postId: string;
  postTitle: string;
  reporterUid: string;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
  updatedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  targetRole: 'all' | 'student' | 'teacher' | 'parent';
  authorUid: string;
  authorName: string;
  isPublished: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
  createdAt: string;
}

export interface PlatformSettings {
  allowRegistrations: boolean;
  allowCommunityPosting: boolean;
  aiTutorEnabled: boolean;
  defaultBoard: BoardType;
  updatedBy: string;
  updatedAt: string;
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  feedback?: 'helpful' | 'unhelpful' | null;
}

export interface AiConversation {
  id: string;
  title: string;
  language: LanguageType;
  messages: AiMessage[];
  updatedAt: string;
}
