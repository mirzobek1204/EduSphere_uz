import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/dom.js';
import { actions } from '../state.js';
import {
  calculateGoalProgress,
  calculateOverallLearningMetrics,
  evaluateAchievements,
} from '../services/learningService.js';
import { ALL_SUBJECTS } from '../data/subjects.js';
import { openModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';

function openGoalModal(existingGoal = null) {
  const isEdit = Boolean(existingGoal);
  openModal({
    title: isEdit ? 'Edit Learning Goal' : 'Create Learning Goal',
    subtitle: 'Set a clear target, deadline, and tasks to track automatically.',
    bodyHtml: `
      <form id="goal-modal-form" class="auth-form">
        <div class="form-group">
          <label for="goal-title-input" class="form-label">Goal Title</label>
          <input type="text" id="goal-title-input" class="form-input" placeholder="e.g. Master Python Fundamentals" value="${isEdit ? escapeHtml(existingGoal.title) : ''}" required />
        </div>
        <div class="landing-grid-2">
          <div class="form-group">
            <label for="goal-subject-input" class="form-label">Subject</label>
            <select id="goal-subject-input" class="form-select">
              ${ALL_SUBJECTS.map((s) => `<option value="${escapeHtml(s)}" ${existingGoal?.subject === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="goal-deadline-input" class="form-label">Target Deadline</label>
            <input type="date" id="goal-deadline-input" class="form-input" value="${existingGoal?.deadline || '2025-06-15'}" required />
          </div>
        </div>
        ${
          !isEdit
            ? `
          <div class="form-group">
            <label for="goal-tasks-input" class="form-label">Initial Tasks (one per line)</label>
            <textarea id="goal-tasks-input" class="form-textarea" placeholder="Learn variables\nUnderstand conditions\nPractice loops"></textarea>
          </div>
        `
            : ''
        }
      </form>
    `,
    footerHtml: `
      <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
      <button type="submit" form="goal-modal-form" class="btn btn-primary">${isEdit ? 'Save Changes' : 'Create Goal'}</button>
    `,
    onMount(modalEl, close) {
      modalEl.querySelector('#goal-modal-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = modalEl.querySelector('#goal-title-input').value.trim();
        const subject = modalEl.querySelector('#goal-subject-input').value;
        const deadline = modalEl.querySelector('#goal-deadline-input').value;
        if (title.length < 2) return;

        if (isEdit) {
          actions.editGoal(existingGoal.id, { title, subject, deadline });
          showToast('Learning goal updated!', 'success');
        } else {
          const rawTasks = modalEl.querySelector('#goal-tasks-input')?.value || '';
          const initialTasks = rawTasks.split('\n').map((t) => t.trim()).filter(Boolean);
          actions.addGoal({ title, subject, deadline, initialTasks });
          showToast('New learning goal created!', 'success');
        }
        close();
      });
    },
  });
}

export function renderLearningPage(state) {
  const metrics = calculateOverallLearningMetrics(state.goals, state.weeklyActivity);
  const activeGoals = state.goals.filter((g) => g.status !== 'completed');
  const completedGoals = state.goals.filter((g) => g.status === 'completed');
  const achievements = evaluateAchievements(state);

  return `
    <section aria-label="My Personal Learning">
      <div class="page-header">
        <div>
          <h1 style="display:flex;align-items:center;gap:10px;">
            <span style="color:var(--learning-primary);display:inline-flex;">${icon('graduation-cap', 26)}</span>
            My Learning
          </h1>
          <p class="page-header-subtitle">
            Manage study goals, check off tasks, and monitor weekly academic momentum.
          </p>
        </div>

        <button type="button" class="btn btn-primary" id="btn-create-goal">
          ${icon('plus', 16)} New Learning Goal
        </button>
      </div>

      <!-- Summary Metrics -->
      <div class="stats-grid" style="margin-bottom:22px;">
        <div class="stat-card stat-card--green">
          <div class="stat-card-icon">${icon('target', 24)}</div>
          <div class="stat-card-body">
            <div class="stat-card-value">${metrics.activeGoalsCount}</div>
            <div class="stat-card-label">Active Goals</div>
          </div>
        </div>
        <div class="stat-card stat-card--blue">
          <div class="stat-card-icon">${icon('check-square', 24)}</div>
          <div class="stat-card-body">
            <div class="stat-card-value">${metrics.completedTasksCount}/${metrics.totalTasksCount}</div>
            <div class="stat-card-label">Tasks Completed</div>
          </div>
        </div>
        <div class="stat-card stat-card--purple">
          <div class="stat-card-icon">${icon('award', 24)}</div>
          <div class="stat-card-body">
            <div class="stat-card-value">${metrics.completedGoalsCount}</div>
            <div class="stat-card-label">Completed Goals</div>
          </div>
        </div>
        <div class="stat-card stat-card--orange">
          <div class="stat-card-icon">${icon('clock', 24)}</div>
          <div class="stat-card-body">
            <div class="stat-card-value">${metrics.totalWeeklyHours}h</div>
            <div class="stat-card-label">Weekly Study Time</div>
          </div>
        </div>
      </div>

      <!-- Active Goals -->
      <h2 style="margin-bottom:14px;">Active Learning Goals</h2>
      ${
        activeGoals.length === 0
          ? `
        <div class="empty-state" style="margin-bottom:24px;">
          <div class="empty-state-icon">${icon('target', 22)}</div>
          <h3>No active goals</h3>
          <p class="text-sm text-muted">Create a new study goal and break it down into concrete tasks.</p>
          <button type="button" class="btn btn-primary btn-sm" id="btn-empty-create-goal">Create First Goal</button>
        </div>
      `
          : `
        <div class="goals-grid" style="margin-bottom:28px;">
          ${activeGoals
            .map((goal) => {
              const pct = calculateGoalProgress(goal);
              const done = goal.tasks.filter((t) => t.done).length;
              return `
                <article class="goal-card" data-goal-id="${escapeHtml(goal.id)}">
                  <div class="goal-card-top">
                    <div>
                      <h3 style="font-size:1.04rem;">${escapeHtml(goal.title)}</h3>
                      <div class="meta-line" style="margin-top:4px;">
                        <span>${escapeHtml(goal.subject)}</span>
                        <span class="meta-sep" aria-hidden="true">·</span>
                        <span>Due ${escapeHtml(goal.deadline)}</span>
                      </div>
                    </div>
                    <div style="display:flex;gap:4px;">
                      <button type="button" class="btn btn-ghost btn-icon" data-edit-goal="${escapeHtml(goal.id)}" aria-label="Edit goal ${escapeHtml(goal.title)}">${icon('edit', 15)}</button>
                      <button type="button" class="btn btn-ghost btn-icon" data-delete-goal="${escapeHtml(goal.id)}" aria-label="Delete goal ${escapeHtml(goal.title)}">${icon('trash', 15)}</button>
                    </div>
                  </div>

                  <div>
                    <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:6px;">
                      <span class="text-muted">${done} of ${goal.tasks.length} tasks done</span>
                      <strong class="font-mono" style="color:var(--learning-primary);">${pct}%</strong>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill" style="width:${pct}%;"></div>
                    </div>
                  </div>

                  <div class="goal-tasks-list">
                    ${goal.tasks
                      .map(
                        (task) => `
                        <div class="task-row">
                          <label class="task-checkbox-label">
                            <input
                              type="checkbox"
                              data-toggle-task="${escapeHtml(task.id)}"
                              data-goal-ref="${escapeHtml(goal.id)}"
                              ${task.done ? 'checked' : ''}
                            />
                            <span class="${task.done ? 'task-done-text' : ''}">${escapeHtml(task.title)}</span>
                          </label>
                          <button
                            type="button"
                            class="btn btn-ghost btn-sm"
                            style="min-height:28px;padding:4px 8px;"
                            data-delete-task="${escapeHtml(task.id)}"
                            data-goal-ref="${escapeHtml(goal.id)}"
                            aria-label="Remove task ${escapeHtml(task.title)}"
                          >
                            ${icon('x', 14)}
                          </button>
                        </div>
                      `
                      )
                      .join('')}
                  </div>

                  <form class="add-task-inline" data-add-task-form="${escapeHtml(goal.id)}">
                    <input type="text" class="form-input" style="min-height:36px;" placeholder="Add a new task..." aria-label="New task for ${escapeHtml(goal.title)}" required />
                    <button type="submit" class="btn btn-secondary btn-sm">Add</button>
                  </form>
                </article>
              `;
            })
            .join('')}
        </div>
      `
      }

      <!-- Completed Goals -->
      <h2 style="margin-bottom:14px;">Completed Goals (${completedGoals.length})</h2>
      <div class="goals-grid" style="margin-bottom:28px;">
        ${
          completedGoals.length === 0
            ? `<p class="text-sm text-muted">Complete all tasks in a goal to see it celebrated here.</p>`
            : completedGoals
                .map(
                  (g) => `
                <article class="goal-card" style="background:#F7FCF9;border-color:#BBF7D0;">
                  <div class="goal-card-top">
                    <div>
                      <h3>${escapeHtml(g.title)}</h3>
                      <div class="meta-line">
                        <span>${escapeHtml(g.subject)}</span>
                        <span class="meta-sep" aria-hidden="true">·</span>
                        <span class="status-label status-label--green">${icon('check-circle', 14)} 100% Completed</span>
                      </div>
                    </div>
                    <button type="button" class="btn btn-ghost btn-icon" data-delete-goal="${escapeHtml(g.id)}" aria-label="Delete completed goal">${icon('trash', 15)}</button>
                  </div>
                  <div class="progress-track"><div class="progress-fill" style="width:100%;"></div></div>
                </article>
              `
                )
                .join('')
        }
      </div>

      <!-- Achievements -->
      <h2 style="margin-bottom:14px;">Learning Achievements</h2>
      <div class="achievements-grid">
        ${achievements
          .map(
            (ach) => `
            <article class="achievement-card ${ach.unlocked ? '' : 'locked'}">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <span class="pillar-icon ${ach.unlocked ? 'pillar-icon--green' : ''}" style="width:36px;height:36px;background:${ach.unlocked ? 'var(--learning-bg)' : 'var(--bg-subtle)'};color:${ach.unlocked ? 'var(--learning-primary)' : 'var(--text-muted)'};">
                  ${icon('award', 18)}
                </span>
                <span class="font-mono text-xs" style="font-weight:600;color:${ach.unlocked ? 'var(--learning-primary)' : 'var(--text-secondary)'};">
                  ${ach.unlocked ? 'UNLOCKED' : escapeHtml(ach.progressText)}
                </span>
              </div>
              <strong style="font-size:0.95rem;">${escapeHtml(ach.title)}</strong>
              <p class="text-xs text-muted">${escapeHtml(ach.description)}</p>
            </article>
          `
          )
          .join('')}
      </div>
    </section>
  `;
}

export function bindLearningEvents(root, state) {
  root.querySelector('#btn-create-goal')?.addEventListener('click', () => openGoalModal(null));
  root.querySelector('#btn-empty-create-goal')?.addEventListener('click', () => openGoalModal(null));

  root.querySelectorAll('[data-edit-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const goal = state.goals.find((g) => g.id === btn.dataset.editGoal);
      if (goal) openGoalModal(goal);
    });
  });

  root.querySelectorAll('[data-delete-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.deleteGoal(btn.dataset.deleteGoal);
      showToast('Goal deleted.', 'info');
    });
  });

  root.querySelectorAll('[data-toggle-task]').forEach((cb) => {
    cb.addEventListener('change', () => {
      actions.toggleTask(cb.dataset.goalRef, cb.dataset.toggleTask);
    });
  });

  root.querySelectorAll('[data-delete-task]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.deleteTask(btn.dataset.goalRef, btn.dataset.deleteTask);
    });
  });

  root.querySelectorAll('[data-add-task-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      const val = input.value.trim();
      if (!val) return;
      actions.addTaskToGoal(form.dataset.addTaskForm, val);
    });
  });
}
