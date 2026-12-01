export function createStudySession({ partnerId, partnerName, title, subject, dateLabel, mode, notes }) {
  const accents = ['purple', 'blue', 'green'];
  const accent = accents[Math.floor(Math.random() * accents.length)];
  return {
    id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    partnerId,
    partnerName,
    title: title.trim(),
    subject,
    dateLabel: dateLabel.trim(),
    mode: mode.trim() || 'AKHU Library Study Room',
    status: 'upcoming',
    accent,
    notes: notes.trim(),
  };
}
