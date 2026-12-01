export function calculateGoalProgress(goal) {
  const tasks = Array.isArray(goal?.tasks) ? goal.tasks : [];
  if (tasks.length === 0) {
    return goal?.status === 'completed' ? 100 : 0;
  }
  const doneCount = tasks.filter((t) => Boolean(t.done)).length;
  return Math.round((doneCount / tasks.length) * 100);
}

export function calculateOverallLearningMetrics(goals = [], weeklyActivity = []) {
  const activeGoals = goals.filter((g) => g.status !== 'completed');
  const completedGoals = goals.filter((g) => g.status === 'completed');

  const allTasks = goals.flatMap((g) => g.tasks || []);
  const completedTasksCount = allTasks.filter((t) => t.done).length;
  const totalTasksCount = allTasks.length;

  const activeProgressList = activeGoals.map((g) => calculateGoalProgress(g));
  const weeklyPercent = activeProgressList.length
    ? Math.round(activeProgressList.reduce((sum, p) => sum + p, 0) / activeProgressList.length)
    : completedGoals.length > 0
      ? 100
      : 0;

  const totalWeeklyHours = Number(
    (weeklyActivity || []).reduce((sum, d) => sum + (Number(d.hours) || 0), 0).toFixed(1)
  );

  return {
    activeGoalsCount: activeGoals.length,
    completedGoalsCount: completedGoals.length,
    completedTasksCount,
    totalTasksCount,
    weeklyPercent,
    totalWeeklyHours,
  };
}

export function evaluateAchievements(state) {
  const metrics = calculateOverallLearningMetrics(state.goals, state.weeklyActivity);
  const acceptedPartners = (state.requests || []).filter((r) => r.status === 'accepted').length;
  const quizzesTaken = (state.quizHistory || []).length;

  return [
    {
      id: 'ach-first-swap',
      title: 'Peer Connector',
      description: 'Connect with at least 1 AKHU study partner via SkillSwap.',
      unlocked: acceptedPartners >= 1,
      progressText: `${acceptedPartners}/1 connections`,
    },
    {
      id: 'ach-task-sprint',
      title: 'Momentum Builder',
      description: 'Complete 10 or more learning tasks across your personal goals.',
      unlocked: metrics.completedTasksCount >= 10,
      progressText: `${metrics.completedTasksCount}/10 tasks`,
    },
    {
      id: 'ach-goal-finisher',
      title: 'Goal Finisher',
      description: 'Finish at least 1 complete learning goal milestone.',
      unlocked: metrics.completedGoalsCount >= 1,
      progressText: `${metrics.completedGoalsCount}/1 goals`,
    },
    {
      id: 'ach-quiz-scholar',
      title: 'Quiz Challenger',
      description: 'Complete at least 1 academic knowledge check quiz.',
      unlocked: quizzesTaken >= 1,
      progressText: `${quizzesTaken}/1 quizzes`,
    },
  ];
}

export function syncGoalStatus(goal) {
  const progress = calculateGoalProgress(goal);
  const nextStatus = goal.tasks?.length > 0 && progress === 100 ? 'completed' : 'active';
  return {
    ...goal,
    status: nextStatus,
  };
}
