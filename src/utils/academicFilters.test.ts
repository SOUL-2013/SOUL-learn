import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterCourses,
  groupLessonsByChapter,
  getAdjacentLessons,
  computeCompletionStats,
  computeDailyStudyGoalProgress,
  isRoleAuthorizedForPath,
} from './academicFilters';
import type { Course, Lesson, LessonProgress, StudyPlan } from '../types/soul';

const courses: Course[] = [
  {
    id: 'c1',
    title: 'Class 10 Physical Science',
    description: 'Optics, electricity, and chemical reactions for WBBSE Madhyamik.',
    board: 'WBBSE',
    classLevel: 10,
    subject: 'Physical Science',
    teacherUid: 't1',
    teacherName: 'Prof. Sen',
    isPublished: true,
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
  },
  {
    id: 'c2',
    title: 'Class 8 Mathematics',
    description: 'Algebraic identities and geometry.',
    board: 'CBSE',
    classLevel: 8,
    subject: 'Mathematics',
    teacherUid: 't1',
    teacherName: 'Prof. Sen',
    isPublished: true,
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
  },
];

const lessons: Lesson[] = [
  {
    id: 'l1',
    courseId: 'c1',
    board: 'WBBSE',
    classLevel: 10,
    subject: 'Physical Science',
    chapterTitle: 'Chapter 5: Light',
    topicTitle: 'Refraction',
    title: 'Refraction Through a Prism',
    orderIndex: 1,
    durationMinutes: 15,
    objectives: ['Understand dispersion'],
    summary: 'Light splits into seven colours.',
    contentEn: 'Sample lesson 1',
    importantPoints: ['Violet bends most'],
    practiceQuestions: [],
    createdBy: 't1',
    isPublished: true,
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
  },
  {
    id: 'l2',
    courseId: 'c1',
    board: 'WBBSE',
    classLevel: 10,
    subject: 'Physical Science',
    chapterTitle: 'Chapter 5: Light',
    topicTitle: 'Lenses',
    title: 'Convex and Concave Lenses',
    orderIndex: 2,
    durationMinutes: 20,
    objectives: ['Focal length'],
    summary: 'Image formation in lenses.',
    contentEn: 'Sample lesson 2',
    importantPoints: ['1/v - 1/u = 1/f'],
    practiceQuestions: [],
    createdBy: 't1',
    isPublished: true,
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
  },
];

test('filterCourses filters accurately by board, class, and search query', () => {
  assert.equal(filterCourses(courses, { board: 'WBBSE', classLevel: 10 }).length, 1);
  assert.equal(filterCourses(courses, { query: 'algebraic' })[0].id, 'c2');
  assert.equal(filterCourses(courses, { board: 'ICSE' }).length, 0);
});

test('groupLessonsByChapter and getAdjacentLessons order lessons cleanly', () => {
  const groups = groupLessonsByChapter(lessons);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].lessons.length, 2);

  const nav1 = getAdjacentLessons(lessons, 'l1');
  assert.equal(nav1.previous, null);
  assert.equal(nav1.next?.id, 'l2');

  const nav2 = getAdjacentLessons(lessons, 'l2');
  assert.equal(nav2.previous?.id, 'l1');
  assert.equal(nav2.next, null);
});

test('computeCompletionStats and computeDailyStudyGoalProgress calculate metrics dynamically', () => {
  const progress: LessonProgress[] = [
    { id: 'p1', userId: 'u1', lessonId: 'l1', courseId: 'c1', completed: true, bookmarked: true, updatedAt: '2026-01-01' },
  ];
  const stats = computeCompletionStats(lessons, progress);
  assert.equal(stats.completedCount, 1);
  assert.equal(stats.bookmarkedCount, 1);
  assert.equal(stats.totalMinutesCompleted, 15);
  assert.equal(stats.completionRate, 50);

  const plans: StudyPlan[] = [
    { id: 'sp1', userId: 'u1', title: 'Optics', subject: 'Physical Science', scheduledDate: '2026-11-30', durationMinutes: 30, completed: true, createdAt: '2026-11-30', updatedAt: '2026-11-30' },
    { id: 'sp2', userId: 'u1', title: 'Algebra', subject: 'Mathematics', scheduledDate: '2026-11-30', durationMinutes: 30, completed: false, createdAt: '2026-11-30', updatedAt: '2026-11-30' },
  ];
  const goal = computeDailyStudyGoalProgress(plans, '2026-11-30', 60);
  assert.equal(goal.plannedMinutes, 60);
  assert.equal(goal.completedMinutes, 30);
  assert.equal(goal.percentOfGoal, 50);
});

test('isRoleAuthorizedForPath prevents unauthorized role access', () => {
  assert.equal(isRoleAuthorizedForPath('student', '/student/dashboard'), true);
  assert.equal(isRoleAuthorizedForPath('student', '/teacher/dashboard'), false);
  assert.equal(isRoleAuthorizedForPath('student', '/admin/dashboard'), false);
  assert.equal(isRoleAuthorizedForPath('parent', '/parent/progress'), true);
  assert.equal(isRoleAuthorizedForPath('parent', '/student/exams'), false);
  assert.equal(isRoleAuthorizedForPath('admin', '/admin/users'), true);
  assert.equal(isRoleAuthorizedForPath(null, '/student/dashboard'), false);
});
