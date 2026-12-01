export function getRequestStatusForStudent(requests = [], currentUserId, targetStudentId) {
  const active = requests.find(
    (r) =>
      r.status !== 'rejected' &&
      r.status !== 'cancelled' &&
      ((r.fromId === currentUserId && r.toId === targetStudentId) ||
        (r.fromId === targetStudentId && r.toId === currentUserId))
  );
  return active || null;
}

export function createLearningRequest({ fromId, toId, teachSubject, learnSubject, message }) {
  return {
    id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    fromId,
    toId,
    teachSubject,
    learnSubject,
    message: message.trim(),
    status: 'pending',
    direction: 'outgoing',
    createdAt: new Date().toISOString(),
  };
}
