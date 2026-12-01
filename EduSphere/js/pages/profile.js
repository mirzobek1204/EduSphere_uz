import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/dom.js';
import { actions } from '../state.js';
import {
  UNIVERSITIES,
  MAJORS,
  ALL_SUBJECTS,
  PROFICIENCY_LEVELS,
  LANGUAGES,
  AVAILABILITY_SLOTS,
  LEARNING_PREFERENCES,
} from '../data/subjects.js';
import { calculateOverallLearningMetrics } from '../services/learningService.js';
import { showToast } from '../components/toast.js';

export function renderProfilePage(state) {
  const user = state.currentUser;
  const metrics = calculateOverallLearningMetrics(state.goals, state.weeklyActivity);

  return `
    <section aria-label="Student Profile">
      <div class="page-header">
        <div>
          <h1 style="display:flex;align-items:center;gap:10px;">
            <span style="color:var(--color-primary);display:inline-flex;">${icon('user', 26)}</span>
            Student Profile
          </h1>
          <p class="page-header-subtitle">
            Keep your AKHU academic skills, learning interests, and availability up to date for accurate SkillSwap matches.
          </p>
        </div>
      </div>

      <div class="profile-layout">
        <aside class="card">
          <div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;padding-bottom:16px;border-bottom:1px solid var(--border-color);">
            <img src="${escapeHtml(user.avatar)}" alt="${escapeHtml(user.name)}" class="avatar avatar-xl" />
            <div>
              <h2>${escapeHtml(user.name)}</h2>
              <div class="meta-line" style="justify-content:center;margin-top:4px;">
                <span>${escapeHtml(user.university)} (${escapeHtml(user.universityFull)})</span>
              </div>
              <div class="meta-line" style="justify-content:center;">
                <span>${escapeHtml(user.major)}</span>
                <span class="meta-sep" aria-hidden="true">·</span>
                <span>${escapeHtml(user.year)}</span>
              </div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:12px;margin-top:16px;">
            <div>
              <span class="skill-section-label">Can Teach</span>
              <p class="text-sm" style="font-weight:600;">${escapeHtml((user.canTeach || []).join(' · '))}</p>
            </div>
            <div>
              <span class="skill-section-label">Wants to Learn</span>
              <p class="text-sm" style="font-weight:600;">${escapeHtml((user.wantsToLearn || []).join(' · '))}</p>
            </div>
            <div>
              <span class="skill-section-label">Learning Summary</span>
              <div class="meta-line">
                <span>${metrics.completedTasksCount} tasks done</span>
                <span class="meta-sep" aria-hidden="true">·</span>
                <span>${metrics.totalWeeklyHours}h this week</span>
              </div>
            </div>
          </div>
        </aside>

        <div class="card">
          <h2 class="card-title" style="margin-bottom:16px;">Edit Academic Profile</h2>
          <form id="profile-edit-form" class="auth-form">
            <div class="landing-grid-2">
              <div class="form-group">
                <label for="prof-name" class="form-label">Full Name</label>
                <input type="text" id="prof-name" class="form-input" value="${escapeHtml(user.name)}" required />
              </div>
              <div class="form-group">
                <label for="prof-uni" class="form-label">University</label>
                <select id="prof-uni" class="form-select">
                  ${UNIVERSITIES.map((u) => `<option value="${u.abbr}" ${user.university === u.abbr ? 'selected' : ''}>${u.abbr} — ${u.name}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="landing-grid-3">
              <div class="form-group">
                <label for="prof-major" class="form-label">Major</label>
                <select id="prof-major" class="form-select">
                  ${MAJORS.map((m) => `<option value="${m}" ${user.major === m ? 'selected' : ''}>${m}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="prof-year" class="form-label">Academic Year</label>
                <select id="prof-year" class="form-select">
                  ${['1st Year', '2nd Year', '3rd Year', '4th Year'].map((y) => `<option value="${y}" ${user.year === y ? 'selected' : ''}>${y}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="prof-level" class="form-label">Proficiency</label>
                <select id="prof-level" class="form-select">
                  ${PROFICIENCY_LEVELS.map((p) => `<option value="${p}" ${user.proficiency === p ? 'selected' : ''}>${p}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="form-group">
              <label for="prof-bio" class="form-label">Biography</label>
              <textarea id="prof-bio" class="form-textarea">${escapeHtml(user.bio)}</textarea>
            </div>

            <div class="landing-grid-2">
              <div class="form-group">
                <label for="prof-pref" class="form-label">Learning Preference</label>
                <select id="prof-pref" class="form-select">
                  ${LEARNING_PREFERENCES.map((lp) => `<option value="${lp}" ${user.learningPreference === lp ? 'selected' : ''}>${lp}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <span class="form-label">Languages</span>
                <div class="chip-selector">
                  ${LANGUAGES.map(
                    (l) => `<button type="button" class="chip-option ${(user.languages || []).includes(l) ? 'selected' : ''}" data-prof-lang="${escapeHtml(l)}">${escapeHtml(l)}</button>`
                  ).join('')}
                </div>
              </div>
            </div>

            <div class="form-group">
              <span class="form-label">Skills You Can Teach</span>
              <div class="chip-selector">
                ${ALL_SUBJECTS.slice(0, 14).map(
                  (s) => `<button type="button" class="chip-option ${(user.canTeach || []).includes(s) ? 'selected' : ''}" data-prof-teach="${escapeHtml(s)}">${escapeHtml(s)}</button>`
                ).join('')}
              </div>
            </div>

            <div class="form-group">
              <span class="form-label">Subjects You Want to Learn</span>
              <div class="chip-selector">
                ${ALL_SUBJECTS.slice(0, 14).map(
                  (s) => `<button type="button" class="chip-option ${(user.wantsToLearn || []).includes(s) ? 'selected-purple' : ''}" data-prof-learn="${escapeHtml(s)}">${escapeHtml(s)}</button>`
                ).join('')}
              </div>
            </div>

            <div class="form-group">
              <span class="form-label">Availability</span>
              <div class="chip-selector">
                ${AVAILABILITY_SLOTS.map(
                  (slot) => `<button type="button" class="chip-option ${(user.availability || []).includes(slot) ? 'selected' : ''}" data-prof-avail="${escapeHtml(slot)}">${escapeHtml(slot)}</button>`
                ).join('')}
              </div>
            </div>

            <div style="display:flex;justify-content:flex-end;">
              <button type="submit" class="btn btn-primary">Save Profile Changes</button>
            </div>
          </form>
        </div>
      </div>
    </section>
  `;
}

export function bindProfileEvents(root) {
  root.querySelectorAll('[data-prof-lang], [data-prof-teach], [data-prof-avail]').forEach((btn) => {
    btn.addEventListener('click', () => btn.classList.toggle('selected'));
  });
  root.querySelectorAll('[data-prof-learn]').forEach((btn) => {
    btn.addEventListener('click', () => btn.classList.toggle('selected-purple'));
  });

  root.querySelector('#profile-edit-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = root.querySelector('#prof-name').value.trim();
    const canTeach = [...root.querySelectorAll('[data-prof-teach].selected')].map((b) => b.dataset.profTeach);
    const wantsToLearn = [...root.querySelectorAll('[data-prof-learn].selected-purple')].map((b) => b.dataset.profLearn);
    const languages = [...root.querySelectorAll('[data-prof-lang].selected')].map((b) => b.dataset.profLang);
    const availability = [...root.querySelectorAll('[data-prof-avail].selected')].map((b) => b.dataset.profAvail);

    if (name.length < 2) {
      showToast('Name must be at least 2 characters.', 'error');
      return;
    }
    if (canTeach.length === 0 || wantsToLearn.length === 0) {
      showToast('Select at least one teach skill and one learn interest.', 'error');
      return;
    }

    actions.updateProfile({
      name,
      university: root.querySelector('#prof-uni').value,
      major: root.querySelector('#prof-major').value,
      year: root.querySelector('#prof-year').value,
      proficiency: root.querySelector('#prof-level').value,
      bio: root.querySelector('#prof-bio').value.trim(),
      learningPreference: root.querySelector('#prof-pref').value,
      languages: languages.length ? languages : ['English'],
      canTeach,
      wantsToLearn,
      availability: availability.length ? availability : [AVAILABILITY_SLOTS[0]],
    });
    showToast('Profile saved and SkillSwap matches recalculated!', 'success');
  });
}
