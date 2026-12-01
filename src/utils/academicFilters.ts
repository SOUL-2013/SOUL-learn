import type { BoardType, Course, Lesson, LessonProgress, StudyPlan, UserRole } from '../types/soul';

export interface LessonHierarchyGroup {
  chapterTitle: string;
  lessons: Lesson[];
}

export function filterCourses(
  courses: Course[],
  filters: {
    board?: BoardType | 'ALL';
    classLevel?: number | 'ALL';
    subject?: string | 'ALL';
    query?: string;
  }
): Course[] {
  const q = (filters.query ?? '').trim().toLowerCase();
  return courses.filter((course) => {
    if (filters.board && filters.board !== 'ALL' && course.board !== filters.board) return false;
    if (filters.classLevel && filters.classLevel !== 'ALL' && course.classLevel !== filters.classLevel) return false;
    if (filters.subject && filters.subject !== 'ALL' && course.subject !== filters.subject) return false;
    if (q) {
      const hay = `${course.title} ${course.subject} ${course.description} ${course.board} Class ${course.classLevel}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function groupLessonsByChapter(lessons: Lesson[]): LessonHierarchyGroup[] {
  const sorted = [...lessons].sort((a, b) => a.orderIndex - b.orderIndex);
  const map = new Map<string, Lesson[]>();
  for (const lesson of sorted) {
    const existing = map.get(lesson.chapterTitle);
    if (existing) {
      existing.push(lesson);
    } else {
      map.set(lesson.chapterTitle, [lesson]);
    }
  }
  return Array.from(map.entries()).map(([chapterTitle, groupLessons]) => ({
    chapterTitle,
    lessons: groupLessons,
  }));
}

export function getAdjacentLessons(
  allLessons: Lesson[],
  currentLessonId: string
): { previous: Lesson | null; next: Lesson | null } {
  const current = allLessons.find((l) => l.id === currentLessonId);
  if (!current) return { previous: null, next: null };

  const courseLessons = allLessons
    .filter((l) => l.courseId === current.courseId)
    .sort((a, b) => a.orderIndex - b.orderIndex);

  const index = courseLessons.findIndex((l) => l.id === currentLessonId);
  if (index === -1) return { previous: null, next: null };

  return {
    previous: index > 0 ? courseLessons[index - 1] : null,
    next: index < courseLessons.length - 1 ? courseLessons[index + 1] : null,
  };
}

export function computeCompletionStats(
  lessons: Lesson[],
  progressList: LessonProgress[]
): {
  completedCount: number;
  bookmarkedCount: number;
  totalMinutesCompleted: number;
  completionRate: number;
} {
  const completedIds = new Set(progressList.filter((p) => p.completed).map((p) => p.lessonId));
  const bookmarkedCount = progressList.filter((p) => p.bookmarked).length;
  let totalMinutesCompleted = 0;

  for (const lesson of lessons) {
    if (completedIds.has(lesson.id)) {
      totalMinutesCompleted += lesson.durationMinutes;
    }
  }

  const completionRate =
    lessons.length > 0 ? Math.round((completedIds.size / lessons.length) * 100) : 0;

  return {
    completedCount: completedIds.size,
    bookmarkedCount,
    totalMinutesCompleted,
    completionRate,
  };
}

export function computeDailyStudyGoalProgress(
  plans: StudyPlan[],
  targetDate: string,
  goalMinutes: number
): {
  plannedMinutes: number;
  completedMinutes: number;
  percentOfGoal: number;
} {
  const dayPlans = plans.filter((p) => p.scheduledDate === targetDate);
  const plannedMinutes = dayPlans.reduce((sum, p) => sum + p.durationMinutes, 0);
  const completedMinutes = dayPlans
    .filter((p) => p.completed)
    .reduce((sum, p) => sum + p.durationMinutes, 0);

  const safeGoal = Math.max(goalMinutes, 1);
  const percentOfGoal = Math.min(100, Math.round((completedMinutes / safeGoal) * 100));

  return {
    plannedMinutes,
    completedMinutes,
    percentOfGoal,
  };
}

export function isRoleAuthorizedForPath(role: UserRole | null, pathname: string): boolean {
  if (pathname.startsWith('/student')) {
    return role === 'student' || role === 'admin';
  }
  if (pathname.startsWith('/teacher')) {
    return role === 'teacher' || role === 'admin';
  }
  if (pathname.startsWith('/parent')) {
    return role === 'parent' || role === 'admin';
  }
  if (pathname.startsWith('/admin')) {
    return role === 'admin';
  }
  return true;
}

export function getDefaultDashboardPath(role: UserRole): string {
  switch (role) {
    case 'teacher':
      return '/teacher/dashboard';
    case 'parent':
      return '/parent/dashboard';
    case 'admin':
      return '/admin/dashboard';
    case 'student':
    default:
      return '/student/dashboard';
  }
}
