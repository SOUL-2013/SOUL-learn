import test from 'node:test';
import assert from 'node:assert/strict';
import {
  scoreExamSubmission,
  sanitizeExamForStudentAttempt,
  formatCountdownSeconds,
  classifyScoreBand,
} from './examScoring';
import type { Examination } from '../types/soul';

const sampleExam: Examination = {
  id: 'exam-1',
  title: 'Light & Optics Unit Test',
  description: 'Chapter assessment',
  board: 'WBBSE',
  classLevel: 10,
  subject: 'Physical Science',
  examType: 'chapter',
  durationMinutes: 20,
  totalMarks: 10,
  createdBy: 'teacher-1',
  isPublished: true,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  questions: [
    {
      id: 'q1',
      type: 'mcq',
      prompt: 'Which lens is used to correct myopia?',
      options: ['Convex lens', 'Concave lens', 'Bifocal lens', 'Cylindrical lens'],
      correctAnswer: 'Concave lens',
      marks: 2,
      explanation: 'A concave lens diverges light rays before they reach the eye lens.',
    },
    {
      id: 'q2',
      type: 'true_false',
      prompt: 'Violet light bends more than red light in a glass prism.',
      options: ['True', 'False'],
      correctAnswer: 'True',
      marks: 2,
      explanation: 'Shorter wavelength experiences higher refractive index.',
    },
    {
      id: 'q3',
      type: 'fill_blank',
      prompt: 'The SI unit of power of a lens is ____.',
      correctAnswer: 'Dioptre',
      marks: 2,
      explanation: 'Power P = 1/f(m), measured in dioptres (D).',
    },
    {
      id: 'q4',
      type: 'short_answer',
      prompt: 'State Snell’s Law of refraction.',
      marks: 4,
      explanation: 'sin(i)/sin(r) = constant for a given pair of media.',
    },
  ],
};

test('scoreExamSubmission accurately grades objective questions and defers descriptive ones', () => {
  const result = scoreExamSubmission(sampleExam.questions, {
    q1: 'Concave lens',
    q2: 'true',
    q3: '  dioptre ',
    q4: 'Ratio of sine of angle of incidence to sine of angle of refraction is constant.',
  });

  assert.equal(result.objectiveScore, 6);
  assert.equal(result.objectiveMaxMarks, 6);
  assert.equal(result.totalMaxMarks, 10);
  assert.equal(result.hasDescriptiveQuestions, true);
  assert.equal(result.percentage, 100);
  assert.equal(result.gradeLabel, 'Distinction');
});

test('sanitizeExamForStudentAttempt removes correctAnswer and explanation before submission', () => {
  const sanitized = sanitizeExamForStudentAttempt(sampleExam);
  for (const q of sanitized.questions) {
    assert.equal(q.correctAnswer, undefined);
    assert.equal(q.explanation, '');
  }
});

test('formatCountdownSeconds formats MM:SS cleanly and clamps below zero', () => {
  assert.equal(formatCountdownSeconds(125), '02:05');
  assert.equal(formatCountdownSeconds(-10), '00:00');
});

test('classifyScoreBand maps percentages to academic bands', () => {
  assert.equal(classifyScoreBand(92), 'Distinction');
  assert.equal(classifyScoreBand(78), 'First Division');
  assert.equal(classifyScoreBand(64), 'Proficient');
  assert.equal(classifyScoreBand(45), 'Developing');
  assert.equal(classifyScoreBand(20), 'Needs Practice');
});
