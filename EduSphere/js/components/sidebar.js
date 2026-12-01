import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/dom.js';
import { getUnreadCount } from '../services/notificationService.js';

const PRIMARY_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
  { id: 'skillswap', label: 'SkillSwap', icon: 'repeat' },
  { id: 'tutor', label: 'AI Tutor', icon: 'bot' },
  { id: 'learning', label: 'My Learning', icon: 'graduation-cap' },
  { id: 'community', label: 'Community', icon: 'users' },
  { id: 'quizzes', label: 'Quizzes', icon: 'check-square' },
  { id: 'library', label: 'Library', icon: 'book-open' },
];

const SECONDARY_NAV = [
  { id: 'notifications', label: 'Notifications', icon: 'bell', hasBadge: true },
  { id: 'profile', label: 'Profile', icon: 'user' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

export function renderSidebar(state) {
  const activeRoute = state.ui.route;
  const unreadCount = getUnreadCount(state.notifications);
  const user = state.currentUser;

  const renderNavBtn = (item) => {
    const isActive = activeRoute === item.id;
    const badgeHtml =
      item.hasBadge && unreadCount > 0
        ? `<span class="nav-badge" aria-label="${unreadCount} unread notifications">${unreadCount}</span>`
        : '';
    return `
      <button
        type="button"
        class="nav-item ${isActive ? 'active' : ''}"
        data-nav-route="${item.id}"
        aria-current="${isActive ? 'page' : 'false'}"
      >
        <span class="nav-item-icon">${icon(item.icon, 19)}</span>
        <span class="nav-item-label">${item.label}</span>
        ${badgeHtml}
      </button>
    `;
  };

  return `
    <div class="sidebar-overlay ${state.ui.mobileSidebarOpen ? 'open' : ''}" data-close-sidebar></div>
    <aside class="sidebar ${state.ui.mobileSidebarOpen ? 'open' : ''}" aria-label="Primary navigation">
      <div class="sidebar-brand">
        <img src="assets/icons/edusphere-logo.svg" alt="EduSphere logo" class="sidebar-brand-logo" />
        <div class="sidebar-brand-text">
          <span class="sidebar-brand-name">EduSphere</span>
          <span class="sidebar-brand-tagline">Where Knowledge Connects.</span>
        </div>
      </div>

      <nav class="sidebar-nav">
        ${PRIMARY_NAV.map(renderNavBtn).join('')}
        <div class="sidebar-divider" role="separator"></div>
        ${SECONDARY_NAV.map(renderNavBtn).join('')}
      </nav>

      <div class="sidebar-footer">
        <div class="sidebar-promo-card">
          <span class="sidebar-promo-art">${icon('rocket', 30)}</span>
          <div class="sidebar-promo-title">Upgrade to Premium</div>
          <p class="sidebar-promo-text">Unlock advanced AI study tools and priority SkillSwap matching.</p>
          <button type="button" class="btn btn-primary btn-sm" data-open-premium>
            Go Premium ${icon('arrow-right', 14)}
          </button>
        </div>

        <button type="button" class="sidebar-student-pill" data-nav-route="profile" aria-label="Open student profile">
          <img src="${escapeHtml(user.avatar)}" alt="${escapeHtml(user.name)}" class="avatar avatar-sm" />
          <div class="sidebar-student-meta">
            <div class="sidebar-student-name">${escapeHtml(user.name)}</div>
            <div class="sidebar-student-sub">${escapeHtml(user.university)} · ${escapeHtml(user.major)}</div>
          </div>
        </button>
      </div>
    </aside>
  `;
}
