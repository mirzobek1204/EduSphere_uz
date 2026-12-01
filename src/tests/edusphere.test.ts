import test from 'node:test';
import assert from 'node:assert/strict';

import { DEMO_STUDENTS } from '../../EduSphere/js/data/students.js';
import { calculateMatch, rankMatches, DEFAULT_MATCH_WEIGHTS } from '../../EduSphere/js/services/matchingService.js';
import { calculateGoalProgress, calculateOverallLearningMetrics, syncGoalStatus } from '../../EduSphere/js/services/learningService.js';
import { generateTutorResponse } from '../../EduSphere/js/services/aiTutorService.js';
import { getFilteredQuizzes, evaluateQuizAttempt } from '../../EduSphere/js/services/quizService.js';

test('All default demo students belong to AKHU (Al-Khwarizmi University)', () => {
  assert.ok(DEMO_STUDENTS.length >= 10, 'Should have at least 10 AKHU demo students');
  for (const s of DEMO_STUDENTS) {
    assert.equal(s.university, 'AKHU');
    assert.equal(s.universityFull, 'Al-Khwarizmi University');
  }
});

test('SkillSwap matching algorithm ranks Sarah Wilson highly for Alex with clear explanation', () => {
  const alex = DEMO_STUDENTS.find((s) => s.id === 'alex')!;
  const sarah = DEMO_STUDENTS.find((s) => s.id === 'sarah')!;

  const result = calculateMatch(alex, sarah, DEFAULT_MATCH_WEIGHTS);
  assert.ok(result.percentage >= 85, `Expected high match for Alex & Sarah, got ${result.percentage}%`);
  assert.ok(result.theyTeachMe.some((t) => t.toLowerCase().includes('calculus')));
  assert.ok(result.iTeachThem.some((t) => t.toLowerCase().includes('python')));
  assert.ok(result.explanation.includes('Sarah'));
  assert.ok(result.explanation.includes('Calculus'));
  assert.ok(result.explanation.includes('Python'));

  const ranked = rankMatches(alex, DEMO_STUDENTS);
  assert.equal(ranked[0].student.id, 'sarah', 'Sarah should be top match for Alex');
});

test('SkillSwap weights normalize cleanly even when custom weights do not sum to 1', () => {
  const alex = DEMO_STUDENTS.find((s) => s.id === 'alex')!;
  const david = DEMO_STUDENTS.find((s) => s.id === 'david')!;

  const res = calculateMatch(alex, david, {
    complementarySkills: 50,
    subjectCompatibility: 0,
    proficiencyCompatibility: 0,
    languageCompatibility: 0,
    availabilityOverlap: 0,
    learningPreference: 0,
  });
  assert.ok(res.percentage >= 0 && res.percentage <= 99);
});

test('Personal Learning calculates goal progress strictly from completed tasks', () => {
  const goal = {
    id: 'g1',
    title: 'Master Python Fundamentals',
    status: 'active',
    tasks: [
      { id: '1', title: 'Variables', done: true },
      { id: '2', title: 'Conditions', done: true },
      { id: '3', title: 'Loops', done: false },
      { id: '4', title: 'Functions', done: false },
    ],
  };
  assert.equal(calculateGoalProgress(goal), 50);

  const completedGoal = syncGoalStatus({
    ...goal,
    tasks: goal.tasks.map((t) => ({ ...t, done: true })),
  });
  assert.equal(calculateGoalProgress(completedGoal), 100);
  assert.equal(completedGoal.status, 'completed');

  const metrics = calculateOverallLearningMetrics([completedGoal], [
    { day: 'Mon', hours: 1.5 },
    { day: 'Tue', hours: 2.0 },
  ]);
  assert.equal(metrics.completedTasksCount, 4);
  assert.equal(metrics.completedGoalsCount, 1);
  assert.equal(metrics.totalWeeklyHours, 3.5);
});

test('AI Tutor returns distinct contextual responses based on user prompt', () => {
  const pyResp = generateTutorResponse({ prompt: 'Explain Python loops', subject: 'Programming', difficulty: 'Beginner' });
  const calcResp = generateTutorResponse({ prompt: 'How do derivatives work?', subject: 'Mathematics', difficulty: 'Intermediate' });
  const quizResp = generateTutorResponse({ prompt: 'Quiz me on Calculus', subject: 'Mathematics', difficulty: 'Intermediate' });
  const fallbackResp = generateTutorResponse({ prompt: 'What is the weather in Mars?', subject: 'General Academic', difficulty: 'Beginner' });

  assert.notEqual(pyResp.text, calcResp.text);
  assert.ok(pyResp.code && pyResp.code.includes('for'));
  assert.ok(calcResp.text.toLowerCase().includes('derivative'));
  assert.ok(quizResp.quiz && Array.isArray(quizResp.quiz.options));
  assert.ok(fallbackResp.text.includes('simulated AI Tutor'));
});

test('Quiz evaluation scores answers accurately and returns explanations', () => {
  const mathQuestions = getFilteredQuizzes('Mathematics', 'All');
  assert.ok(mathQuestions.length >= 3);

  const answers: Record<string, number> = {};
  mathQuestions.forEach((q, idx) => {
    answers[q.id] = idx === 0 ? q.answerIndex : (q.answerIndex + 1) % q.options.length;
  });

  const evalResult = evaluateQuizAttempt(mathQuestions, answers);
  assert.equal(evalResult.correctCount, 1);
  assert.equal(evalResult.total, mathQuestions.length);
  assert.equal(evalResult.results[0].isCorrect, true);
  assert.equal(evalResult.results[1].isCorrect, false);
  assert.ok(evalResult.results[1].explanation.length > 10);
});
