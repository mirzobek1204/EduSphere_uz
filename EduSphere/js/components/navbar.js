import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/dom.js';
import { getUnreadCount } from '../services/notificationService.js';

export function renderNavbar(state) {
  const user = state.currentUser;
  const unreadCount = getUnreadCount(state.notifications);

  return `
    <header class="topbar">
      <div class="topbar-left">
        <button
          type="button"
          class="mobile-menu-btn"
          data-toggle-sidebar
          aria-label="Open navigation menu"
          aria-expanded="${state.ui.mobileSidebarOpen ? 'true' : 'false'}"
        >
          ${icon('menu', 20)}
        </button>

        <div class="global-search-wrap">
          <span class="global-search-icon">${icon('search', 17)}</span>
          <input
            type="search"
            id="global-search-input"
            class="global-search-input"
            placeholder="Search for courses, users, or topics..."
            aria-label="Search for courses, users, or topics"
            autocomplete="off"
          />
          <span class="global-search-kbd" aria-hidden="true">⌘ K</span>
          <div id="global-search-results" class="global-search-dropdown hidden" role="listbox"></div>
        </div>
      </div>

      <div class="topbar-right">
        <div style="position:relative;">
          <button
            type="button"
            class="topbar-icon-btn"
            data-toggle-notif-menu
            aria-label="Notifications (${unreadCount} unread)"
          >
            ${icon('bell', 19)}
            ${unreadCount > 0 ? `<span class="topbar-bell-count">${unreadCount}</span>` : ''}
          </button>

          <div id="notif-popover" class="dropdown-menu hidden" style="min-width:300px;padding:10px;">
            <div style="display:flex;align-items:center;justify-content:space-between;padding:4px 6px 8px;">
              <strong style="font-size:0.88rem;">Notifications</strong>
              <button type="button" class="link-action" data-nav-route="notifications" style="font-size:0.78rem;">View all</button>
            </div>
            ${
              state.notifications.slice(0, 3).map((n) => `
                <button type="button" class="dropdown-item" data-notif-jump="${escapeHtml(n.id)}" data-target-route="${escapeHtml(n.targetRoute)}" style="flex-direction:column;align-items:flex-start;gap:2px;">
                  <span style="font-weight:${n.read ? '500' : '700'};font-size:0.82rem;">${escapeHtml(n.title)}</span>
                  <span class="text-xs text-muted">${escapeHtml(n.time)}</span>
                </button>
              `).join('')
            }
          </div>
        </div>

        <div class="user-menu-wrap">
          <button
            type="button"
            class="user-menu-trigger"
            data-toggle-user-menu
            aria-label="Open user account menu"
            aria-haspopup="true"
          >
            <img src="${escapeHtml(user.avatar)}" alt="${escapeHtml(user.name)}" class="avatar avatar-md" />
            <div class="user-menu-info">
              <div class="user-menu-name">${escapeHtml(user.name)}</div>
              <div class="user-menu-role">${escapeHtml(user.university)} Student ${icon('chevron-down', 13)}</div>
            </div>
          </button>

          <div id="user-dropdown" class="dropdown-menu hidden">
            <button type="button" class="dropdown-item" data-nav-route="profile">
              ${icon('user', 16)} My Profile
            </button>
            <button type="button" class="dropdown-item" data-nav-route="settings">
              ${icon('settings', 16)} Settings
            </button>
            <button type="button" class="dropdown-item" data-reset-demo>
              ${icon('refresh', 16)} Reset Demo Data
            </button>
            <div class="dropdown-sep"></div>
            <button type="button" class="dropdown-item dropdown-item--danger" data-logout>
              ${icon('log-out', 16)} Log Out
            </button>
          </div>
        </div>
      </div>
    </header>
  `;
}
