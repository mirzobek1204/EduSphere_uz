import { QUIZ_BANK } from '../data/quizzes.js';

export function getFilteredQuizzes(subject = 'All', difficulty = 'All') {
  return QUIZ_BANK.filter((q) => {
    const matchSubject = subject === 'All' || q.subject === subject;
    const matchDiff = difficulty === 'All' || q.difficulty === difficulty;
    return matchSubject && matchDiff;
  });
}

export function evaluateQuizAttempt(questions, selectedAnswers) {
  let correctCount = 0;
  const results = questions.map((q) => {
    const chosenIndex = selectedAnswers[q.id];
    const isCorrect = chosenIndex === q.answerIndex;
    if (isCorrect) correctCount += 1;
    return {
      id: q.id,
      question: q.question,
      options: q.options,
      chosenIndex: chosenIndex ?? -1,
      correctIndex: q.answerIndex,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const total = questions.length;
  const scorePercent = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  return {
    correctCount,
    total,
    scorePercent,
    results,
  };
}
