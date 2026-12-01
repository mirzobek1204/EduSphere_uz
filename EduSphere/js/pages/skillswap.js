import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/dom.js';
import { actions, getState } from '../state.js';
import { filterAndSortStudents, getStudentById } from '../services/studentService.js';
import { calculateMatch } from '../services/matchingService.js';
import { getRequestStatusForStudent } from '../services/requestService.js';
import { renderStudentCard } from '../components/studentCard.js';
import { openModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { ALL_SUBJECTS, PROFICIENCY_LEVELS, UNIVERSITIES } from '../data/subjects.js';

export function openStudentProfileModal(student, state) {
  const match = calculateMatch(state.currentUser, student, state.matchWeights);
  const existingReq = getRequestStatusForStudent(state.requests, state.currentUser.id, student.id);

  const breakdownItems = [
    ['Complementary Skills (30%)', match.breakdown.complementarySkills, 'progress-fill--purple'],
    ['Subject Alignment (20%)', match.breakdown.subjectCompatibility, 'progress-fill--teal'],
    ['Proficiency Fit (15%)', match.breakdown.proficiencyCompatibility, 'progress-fill--blue'],
    ['Availability Overlap (15%)', match.breakdown.availabilityOverlap, 'progress-fill--orange'],
    ['Language Match (10%)', match.breakdown.languageCompatibility, 'progress-fill'],
    ['Learning Preference (10%)', match.breakdown.learningPreference, 'progress-fill--teal'],
  ];

  openModal({
    title: escapeHtml(student.name),
    subtitle: `${escapeHtml(student.university)} (${escapeHtml(student.universityFull)}) · ${escapeHtml(student.major)} · ${escapeHtml(student.year)}`,
    wide: true,
    bodyHtml: `
      <div style="display:flex;align-items:flex-start;gap:16px;flex-wrap:wrap;">
        <img src="${escapeHtml(student.avatar)}" alt="${escapeHtml(student.name)}" class="avatar avatar-xl" />
        <div style="flex:1;min-width:220px;">
          <p style="font-size:0.92rem;color:var(--text-main);line-height:1.5;">${escapeHtml(student.bio)}</p>
          <div class="meta-line" style="margin-top:8px;">
            <span>Proficiency: <strong>${escapeHtml(student.proficiency)}</strong></span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span>Languages: <strong>${escapeHtml(student.languages.join(', '))}</strong></span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span>Style: <strong>${escapeHtml(student.learningPreference)}</strong></span>
          </div>
        </div>
        <div style="text-align:center;padding:12px 18px;border-radius:var(--radius-md);background:var(--skillswap-tint);border:1px solid #E9D5FF;">
          <div style="font-family:var(--font-display);font-size:1.7rem;font-weight:800;color:var(--skillswap-primary);">${match.percentage}%</div>
          <div class="text-xs" style="font-weight:600;color:var(--text-secondary);">Compatibility</div>
        </div>
      </div>

      <div class="match-why-box">
        <strong style="color:var(--skillswap-primary);">Why You Are Compatible:</strong><br/>
        ${escapeHtml(match.explanation)}
      </div>

      <div class="landing-grid-2">
        <div>
          <span class="skill-section-label">Can Teach</span>
          <p style="font-weight:600;margin-top:4px;">${escapeHtml(student.canTeach.join(' · '))}</p>
        </div>
        <div>
          <span class="skill-section-label">Wants to Learn</span>
          <p style="font-weight:600;margin-top:4px;">${escapeHtml(student.wantsToLearn.join(' · '))}</p>
        </div>
      </div>

      <div>
        <h3 style="font-size:0.92rem;margin-bottom:10px;">6-Factor Match Score Breakdown</h3>
        <div class="breakdown-list">
          ${breakdownItems
            .map(
              ([label, val, cls]) => `
              <div class="breakdown-row">
                <span class="text-muted">${label}</span>
                <div class="progress-track"><div class="progress-fill ${cls}" style="width:${val}%;"></div></div>
                <span class="breakdown-val">${val}%</span>
              </div>
            `
            )
            .join('')}
        </div>
      </div>

      <div>
        <span class="skill-section-label">Availability Slots</span>
        <p class="text-sm" style="margin-top:4px;">${escapeHtml(student.availability.join(' · '))}</p>
      </div>
    `,
    footerHtml: `
      <button type="button" class="btn btn-secondary" data-modal-close>Close</button>
      ${
        existingReq?.status === 'accepted'
          ? `<button type="button" class="btn btn-primary" id="modal-schedule-btn">${icon('calendar', 15)} Schedule Session</button>`
          : existingReq?.status === 'pending'
            ? `<button type="button" class="btn btn-secondary" disabled>Request Pending</button>`
            : `<button type="button" class="btn btn-purple" id="modal-send-req-btn">${icon('send', 15)} Send Learning Request</button>`
      }
    `,
    onMount(modalEl, close) {
      modalEl.querySelector('#modal-send-req-btn')?.addEventListener('click', () => {
        close();
        openSendRequestModal(student, getState());
      });
      modalEl.querySelector('#modal-schedule-btn')?.addEventListener('click', () => {
        close();
        openScheduleSessionModal(student);
      });
    },
  });
}

export function openSendRequestModal(student, state) {
  const user = state.currentUser;
  const match = calculateMatch(user, student, state.matchWeights);
  const defaultTeach = match.iTeachThem[0] || user.canTeach[0] || 'Python';
  const defaultLearn = match.theyTeachMe[0] || student.canTeach[0] || 'Calculus I & II';

  openModal({
    title: `Send SkillSwap Request to ${escapeHtml(student.name)}`,
    subtitle: `${escapeHtml(student.university)} · ${match.percentage}% Compatibility Match`,
    bodyHtml: `
      <form id="send-req-form" class="auth-form">
        <div class="landing-grid-2">
          <div class="form-group">
            <label for="req-teach" class="form-label">Skill You Will Teach</label>
            <select id="req-teach" class="form-select">
              ${user.canTeach.map((s) => `<option value="${escapeHtml(s)}" ${s === defaultTeach ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="req-learn" class="form-label">Skill You Want to Learn</label>
            <select id="req-learn" class="form-select">
              ${student.canTeach.map((s) => `<option value="${escapeHtml(s)}" ${s === defaultLearn ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label for="req-msg" class="form-label">Introductory Message</label>
          <textarea id="req-msg" class="form-textarea" required>Hi ${escapeHtml(student.name.split(' ')[0])}! I saw our ${match.percentage}% SkillSwap match at AKHU. I can help you with ${escapeHtml(defaultTeach)} if we can review ${escapeHtml(defaultLearn)} together.</textarea>
        </div>
        <div id="req-err" class="form-error hidden"></div>
      </form>
    `,
    footerHtml: `
      <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
      <button type="submit" form="send-req-form" class="btn btn-purple">${icon('send', 15)} Send Request</button>
    `,
    onMount(modalEl, close) {
      modalEl.querySelector('#send-req-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const teachSubject = modalEl.querySelector('#req-teach').value;
        const learnSubject = modalEl.querySelector('#req-learn').value;
        const message = modalEl.querySelector('#req-msg').value.trim();
        if (message.length < 6) {
          const err = modalEl.querySelector('#req-err');
          err.textContent = 'Please add a short message explaining what you would like to swap.';
          err.classList.remove('hidden');
          return;
        }
        actions.sendLearningRequest({ toStudent: student, teachSubject, learnSubject, message });
        close();
        showToast(`Learning request sent to ${student.name}!`, 'success');
      });
    },
  });
}

export function openScheduleSessionModal(student) {
  openModal({
    title: `Schedule Study Session with ${escapeHtml(student.name)}`,
    subtitle: `${escapeHtml(student.university)} · ${escapeHtml(student.major)}`,
    bodyHtml: `
      <form id="sched-form" class="auth-form">
        <div class="form-group">
          <label for="sess-title" class="form-label">Session Title</label>
          <input type="text" id="sess-title" class="form-input" value="${escapeHtml(student.canTeach[0] || 'Peer')} &amp; ${escapeHtml(student.wantsToLearn[0] || 'Study')} Exchange" required />
        </div>
        <div class="landing-grid-2">
          <div class="form-group">
            <label for="sess-subject" class="form-label">Primary Subject</label>
            <select id="sess-subject" class="form-select">
              ${ALL_SUBJECTS.map((s) => `<option value="${escapeHtml(s)}" ${s === student.canTeach[0] ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="sess-date" class="form-label">Day &amp; Time</label>
            <input type="text" id="sess-date" class="form-input" value="${escapeHtml(student.availability[0] || 'Thu · 5:00 PM – 6:30 PM')}" required />
          </div>
        </div>
        <div class="form-group">
          <label for="sess-mode" class="form-label">Location / Study Room</label>
          <input type="text" id="sess-mode" class="form-input" value="AKHU Library Room 204" required />
        </div>
        <div class="form-group">
          <label for="sess-notes" class="form-label">Topics to Cover</label>
          <textarea id="sess-notes" class="form-textarea">Review key concepts and solve 3 practice problems together.</textarea>
        </div>
      </form>
    `,
    footerHtml: `
      <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
      <button type="submit" form="sched-form" class="btn btn-primary">${icon('calendar', 15)} Confirm Session</button>
    `,
    onMount(modalEl, close) {
      modalEl.querySelector('#sched-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        actions.scheduleSession({
          partnerId: student.id,
          partnerName: student.name,
          title: modalEl.querySelector('#sess-title').value,
          subject: modalEl.querySelector('#sess-subject').value,
          dateLabel: modalEl.querySelector('#sess-date').value,
          mode: modalEl.querySelector('#sess-mode').value,
          notes: modalEl.querySelector('#sess-notes').value,
        });
        close();
        showToast(`Study session scheduled with ${student.name}!`, 'success');
      });
    },
  });
}

function openWeightsModal(state) {
  const w = state.matchWeights;
  openModal({
    title: 'Configure SkillSwap Matching Weights',
    subtitle: 'Adjust how EduSphere weights the 6 compatibility criteria.',
    bodyHtml: `
      <form id="weights-form" class="auth-form">
        <div class="landing-grid-2">
          <div class="form-group">
            <label class="form-label" for="w-comp">Complementary Skills (%)</label>
            <input type="number" id="w-comp" class="form-input" min="0" max="100" value="${Math.round(w.complementarySkills * 100)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="w-subj">Subject Alignment (%)</label>
            <input type="number" id="w-subj" class="form-input" min="0" max="100" value="${Math.round(w.subjectCompatibility * 100)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="w-prof">Proficiency Fit (%)</label>
            <input type="number" id="w-prof" class="form-input" min="0" max="100" value="${Math.round(w.proficiencyCompatibility * 100)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="w-avail">Availability Overlap (%)</label>
            <input type="number" id="w-avail" class="form-input" min="0" max="100" value="${Math.round(w.availabilityOverlap * 100)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="w-lang">Language Compatibility (%)</label>
            <input type="number" id="w-lang" class="form-input" min="0" max="100" value="${Math.round(w.languageCompatibility * 100)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="w-pref">Learning Preferences (%)</label>
            <input type="number" id="w-pref" class="form-input" min="0" max="100" value="${Math.round(w.learningPreference * 100)}" />
          </div>
        </div>
        <p class="form-hint">Weights are automatically normalized to 100% during match calculation.</p>
      </form>
    `,
    footerHtml: `
      <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
      <button type="submit" form="weights-form" class="btn btn-purple">Apply Weights</button>
    `,
    onMount(modalEl, close) {
      modalEl.querySelector('#weights-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        actions.updateMatchWeights({
          complementarySkills: Number(modalEl.querySelector('#w-comp').value) / 100,
          subjectCompatibility: Number(modalEl.querySelector('#w-subj').value) / 100,
          proficiencyCompatibility: Number(modalEl.querySelector('#w-prof').value) / 100,
          availabilityOverlap: Number(modalEl.querySelector('#w-avail').value) / 100,
          languageCompatibility: Number(modalEl.querySelector('#w-lang').value) / 100,
          learningPreference: Number(modalEl.querySelector('#w-pref').value) / 100,
        });
        close();
        showToast('SkillSwap matching weights updated!', 'success');
      });
    },
  });
}

export function renderSkillSwapPage(state) {
  const tab = state.ui.skillswapTab;
  const f = state.ui.skillswapFilters;
  const user = state.currentUser;

  const incoming = state.requests.filter((r) => r.direction === 'incoming' || r.toId === user.id);
  const outgoing = state.requests.filter((r) => r.direction === 'outgoing' && r.fromId === user.id);
  const pendingIncomingCount = incoming.filter((r) => r.status === 'pending').length;

  const matchedStudents = filterAndSortStudents(user, state.students, f, state.matchWeights);
  const upcomingSessions = state.sessions.filter((s) => s.status === 'upcoming');
  const completedSessions = state.sessions.filter((s) => s.status === 'completed');

  return `
    <section aria-label="SkillSwap Peer Exchange">
      <div class="page-header">
        <div>
          <h1 style="display:flex;align-items:center;gap:10px;">
            <span style="color:var(--skillswap-primary);display:inline-flex;">${icon('repeat', 26)}</span>
            SkillSwap — Peer Knowledge Exchange
          </h1>
          <p class="page-header-subtitle">
            Discover compatible AKHU study partners based on complementary skills, availability, and academic focus.
          </p>
        </div>

        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary btn-sm" id="btn-config-weights">
            ${icon('filter', 15)} Match Weights
          </button>
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn ${tab === 'discover' ? 'active' : ''}" data-ss-tab="discover">
              Discover <span class="tab-count">${matchedStudents.length}</span>
            </button>
            <button type="button" class="tab-btn ${tab === 'requests' ? 'active' : ''}" data-ss-tab="requests">
              Requests ${pendingIncomingCount > 0 ? `<span class="tab-count">${pendingIncomingCount}</span>` : ''}
            </button>
            <button type="button" class="tab-btn ${tab === 'sessions' ? 'active' : ''}" data-ss-tab="sessions">
              Sessions <span class="tab-count">${upcomingSessions.length}</span>
            </button>
          </div>
        </div>
      </div>

      ${
        tab === 'discover'
          ? `
        <div class="skillswap-filter-panel">
          <div class="skillswap-filters-row">
            <div class="search-field">
              <span class="search-field-icon">${icon('search', 16)}</span>
              <input
                type="search"
                id="ss-search-input"
                class="form-input"
                placeholder="Search by student name or skill (e.g., Sarah, Calculus, Python)..."
                value="${escapeHtml(f.search)}"
              />
            </div>

            <select id="ss-subject-filter" class="form-select" aria-label="Filter by subject">
              <option value="All">All Subjects</option>
              ${ALL_SUBJECTS.map((sub) => `<option value="${escapeHtml(sub)}" ${f.subject === sub ? 'selected' : ''}>${escapeHtml(sub)}</option>`).join('')}
            </select>

            <select id="ss-uni-filter" class="form-select" aria-label="Filter by university">
              <option value="All">All Universities</option>
              ${UNIVERSITIES.map((u) => `<option value="${u.abbr}" ${f.university === u.abbr ? 'selected' : ''}>${u.abbr} — ${u.name}</option>`).join('')}
            </select>

            <select id="ss-prof-filter" class="form-select" aria-label="Filter by proficiency">
              <option value="All">All Levels</option>
              ${PROFICIENCY_LEVELS.map((p) => `<option value="${p}" ${f.proficiency === p ? 'selected' : ''}>${p}</option>`).join('')}
            </select>

            <select id="ss-sort-select" class="form-select" aria-label="Sort students">
              <option value="compatibility" ${f.sortBy === 'compatibility' ? 'selected' : ''}>Best Match %</option>
              <option value="name" ${f.sortBy === 'name' ? 'selected' : ''}>Name (A–Z)</option>
            </select>

            <button type="button" class="btn btn-secondary btn-sm" id="btn-reset-ss-filters">Reset</button>
          </div>
        </div>

        ${
          matchedStudents.length === 0
            ? `
          <div class="empty-state">
            <div class="empty-state-icon">${icon('users', 24)}</div>
            <h3>No matching AKHU students found</h3>
            <p class="text-sm text-muted">Try clearing one of your subject or proficiency filters.</p>
            <button type="button" class="btn btn-primary btn-sm" id="btn-empty-reset-ss">Reset Filters</button>
          </div>
        `
            : `
          <div class="skillswap-grid">
            ${matchedStudents
              .map(({ student, match }) =>
                renderStudentCard({ student, match, currentUser: user, requests: state.requests })
              )
              .join('')}
          </div>
        `
        }
      `
          : tab === 'requests'
            ? `
        <div class="requests-grid">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Incoming Requests</h2>
                <p class="card-subtitle">AKHU peers wanting to swap knowledge with you</p>
              </div>
            </div>
            <div class="sessions-list">
              ${
                incoming.length === 0
                  ? `<p class="text-sm text-muted">No incoming requests right now.</p>`
                  : incoming
                      .map((req) => {
                        const sender = getStudentById(state.students, req.fromId);
                        if (!sender) return '';
                        return `
                          <div class="request-card">
                            <div class="request-card-top">
                              <div style="display:flex;align-items:center;gap:10px;">
                                <img src="${escapeHtml(sender.avatar)}" alt="${escapeHtml(sender.name)}" class="avatar avatar-md" />
                                <div>
                                  <strong>${escapeHtml(sender.name)}</strong>
                                  <div class="text-xs text-muted">${escapeHtml(sender.university)} · ${escapeHtml(sender.major)}</div>
                                </div>
                              </div>
                              <span class="status-label status-label--${req.status === 'accepted' ? 'green' : req.status === 'rejected' ? 'red' : 'purple'}">
                                ${escapeHtml(req.status.toUpperCase())}
                              </span>
                            </div>
                            <div class="text-sm">
                              Teaches <strong>${escapeHtml(req.teachSubject)}</strong> ↔ Wants <strong>${escapeHtml(req.learnSubject)}</strong>
                            </div>
                            <p class="text-sm text-muted">${escapeHtml(req.message)}</p>
                            ${
                              req.status === 'pending'
                                ? `
                              <div class="request-card-actions">
                                <button type="button" class="btn btn-primary btn-sm" data-accept-req="${escapeHtml(req.id)}">Accept</button>
                                <button type="button" class="btn btn-danger-outline btn-sm" data-reject-req="${escapeHtml(req.id)}">Decline</button>
                                <button type="button" class="btn btn-ghost btn-sm" data-view-profile="${escapeHtml(sender.id)}">View Profile</button>
                              </div>
                            `
                                : req.status === 'accepted'
                                  ? `<div class="request-card-actions"><button type="button" class="btn btn-soft-teal btn-sm" data-open-schedule="${escapeHtml(sender.id)}">${icon('calendar', 14)} Schedule Session</button></div>`
                                  : ''
                            }
                          </div>
                        `;
                      })
                      .join('')
              }
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Outgoing Requests</h2>
                <p class="card-subtitle">Requests you have sent to peers</p>
              </div>
            </div>
            <div class="sessions-list">
              ${
                outgoing.length === 0
                  ? `<p class="text-sm text-muted">You haven't sent any requests yet. Browse Discover to connect!</p>`
                  : outgoing
                      .map((req) => {
                        const recipient = getStudentById(state.students, req.toId);
                        if (!recipient) return '';
                        return `
                          <div class="request-card">
                            <div class="request-card-top">
                              <div style="display:flex;align-items:center;gap:10px;">
                                <img src="${escapeHtml(recipient.avatar)}" alt="${escapeHtml(recipient.name)}" class="avatar avatar-md" />
                                <div>
                                  <strong>${escapeHtml(recipient.name)}</strong>
                                  <div class="text-xs text-muted">${escapeHtml(recipient.university)} · ${escapeHtml(recipient.major)}</div>
                                </div>
                              </div>
                              <span class="status-label status-label--${req.status === 'accepted' ? 'green' : req.status === 'cancelled' ? 'red' : 'orange'}">
                                ${escapeHtml(req.status.toUpperCase())}
                              </span>
                            </div>
                            <div class="text-sm">
                              Offering <strong>${escapeHtml(req.teachSubject)}</strong> ↔ Learning <strong>${escapeHtml(req.learnSubject)}</strong>
                            </div>
                            <p class="text-sm text-muted">${escapeHtml(req.message)}</p>
                            <div class="request-card-actions">
                              ${
                                req.status === 'pending'
                                  ? `<button type="button" class="btn btn-danger-outline btn-sm" data-cancel-req="${escapeHtml(req.id)}">Cancel Request</button>`
                                  : req.status === 'accepted'
                                    ? `<button type="button" class="btn btn-soft-teal btn-sm" data-open-schedule="${escapeHtml(recipient.id)}">${icon('calendar', 14)} Schedule Session</button>`
                                    : ''
                              }
                            </div>
                          </div>
                        `;
                      })
                      .join('')
              }
            </div>
          </div>
        </div>
      `
            : `
        <div class="requests-grid">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Upcoming Study Sessions</h2>
                <p class="card-subtitle">Scheduled peer learning meetings</p>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="btn-new-session-quick">${icon('plus', 15)} Schedule</button>
            </div>
            <div class="sessions-list">
              ${
                upcomingSessions.length === 0
                  ? `<p class="text-sm text-muted">No upcoming sessions. Connect with a partner to schedule one.</p>`
                  : upcomingSessions
                      .map(
                        (s) => `
                      <div class="request-card">
                        <div class="request-card-top">
                          <div>
                            <strong>${escapeHtml(s.title)}</strong>
                            <div class="meta-line">
                              <span>Partner: ${escapeHtml(s.partnerName)}</span>
                              <span class="meta-sep" aria-hidden="true">·</span>
                              <span>${escapeHtml(s.mode)}</span>
                            </div>
                          </div>
                          <button type="button" class="btn btn-primary btn-sm" data-mark-sess-done="${escapeHtml(s.id)}">Complete</button>
                        </div>
                        <div class="text-xs text-muted">${escapeHtml(s.dateLabel)}</div>
                        <p class="text-sm text-muted">${escapeHtml(s.notes)}</p>
                      </div>
                    `
                      )
                      .join('')
              }
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Session History</h2>
                <p class="card-subtitle">Completed knowledge exchanges</p>
              </div>
            </div>
            <div class="sessions-list">
              ${
                completedSessions.length === 0
                  ? `<p class="text-sm text-muted">Completed sessions will appear here.</p>`
                  : completedSessions
                      .map(
                        (s) => `
                      <div class="request-card" style="background:#FAFBFD;">
                        <div class="request-card-top">
                          <div>
                            <strong>${escapeHtml(s.title)}</strong>
                            <div class="text-xs text-muted">${escapeHtml(s.partnerName)} · ${escapeHtml(s.subject)}</div>
                          </div>
                          <span class="status-label status-label--green">${icon('check-circle', 15)} Completed</span>
                        </div>
                        <div class="text-xs text-muted">${escapeHtml(s.dateLabel)}</div>
                      </div>
                    `
                      )
                      .join('')
              }
            </div>
          </div>
        </div>
      `
      }
    </section>
  `;
}

export function bindSkillSwapEvents(root, state) {
  root.querySelectorAll('[data-ss-tab]').forEach((btn) => {
    btn.addEventListener('click', () => actions.setSkillSwapTab(btn.dataset.ssTab));
  });

  root.querySelector('#btn-config-weights')?.addEventListener('click', () => openWeightsModal(state));

  const searchInput = root.querySelector('#ss-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const pos = e.target.selectionStart;
      actions.setSkillSwapFilters({ search: e.target.value });
      const nextInput = document.querySelector('#ss-search-input');
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(pos, pos);
      }
    });
  }

  root.querySelector('#ss-subject-filter')?.addEventListener('change', (e) => {
    actions.setSkillSwapFilters({ subject: e.target.value });
  });
  root.querySelector('#ss-uni-filter')?.addEventListener('change', (e) => {
    actions.setSkillSwapFilters({ university: e.target.value });
  });
  root.querySelector('#ss-prof-filter')?.addEventListener('change', (e) => {
    actions.setSkillSwapFilters({ proficiency: e.target.value });
  });
  root.querySelector('#ss-sort-select')?.addEventListener('change', (e) => {
    actions.setSkillSwapFilters({ sortBy: e.target.value });
  });

  root.querySelector('#btn-reset-ss-filters')?.addEventListener('click', () => actions.resetSkillSwapFilters());
  root.querySelector('#btn-empty-reset-ss')?.addEventListener('click', () => actions.resetSkillSwapFilters());

  root.querySelectorAll('[data-view-profile]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const student = getStudentById(state.students, btn.dataset.viewProfile);
      if (student) openStudentProfileModal(student, state);
    });
  });

  root.querySelectorAll('[data-open-request]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const student = getStudentById(state.students, btn.dataset.openRequest);
      if (student) openSendRequestModal(student, state);
    });
  });

  root.querySelectorAll('[data-open-schedule]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const student = getStudentById(state.students, btn.dataset.openSchedule);
      if (student) openScheduleSessionModal(student);
    });
  });

  root.querySelector('#btn-new-session-quick')?.addEventListener('click', () => {
    const sarah = getStudentById(state.students, 'sarah') || state.students[1];
    if (sarah) openScheduleSessionModal(sarah);
  });

  root.querySelectorAll('[data-accept-req]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.respondToRequest(btn.dataset.acceptReq, 'accepted');
      showToast('Request accepted! You can now schedule a study session.', 'success');
    });
  });
  root.querySelectorAll('[data-reject-req]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.respondToRequest(btn.dataset.rejectReq, 'rejected');
      showToast('Request declined.', 'info');
    });
  });
  root.querySelectorAll('[data-cancel-req]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.respondToRequest(btn.dataset.cancelReq, 'cancelled');
      showToast('Outgoing request cancelled.', 'info');
    });
  });

  root.querySelectorAll('[data-mark-sess-done]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.completeSession(btn.dataset.markSessDone);
      showToast('Session completed and study time logged!', 'success');
    });
  });
}
