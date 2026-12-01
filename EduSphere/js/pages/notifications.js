import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/dom.js';
import { actions } from '../state.js';
import { getUnreadCount } from '../services/notificationService.js';
import { showToast } from '../components/toast.js';

export function renderNotificationsPage(state) {
  const unreadCount = getUnreadCount(state.notifications);

  return `
    <section aria-label="Notifications">
      <div class="page-header">
        <div>
          <h1 style="display:flex;align-items:center;gap:10px;">
            <span style="color:var(--color-primary);display:inline-flex;">${icon('bell', 26)}</span>
            Notifications
          </h1>
          <p class="page-header-subtitle">
            Stay updated on SkillSwap requests, upcoming study sessions, community replies, and learning milestones.
          </p>
        </div>

        <button type="button" class="btn btn-secondary btn-sm" id="btn-mark-all-read" ${unreadCount === 0 ? 'disabled' : ''}>
          ${icon('check', 15)} Mark All as Read
        </button>
      </div>

      ${
        state.notifications.length === 0
          ? `
        <div class="empty-state">
          <div class="empty-state-icon">${icon('bell', 22)}</div>
          <h3>All caught up</h3>
          <p class="text-sm text-muted">New SkillSwap requests and session reminders will appear here.</p>
        </div>
      `
          : `
        <div class="notif-list">
          ${state.notifications
            .map((n) => {
              const iconName =
                n.type === 'request'
                  ? 'repeat'
                  : n.type === 'session'
                    ? 'calendar'
                    : n.type === 'comment'
                      ? 'message-square'
                      : n.type === 'accepted'
                        ? 'check-circle'
                        : 'bell';
              return `
                <article class="notif-item ${n.read ? '' : 'unread'}">
                  <div style="display:flex;gap:14px;align-items:flex-start;min-width:0;">
                    <div class="session-icon-box session-icon-box--${n.type === 'session' ? 'purple' : n.type === 'accepted' ? 'green' : 'blue'}">
                      ${icon(iconName, 18)}
                    </div>
                    <div style="min-width:0;">
                      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                        <strong>${escapeHtml(n.title)}</strong>
                        ${!n.read ? `<span class="status-label status-label--teal">Unread</span>` : ''}
                      </div>
                      <p class="text-sm text-muted" style="margin-top:3px;">${escapeHtml(n.message)}</p>
                      <span class="text-xs text-muted">${escapeHtml(n.time)}</span>
                    </div>
                  </div>

                  <div style="display:flex;gap:8px;flex-shrink:0;flex-wrap:wrap;">
                    <button type="button" class="btn btn-secondary btn-sm" data-open-notif="${escapeHtml(n.id)}" data-target="${escapeHtml(n.targetRoute)}">
                      Open
                    </button>
                    ${
                      !n.read
                        ? `<button type="button" class="btn btn-ghost btn-sm" data-mark-read="${escapeHtml(n.id)}">Mark read</button>`
                        : ''
                    }
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `
      }
    </section>
  `;
}

export function bindNotificationsEvents(root) {
  root.querySelector('#btn-mark-all-read')?.addEventListener('click', () => {
    actions.markAllNotificationsRead();
    showToast('All notifications marked as read.', 'success');
  });

  root.querySelectorAll('[data-mark-read]').forEach((btn) => {
    btn.addEventListener('click', () => actions.markNotificationRead(btn.dataset.markRead));
  });

  root.querySelectorAll('[data-open-notif]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.markNotificationRead(btn.dataset.openNotif);
      actions.setRoute(btn.dataset.target || 'dashboard');
    });
  });
}
