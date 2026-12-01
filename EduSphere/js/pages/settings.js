import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/dom.js';
import { actions } from '../state.js';
import { showToast } from '../components/toast.js';

export function renderSettingsPage(state) {
  return `
    <section aria-label="Settings">
      <div class="page-header">
        <div>
          <h1 style="display:flex;align-items:center;gap:10px;">
            <span style="color:var(--color-primary);display:inline-flex;">${icon('settings', 26)}</span>
            Settings &amp; Demo Controls
          </h1>
          <p class="page-header-subtitle">
            Manage LocalStorage persistence, reset hackathon demonstration data, or review university configuration.
          </p>
        </div>
      </div>

      <div class="goals-grid">
        <article class="card">
          <h2 class="card-title" style="margin-bottom:8px;">University Ecosystem</h2>
          <p class="text-sm text-muted" style="margin-bottom:14px;">
            EduSphere is configured for Al-Khwarizmi University (AKHU), Uzbekistan, with extensible university data architecture.
          </p>
          <div class="meta-line">
            <span>Active Campus: <strong>${escapeHtml(state.currentUser.universityFull)} (${escapeHtml(state.currentUser.university)})</strong></span>
          </div>
          <div class="meta-line" style="margin-top:6px;">
            <span>Demo Profiles Loaded: <strong>${state.students.length} AKHU students</strong></span>
          </div>
        </article>

        <article class="card">
          <h2 class="card-title" style="margin-bottom:8px;">Hackathon Demo Data Reset</h2>
          <p class="text-sm text-muted" style="margin-bottom:16px;">
            Restore all SkillSwap requests, study sessions, learning goals, tasks, community posts, and notifications back to the initial Alex &amp; Sarah AKHU demo state.
          </p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="btn-settings-reset">
              ${icon('refresh', 15)} Reset Demo Data
            </button>
            <button type="button" class="btn btn-danger-outline" id="btn-settings-logout">
              ${icon('log-out', 15)} Sign Out to Landing Page
            </button>
          </div>
        </article>
      </div>
    </section>
  `;
}

export function bindSettingsEvents(root) {
  root.querySelector('#btn-settings-reset')?.addEventListener('click', () => {
    actions.resetDemoData();
    showToast('Demo data restored to default AKHU state!', 'success');
  });

  root.querySelector('#btn-settings-logout')?.addEventListener('click', () => {
    actions.logout();
  });
}
