export function getUnreadCount(notifications = []) {
  return notifications.filter((n) => !n.read).length;
}

export function createNotification({ type = 'info', title, message, targetRoute = 'dashboard' }) {
  return {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    title,
    message,
    time: 'Just now',
    read: false,
    targetRoute,
  };
}
