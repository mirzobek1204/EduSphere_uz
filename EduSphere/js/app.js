import { getState, subscribe, actions } from './state.js';
import { resolveInitialRoute, navigateTo } from './router.js';
import { renderSidebar } from './components/sidebar.js';
import { renderNavbar } from './components/navbar.js';
import { openModal } from './components/modal.js';
import { showToast } from './components/toast.js';
import { LIBRARY_RESOURCES } from './data/resources.js';

import {
  renderLandingPage,
  bindLandingEvents,
  renderLoginPage,
  bindLoginEvents,
  renderRegisterPage,
  bindRegisterEvents,
  renderOnboardingPage,
  bindOnboardingEvents,
} from './pages/landing.js';
import { renderDashboardPage, bindDashboardEvents } from './pages/dashboard.js';
import { renderSkillSwapPage, bindSkillSwapEvents, openStudentProfileModal } from './pages/skillswap.js';
import { renderTutorPage, bindTutorEvents } from './pages/tutor.js';
import { renderLearningPage, bindLearningEvents } from './pages/learning.js';
import { renderCommunityPage, bindCommunityEvents } from './pages/community.js';
import { renderQuizzesPage, bindQuizzesEvents } from './pages/quizzes.js';
import { renderLibraryPage, bindLibraryEvents } from './pages/library.js';
import { renderNotificationsPage, bindNotificationsEvents } from './pages/notifications.js';
import { renderProfilePage, bindProfileEvents } from './pages/profile.js';
import { renderSettingsPage, bindSettingsEvents } from './pages/settings.js';

function openPremiumModal() {
  openModal({
    title: 'EduSphere Campus Pro (Hackathon Preview)',
    subtitle: 'Free for AKHU students during the university hackathon pilot.',
    bodyHtml: `
      <div class="landing-grid-2">
        <div class="card" style="padding:16px;">
          <h3 style="margin-bottom:6px;">Student Free</h3>
          <p class="text-sm text-muted">Full SkillSwap matching, personal goals, AKHU community, quizzes, and simulated AI Tutor.</p>
        </div>
        <div class="card" style="padding:16px;border-color:var(--color-primary);background:var(--bg-soft-teal);">
          <h3 style="margin-bottom:6px;color:var(--color-primary);">AKHU Campus Pro</h3>
          <p class="text-sm text-muted">Priority study group matching, live AI syllabus feedback, and verified peer mentor badges.</p>
        </div>
      </div>
    `,
    footerHtml: `
      <button type="button" class="btn btn-secondary" data-modal-close>Close</button>
      <button type="button" class="btn btn-primary" id="btn-activate-preview">Continue with Free Pilot</button>
    `,
    onMount(modalEl, close) {
      modalEl.querySelector('#btn-activate-preview')?.addEventListener('click', () => {
        close();
        showToast('AKHU Student Pilot access is active!', 'success');
      });
    },
  });
}

function bindGlobalShellEvents(root, state) {
  root.querySelectorAll('[data-nav-route]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigateTo(btn.dataset.navRoute);
    });
  });

  root.querySelector('[data-toggle-sidebar]')?.addEventListener('click', () => {
    actions.toggleMobileSidebar();
  });
  root.querySelector('[data-close-sidebar]')?.addEventListener('click', () => {
    actions.toggleMobileSidebar(false);
  });

  root.querySelector('[data-open-premium]')?.addEventListener('click', openPremiumModal);

  // Topbar dropdowns
  const notifPopover = root.querySelector('#notif-popover');
  const userDropdown = root.querySelector('#user-dropdown');

  root.querySelector('[data-toggle-notif-menu]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    userDropdown?.classList.add('hidden');
    notifPopover?.classList.toggle('hidden');
  });

  root.querySelector('[data-toggle-user-menu]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    notifPopover?.classList.add('hidden');
    userDropdown?.classList.toggle('hidden');
  });

  root.querySelectorAll('[data-notif-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.markNotificationRead(btn.dataset.notifJump);
      navigateTo(btn.dataset.targetRoute || 'notifications');
    });
  });

  root.querySelector('[data-reset-demo]')?.addEventListener('click', () => {
    actions.resetDemoData();
    showToast('Demo data reset to initial AKHU state!', 'success');
  });

  root.querySelector('[data-logout]')?.addEventListener('click', () => {
    actions.logout();
    showToast('Signed out.', 'info');
  });

  // Global search bar
  const searchInput = root.querySelector('#global-search-input');
  const searchResults = root.querySelector('#global-search-results');

  if (searchInput && searchResults) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        searchResults.classList.add('hidden');
        searchResults.innerHTML = '';
        return;
      }

      const matchedStudents = state.students
        .filter((s) => s.id !== state.currentUser.id && `${s.name} ${s.major} ${s.canTeach.join(' ')}`.toLowerCase().includes(q))
        .slice(0, 3);
      const matchedResources = LIBRARY_RESOURCES.filter((r) => `${r.title} ${r.subject}`.toLowerCase().includes(q)).slice(0, 3);
      const matchedGoals = state.goals.filter((g) => `${g.title} ${g.subject}`.toLowerCase().includes(q)).slice(0, 2);

      const items = [
        ...matchedStudents.map((s) => ({ type: 'student', id: s.id, title: s.name, meta: `AKHU · ${s.major}` })),
        ...matchedResources.map((r) => ({ type: 'resource', id: r.id, title: r.title, meta: `Library · ${r.subject}` })),
        ...matchedGoals.map((g) => ({ type: 'goal', id: g.id, title: g.title, meta: `My Learning · ${g.subject}` })),
      ];

      if (items.length === 0) {
        searchResults.innerHTML = `<div class="text-xs text-muted" style="padding:10px 12px;">No results found for "${q}"</div>`;
      } else {
        searchResults.innerHTML = items
          .map(
            (it) => `
            <button type="button" class="search-result-item" data-search-type="${it.type}" data-search-id="${it.id}">
              <span style="font-weight:600;font-size:0.86rem;">${it.title}</span>
              <span class="text-xs text-muted">${it.meta}</span>
            </button>
          `
          )
          .join('');

        searchResults.querySelectorAll('[data-search-type]').forEach((btn) => {
          btn.addEventListener('click', () => {
            searchResults.classList.add('hidden');
            searchInput.value = '';
            const type = btn.dataset.searchType;
            const id = btn.dataset.searchId;
            if (type === 'student') {
              const student = state.students.find((s) => s.id === id);
              if (student) openStudentProfileModal(student, state);
            } else if (type === 'resource') {
              actions.setLibraryFilters({ search: '' });
              navigateTo('library');
            } else {
              navigateTo('learning');
            }
          });
        });
      }
      searchResults.classList.remove('hidden');
    });
  }
}

export function renderApp() {
  const root = document.getElementById('app');
  if (!root) return;

  const state = getState();
  const route = state.ui.route;

  // Public & Auth views
  if (!state.auth.isAuthenticated || route === 'landing' || route === 'login' || route === 'register' || route === 'onboarding') {
    if (route === 'login') {
      root.innerHTML = renderLoginPage();
      bindLoginEvents(root);
      return;
    }
    if (route === 'register') {
      root.innerHTML = renderRegisterPage();
      bindRegisterEvents(root);
      return;
    }
    if (route === 'onboarding' && state.auth.isAuthenticated) {
      root.innerHTML = renderOnboardingPage();
      bindOnboardingEvents(root);
      return;
    }
    root.innerHTML = renderLandingPage();
    bindLandingEvents(root);
    return;
  }

  // Authenticated Application Shell
  let pageHtml = '';
  let bindPage = null;

  switch (route) {
    case 'skillswap':
      pageHtml = renderSkillSwapPage(state);
      bindPage = bindSkillSwapEvents;
      break;
    case 'tutor':
      pageHtml = renderTutorPage(state);
      bindPage = bindTutorEvents;
      break;
    case 'learning':
      pageHtml = renderLearningPage(state);
      bindPage = bindLearningEvents;
      break;
    case 'community':
      pageHtml = renderCommunityPage(state);
      bindPage = bindCommunityEvents;
      break;
    case 'quizzes':
      pageHtml = renderQuizzesPage(state);
      bindPage = (r, s) => bindQuizzesEvents(r, s, renderApp);
      break;
    case 'library':
      pageHtml = renderLibraryPage(state);
      bindPage = bindLibraryEvents;
      break;
    case 'notifications':
      pageHtml = renderNotificationsPage(state);
      bindPage = bindNotificationsEvents;
      break;
    case 'profile':
      pageHtml = renderProfilePage(state);
      bindPage = bindProfileEvents;
      break;
    case 'settings':
      pageHtml = renderSettingsPage(state);
      bindPage = bindSettingsEvents;
      break;
    case 'dashboard':
    default:
      pageHtml = renderDashboardPage(state);
      bindPage = bindDashboardEvents;
      break;
  }

  root.innerHTML = `
    <div class="app-shell">
      <svg class="app-shell-bg-wave" viewBox="0 0 540 220" fill="none" aria-hidden="true">
        <path d="M160 -20 C240 120, 320 40, 410 110 C475 160, 520 70, 560 95 L560 -20 Z" fill="#E8F5F2" opacity="0.9"/>
        <path d="M290 -10 C340 85, 420 130, 550 40" stroke="#0F766E" stroke-width="28" stroke-linecap="round" opacity="0.16"/>
      </svg>
      ${renderSidebar(state)}
      <div class="main-wrapper">
        ${renderNavbar(state)}
        <main class="main-content" id="main-view">
          ${pageHtml}
        </main>
      </div>
    </div>
  `;

  bindGlobalShellEvents(root, state);
  if (bindPage) {
    bindPage(root, state);
  }
}

export function initEduSphere() {
  const initialRoute = resolveInitialRoute();
  actions.setRoute(initialRoute);
  subscribe(() => renderApp());

  if (typeof window !== 'undefined') {
    window.addEventListener('hashchange', () => {
      const next = resolveInitialRoute();
      if (next !== getState().ui.route) {
        actions.setRoute(next);
      }
    });

    document.addEventListener('click', (e) => {
      const notifPop = document.querySelector('#notif-popover');
      const userDrop = document.querySelector('#user-dropdown');
      const searchRes = document.querySelector('#global-search-results');
      if (!e.target.closest('[data-toggle-notif-menu]') && !e.target.closest('#notif-popover')) {
        notifPop?.classList.add('hidden');
      }
      if (!e.target.closest('[data-toggle-user-menu]') && !e.target.closest('#user-dropdown')) {
        userDrop?.classList.add('hidden');
      }
      if (!e.target.closest('.global-search-wrap')) {
        searchRes?.classList.add('hidden');
      }
    });

    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        const search = document.querySelector('#global-search-input');
        if (search) {
          e.preventDefault();
          search.focus();
        }
      }
    });
  }

  renderApp();
}

if (typeof window !== 'undefined' && document.getElementById('app') && !window.__EDUSPHERE_BOOTED__) {
  window.__EDUSPHERE_BOOTED__ = true;
  initEduSphere();
}
