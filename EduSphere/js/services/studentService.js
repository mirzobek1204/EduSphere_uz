import { calculateMatch } from './matchingService.js';

export function filterAndSortStudents(currentUser, students, filters = {}, weights) {
  const {
    search = '',
    subject = 'All',
    university = 'All',
    proficiency = 'All',
    sortBy = 'compatibility',
  } = filters;

  const query = search.trim().toLowerCase();

  const enriched = students
    .filter((s) => s.id !== currentUser.id)
    .map((student) => ({
      student,
      match: calculateMatch(currentUser, student, weights),
    }))
    .filter(({ student }) => {
      if (university !== 'All' && student.university !== university) {
        return false;
      }
      if (proficiency !== 'All' && student.proficiency !== proficiency) {
        return false;
      }
      if (subject !== 'All') {
        const subLower = subject.toLowerCase();
        const hasSkill =
          student.canTeach.some((sk) => sk.toLowerCase().includes(subLower) || subLower.includes(sk.toLowerCase())) ||
          student.wantsToLearn.some((sk) => sk.toLowerCase().includes(subLower) || subLower.includes(sk.toLowerCase()));
        if (!hasSkill) return false;
      }
      if (query) {
        const haystack = [
          student.name,
          student.major,
          student.university,
          ...student.canTeach,
          ...student.wantsToLearn,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

  if (sortBy === 'name') {
    enriched.sort((a, b) => a.student.name.localeCompare(b.student.name));
  } else {
    enriched.sort((a, b) => b.match.percentage - a.match.percentage);
  }

  return enriched;
}

export function getStudentById(students, id) {
  return students.find((s) => s.id === id) || null;
}
