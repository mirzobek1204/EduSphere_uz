import { icon } from '../utils/icons.js';
import { escapeHtml, formatCurrentDateChip, formatTimeGreeting } from '../utils/dom.js';
import { calculateOverallLearningMetrics, calculateGoalProgress } from '../services/learningService.js';
import { rankMatches } from '../services/matchingService.js';
import { getRequestStatusForStudent } from '../services/requestService.js';
import { actions } from '../state.js';
import { openModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { openStudentProfileModal, openSendRequestModal } from './skillswap.js';

function renderWaveSvg(strokeColor, fillColor) {
  return `
    <svg class="stat-card-wave" viewBox="0 0 120 48" fill="none" aria-hidden="true">
      <path d="M0 40 C22 40, 28 24, 48 26 C68 28, 76 12, 96 14 C108 15, 114 8, 120 10 L120 48 L0 48 Z" fill="${fillColor}" opacity="0.55"/>
      <path d="M0 40 C22 40, 28 24, 48 26 C68 28, 76 12, 96 14 C108 15, 114 8, 120 10" stroke="${strokeColor}" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
    </svg>
  `;
}

export function renderDashboardPage(state) {
  const user = state.currentUser;
  const firstName = user.name.split(' ')[0];
  const metrics = calculateOverallLearningMetrics(state.goals, state.weeklyActivity);
  const studyPartnersCount = state.requests.filter((r) => r.status === 'accepted').length + 6;
  const topMatches = rankMatches(user, state.students, state.matchWeights).slice(0, 3);
  const upcomingSessions = state.sessions.filter((s) => s.status === 'upcoming').slice(0, 3);
  const activeGoals = state.goals.filter((g) => g.status !== 'completed').slice(0, 3);

  const maxHours = Math.max(1.5, ...state.weeklyActivity.map((d) => d.hours));
  const donutRadius = 50;
  const donutCirc = 2 * Math.PI * donutRadius;
  const donutOffset = donutCirc - (metrics.weeklyPercent / 100) * donutCirc;

  return `
    <section aria-label="Student Dashboard">
      <!-- Greeting Header -->
      <div class="dashboard-greeting-row">
        <div>
          <h1 class="greeting-title">${formatTimeGreeting()}, ${escapeHtml(firstName)}! <span aria-hidden="true">👋</span></h1>
          <p class="greeting-subtitle">Ready to make progress today? · ${escapeHtml(user.university)} (${escapeHtml(user.major)})</p>
        </div>
        <div class="date-chip">
          ${icon('calendar', 16)}
          <span>${formatCurrentDateChip()}</span>
        </div>
      </div>

      <!-- 4 Semantic Statistics Cards -->
      <div class="stats-grid">
        <article class="stat-card stat-card--blue">
          <div class="stat-card-icon">${icon('book-open', 26)}</div>
          <div class="stat-card-body">
            <div class="stat-card-value">${metrics.completedTasksCount}</div>
            <div class="stat-card-label">Tasks Completed</div>
            <div class="stat-card-delta">↑ +20% this week</div>
          </div>
          ${renderWaveSvg('#0284C7', '#BAE6FD')}
        </article>

        <article class="stat-card stat-card--purple">
          <div class="stat-card-icon">${icon('users', 26)}</div>
          <div class="stat-card-body">
            <div class="stat-card-value">${studyPartnersCount}</div>
            <div class="stat-card-label">Study Partners</div>
            <div class="stat-card-delta">↑ +12% AKHU peers</div>
          </div>
          ${renderWaveSvg('#9333EA', '#E9D5FF')}
        </article>

        <article class="stat-card stat-card--green">
          <div class="stat-card-icon">${icon('target', 26)}</div>
          <div class="stat-card-body">
            <div class="stat-card-value">${metrics.activeGoalsCount}</div>
            <div class="stat-card-label">Active Goals</div>
            <div class="stat-card-delta">↑ +25% on track</div>
          </div>
          ${renderWaveSvg('#16A34A', '#BBF7D0')}
        </article>

        <article class="stat-card stat-card--orange">
          <div class="stat-card-icon">${icon('clock', 26)}</div>
          <div class="stat-card-body">
            <div class="stat-card-value">${metrics.totalWeeklyHours}h</div>
            <div class="stat-card-label">Study Time</div>
            <div class="stat-card-delta">↑ +18% vs last week</div>
          </div>
          ${renderWaveSvg('#EA5800', '#FED7AA')}
        </article>
      </div>

      <!-- Middle Row: Weekly Learning Progress + Continue with AI Tutor -->
      <div class="dash-mid-grid">
        <article class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Weekly Learning Progress</h2>
              <p class="card-subtitle">This week's activity</p>
            </div>
            <button type="button" class="link-action" data-nav-route="learning">
              View Details ${icon('arrow-right', 15)}
            </button>
          </div>

          <div class="weekly-chart-body">
            <div class="donut-wrap" aria-label="Weekly goal completion ${metrics.weeklyPercent}%">
              <svg width="132" height="132" viewBox="0 0 132 132">
                <circle cx="66" cy="66" r="${donutRadius}" fill="none" stroke="#E2E8F0" stroke-width="13" />
                <circle
                  cx="66"
                  cy="66"
                  r="${donutRadius}"
                  fill="none"
                  stroke="url(#eduDonutGrad)"
                  stroke-width="13"
                  stroke-linecap="round"
                  stroke-dasharray="${donutCirc}"
                  stroke-dashoffset="${donutOffset}"
                  transform="rotate(-90 66 66)"
                />
                <defs>
                  <linearGradient id="eduDonutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#2DD4BF"/>
                    <stop offset="100%" stop-color="#0F766E"/>
                  </linearGradient>
                </defs>
              </svg>
              <span class="donut-center-label">${metrics.weeklyPercent}%</span>
            </div>

            <div class="bars-wrap">
              <div class="bars-grid">
                ${state.weeklyActivity
                  .map((d) => {
                    const heightPct = Math.max(18, Math.round((d.hours / maxHours) * 100));
                    return `
                      <div class="bar-col">
                        <div
                          class="bar-pill"
                          style="height:${heightPct}%;"
                          title="${escapeHtml(d.day)}: ${d.hours}h studied"
                          aria-label="${escapeHtml(d.day)} ${d.hours} hours"
                        ></div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
              <div class="bars-labels">
                ${state.weeklyActivity.map((d) => `<span>${escapeHtml(d.day)}</span>`).join('')}
              </div>
            </div>
          </div>
        </article>

        <article class="ai-shortcut-card">
          <div class="ai-shortcut-content">
            <div class="ai-shortcut-header">
              <div class="ai-shortcut-badge">${icon('sparkles', 18)}</div>
              <h2 class="ai-shortcut-title">Continue with AI Tutor</h2>
            </div>
            <p class="ai-shortcut-desc">
              Get personalized help with your next learning challenge.
            </p>
            <button type="button" class="btn btn-primary" data-nav-route="tutor">
              Open AI Tutor ${icon('arrow-right', 16)}
            </button>
          </div>
          <img
            src="assets/images/ai-tutor-mascot.jpg"
            alt="EduSphere AI Tutor assistant holding a book"
            class="ai-shortcut-mascot"
          />
        </article>
      </div>

      <!-- Bottom Row: Recommended Study Partners + Upcoming Sessions -->
      <div class="dash-bottom-grid">
        <article class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Recommended Study Partners</h2>
              <p class="card-subtitle">Find your perfect learning partner at AKHU</p>
            </div>
            <button type="button" class="link-action" data-nav-route="skillswap">
              View All ${icon('arrow-right', 15)}
            </button>
          </div>

          <div class="partners-mini-grid">
            ${topMatches
              .map(({ student, match }) => {
                const req = getRequestStatusForStudent(state.requests, user.id, student.id);
                const btnText = req?.status === 'accepted' ? 'Connected' : req?.status === 'pending' ? 'Requested' : 'Connect';
                const btnDisabled = req ? 'disabled' : '';
                return `
                  <div class="partner-mini-card">
                    <div class="partner-mini-top">
                      <img src="${escapeHtml(student.avatar)}" alt="${escapeHtml(student.name)}" class="avatar avatar-md" />
                      <div style="min-width:0;">
                        <div class="partner-mini-name">${escapeHtml(student.name)}</div>
                        <div class="partner-mini-major">${escapeHtml(student.major)}</div>
                        <div class="partner-mini-match">${match.percentage}% match</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      class="btn ${req ? 'btn-secondary' : 'btn-primary'} btn-sm btn-full"
                      data-dash-connect="${escapeHtml(student.id)}"
                      ${btnDisabled}
                    >
                      ${btnText}
                    </button>
                  </div>
                `;
              })
              .join('')}
          </div>
        </article>

        <article class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Upcoming Sessions</h2>
            </div>
            <button type="button" class="link-action" data-go-sessions>
              View All ${icon('arrow-right', 15)}
            </button>
          </div>

          <div class="sessions-list">
            ${
              upcomingSessions.length === 0
                ? `<p class="text-sm text-muted">No upcoming sessions scheduled yet.</p>`
                : upcomingSessions
                    .map((s) => {
                      const iconName = s.accent === 'purple' ? 'calendar' : s.accent === 'blue' ? 'users' : 'book-open';
                      return `
                        <div class="session-row">
                          <div class="session-row-left">
                            <div class="session-icon-box session-icon-box--${escapeHtml(s.accent)}">
                              ${icon(iconName, 18)}
                            </div>
                            <div style="min-width:0;">
                              <div class="session-title">${escapeHtml(s.title)}</div>
                              <div class="session-time">${escapeHtml(s.dateLabel)}</div>
                            </div>
                          </div>
                          <button type="button" class="btn btn-secondary btn-sm" data-join-session="${escapeHtml(s.id)}">
                            Join
                          </button>
                        </div>
                      `;
                    })
                    .join('')
            }
          </div>
        </article>
      </div>

      <!-- Below-the-fold: Learning Progress & Recent Activity -->
      <div class="dash-extra-grid">
        <article class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Active Learning Progress</h2>
              <p class="card-subtitle">Calculated automatically from completed tasks</p>
            </div>
            <button type="button" class="link-action" data-nav-route="learning">Manage Goals ${icon('arrow-right', 14)}</button>
          </div>
          ${activeGoals
            .map((g) => {
              const pct = calculateGoalProgress(g);
              const done = g.tasks.filter((t) => t.done).length;
              return `
                <div class="goal-summary-row">
                  <div style="display:flex;justify-content:space-between;gap:12px;">
                    <strong style="font-size:0.9rem;">${escapeHtml(g.title)}</strong>
                    <span class="font-mono text-xs" style="font-weight:600;color:var(--learning-primary);">${pct}% (${done}/${g.tasks.length})</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${pct}%;"></div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </article>

        <article class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Recent Activity</h2>
              <p class="card-subtitle">Your latest AKHU ecosystem updates</p>
            </div>
          </div>
          ${state.activityFeed
            .slice(0, 4)
            .map(
              (act) => `
              <div class="activity-item">
                <span class="status-label status-label--${escapeHtml(act.accent)}" style="margin-top:2px;">${icon('check-circle', 15)}</span>
                <div style="flex:1;min-width:0;">
                  <div style="font-size:0.88rem;color:var(--text-main);">${escapeHtml(act.text)}</div>
                  <div class="text-xs text-muted">${escapeHtml(act.time)}</div>
                </div>
              </div>
            `
            )
            .join('')}
        </article>
      </div>
    </section>
  `;
}

export function bindDashboardEvents(root, state) {
  root.querySelectorAll('[data-dash-connect]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const student = state.students.find((s) => s.id === btn.dataset.dashConnect);
      if (!student) return;
      openSendRequestModal(student, state);
    });
  });

  root.querySelectorAll('[data-go-sessions]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.setSkillSwapTab('sessions');
      actions.setRoute('skillswap');
    });
  });

  root.querySelectorAll('[data-join-session]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sess = state.sessions.find((s) => s.id === btn.dataset.joinSession);
      if (!sess) return;
      openModal({
        title: escapeHtml(sess.title),
        subtitle: `${escapeHtml(sess.partnerName)} · ${escapeHtml(sess.dateLabel)}`,
        bodyHtml: `
          <div class="meta-line">
            <span>Location: <strong>${escapeHtml(sess.mode)}</strong></span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span>Subject: <strong>${escapeHtml(sess.subject)}</strong></span>
          </div>
          <div class="match-why-box" style="background:var(--bg-soft-teal);border-color:#B7E4DA;">
            <strong>Session Agenda &amp; Notes:</strong><br/>
            ${escapeHtml(sess.notes || 'Peer knowledge exchange session.')}
          </div>
        `,
        footerHtml: `
          <button type="button" class="btn btn-secondary" data-modal-close>Close</button>
          <button type="button" class="btn btn-primary" id="btn-complete-sess">Mark Completed (+0.5h)</button>
        `,
        onMount(modalEl, close) {
          modalEl.querySelector('#btn-complete-sess')?.addEventListener('click', () => {
            actions.completeSession(sess.id);
            close();
            showToast(`Session "${sess.title}" marked completed!`, 'success');
          });
        },
      });
    });
  });
}
