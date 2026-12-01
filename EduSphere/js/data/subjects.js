export const UNIVERSITIES = [
  {
    id: 'akhu',
    abbr: 'AKHU',
    name: 'Al-Khwarizmi University',
    country: 'Uzbekistan',
    isPrimary: true,
  },
];

export const SUBJECT_CATEGORIES = [
  {
    id: 'mathematics',
    name: 'Mathematics',
    subjects: [
      'Calculus I & II',
      'Linear Algebra',
      'Discrete Mathematics',
      'Probability and Statistics',
      'Differential Equations',
    ],
  },
  {
    id: 'computer-science',
    name: 'Computer Science',
    subjects: [
      'Programming Fundamentals',
      'Python',
      'Data Structures and Algorithms',
      'Object-Oriented Programming',
      'Database Systems',
      'C++',
      'Computer Networks',
      'Operating Systems',
    ],
  },
  {
    id: 'artificial-intelligence',
    name: 'Artificial Intelligence',
    subjects: [
      'Introduction to Artificial Intelligence',
      'Machine Learning',
      'Deep Learning',
      'Neural Networks',
      'Natural Language Processing',
      'Computer Vision',
    ],
  },
  {
    id: 'other',
    name: 'General Academic',
    subjects: [
      'English Language',
      'Academic Writing',
      'Physics',
      'Digital Logic',
    ],
  },
];

export const ALL_SUBJECTS = SUBJECT_CATEGORIES.flatMap((cat) => cat.subjects);

export const MAJORS = [
  'Artificial Intelligence',
  'Computer Science',
  'Data Science',
  'Software Engineering',
  'Applied Mathematics',
];

export const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const LANGUAGES = ['English', 'Uzbek', 'Russian'];

export const AVAILABILITY_SLOTS = [
  'Mon Evening (17:00–19:00)',
  'Tue Afternoon (14:00–16:00)',
  'Wed Evening (18:00–20:00)',
  'Thu Afternoon (15:00–17:00)',
  'Fri Evening (17:00–19:00)',
  'Sat Morning (10:00–12:00)',
];

export const LEARNING_PREFERENCES = [
  'Pair Programming',
  'Problem Solving',
  'Visual Diagrams',
  'Structured Exercises',
  'Discussion & Q&A',
];

export function getSubjectCategory(subject) {
  const normalized = String(subject || '').toLowerCase();
  for (const cat of SUBJECT_CATEGORIES) {
    if (cat.subjects.some((s) => s.toLowerCase() === normalized || normalized.includes(s.toLowerCase()) || s.toLowerCase().includes(normalized))) {
      return cat.name;
    }
  }
  if (normalized.includes('calc') || normalized.includes('math') || normalized.includes('algebra')) {
    return 'Mathematics';
  }
  if (normalized.includes('python') || normalized.includes('c++') || normalized.includes('data struct')) {
    return 'Computer Science';
  }
  if (normalized.includes('ai') || normalized.includes('machine') || normalized.includes('neural') || normalized.includes('deep')) {
    return 'Artificial Intelligence';
  }
  return 'General Academic';
}
