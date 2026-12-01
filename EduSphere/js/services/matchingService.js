import { getSubjectCategory } from '../data/subjects.js';

export const DEFAULT_MATCH_WEIGHTS = {
  complementarySkills: 0.30,
  subjectCompatibility: 0.20,
  proficiencyCompatibility: 0.15,
  languageCompatibility: 0.10,
  availabilityOverlap: 0.15,
  learningPreference: 0.10,
};

const PROFICIENCY_RANK = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

function normalizeToken(value) {
  return String(value || '').trim().toLowerCase();
}

function skillsMatch(a, b) {
  const na = normalizeToken(a);
  const nb = normalizeToken(b);
  if (!na || !nb) return false;
  return na === nb || na.includes(nb) || nb.includes(na);
}

function findMatchingPairs(teachList = [], learnList = []) {
  const matched = [];
  for (const teach of teachList) {
    for (const learn of learnList) {
      if (skillsMatch(teach, learn)) {
        matched.push({ teach, learn });
        break;
      }
    }
  }
  return matched;
}

function computeComplementaryScore(currentUser, candidate) {
  const theyTeachMe = findMatchingPairs(candidate.canTeach, currentUser.wantsToLearn);
  const iTeachThem = findMatchingPairs(currentUser.canTeach, candidate.wantsToLearn);

  const forwardRatio = currentUser.wantsToLearn?.length
    ? Math.min(1, theyTeachMe.length / Math.min(2, currentUser.wantsToLearn.length))
    : 0;
  const reverseRatio = currentUser.canTeach?.length
    ? Math.min(1, iTeachThem.length / Math.min(2, currentUser.canTeach.length))
    : 0;

  let score = 0;
  if (theyTeachMe.length > 0 && iTeachThem.length > 0) {
    // True two-way SkillSwap bonus
    score = 0.65 + 0.35 * ((forwardRatio + reverseRatio) / 2);
  } else if (theyTeachMe.length > 0 || iTeachThem.length > 0) {
    score = 0.45 * Math.max(forwardRatio, reverseRatio);
  }

  return {
    score: Math.min(1, score),
    theyTeachMe: theyTeachMe.map((m) => m.teach),
    iTeachThem: iTeachThem.map((m) => m.teach),
  };
}

function computeSubjectCategoryScore(currentUser, candidate) {
  const myCats = new Set([
    ...(currentUser.canTeach || []).map(getSubjectCategory),
    ...(currentUser.wantsToLearn || []).map(getSubjectCategory),
  ]);
  const candCats = new Set([
    ...(candidate.canTeach || []).map(getSubjectCategory),
    ...(candidate.wantsToLearn || []).map(getSubjectCategory),
  ]);
  if (myCats.size === 0 || candCats.size === 0) return 0;
  let overlap = 0;
  myCats.forEach((c) => {
    if (candCats.has(c)) overlap += 1;
  });
  const union = new Set([...myCats, ...candCats]).size;
  return union ? overlap / union : 0;
}

function computeProficiencyScore(currentUser, candidate) {
  const myRank = PROFICIENCY_RANK[currentUser.proficiency] || 2;
  const candRank = PROFICIENCY_RANK[candidate.proficiency] || 2;
  const diff = Math.abs(myRank - candRank);
  // Same or 1 tier apart is ideal for peer learning
  if (diff === 0) return 0.95;
  if (diff === 1) return 1.0;
  return 0.55;
}

function computeLanguageScore(currentUser, candidate) {
  const myLangs = (currentUser.languages || []).map(normalizeToken);
  const candLangs = (candidate.languages || []).map(normalizeToken);
  const shared = (candidate.languages || []).filter((lang) =>
    myLangs.includes(normalizeToken(lang))
  );
  if (shared.length === 0) return { score: 0, shared: [] };
  const ratio = Math.min(1, 0.7 + 0.3 * (shared.length / Math.max(1, Math.min(myLangs.length, candLangs.length))));
  return { score: ratio, shared };
}

function computeAvailabilityScore(currentUser, candidate) {
  const mySlots = currentUser.availability || [];
  const candSlots = candidate.availability || [];
  const sharedSlots = candSlots.filter((slot) => mySlots.includes(slot));
  if (sharedSlots.length === 0) return { score: 0, sharedSlots: [] };
  const score = Math.min(1, 0.65 + 0.35 * (sharedSlots.length / Math.min(2, Math.max(1, mySlots.length))));
  return { score, sharedSlots };
}

function computePreferenceScore(currentUser, candidate) {
  if (!currentUser.learningPreference || !candidate.learningPreference) return 0.5;
  if (normalizeToken(currentUser.learningPreference) === normalizeToken(candidate.learningPreference)) {
    return 1.0;
  }
  const complementaryPairs = [
    ['pair programming', 'problem solving'],
    ['visual diagrams', 'structured exercises'],
  ];
  const a = normalizeToken(currentUser.learningPreference);
  const b = normalizeToken(candidate.learningPreference);
  const isAdjacent = complementaryPairs.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
  return isAdjacent ? 0.75 : 0.45;
}

export function buildMatchExplanation(candidate, details) {
  const firstName = candidate.name.split(' ')[0];
  const { theyTeachMe, iTeachThem, sharedSlots, sharedLanguages } = details;

  const parts = [];
  if (theyTeachMe.length > 0 && iTeachThem.length > 0) {
    parts.push(
      `${firstName} can teach ${theyTeachMe[0]} and wants to learn ${iTeachThem[0]}. You can teach ${iTeachThem[0]} and want to learn ${theyTeachMe[0]}.`
    );
  } else if (theyTeachMe.length > 0) {
    parts.push(`${firstName} can help you with ${theyTeachMe.join(', ')}.`);
  } else if (iTeachThem.length > 0) {
    parts.push(`${firstName} is looking to learn ${iTeachThem.join(', ')}, which matches your teaching skills.`);
  } else {
    parts.push(`${firstName} studies ${candidate.major} at ${candidate.university} with overlapping academic interests.`);
  }

  if (sharedSlots.length > 0) {
    parts.push(`Shared availability: ${sharedSlots[0]}.`);
  } else if (sharedLanguages.length > 0) {
    parts.push(`Common language: ${sharedLanguages.join(', ')}.`);
  }

  return parts.join(' ');
}

export function calculateMatch(currentUser, candidate, weights = DEFAULT_MATCH_WEIGHTS) {
  const weightSum = Object.values(weights).reduce((acc, v) => acc + v, 0) || 1;
  const normalizedWeights = {
    complementarySkills: (weights.complementarySkills ?? 0.3) / weightSum,
    subjectCompatibility: (weights.subjectCompatibility ?? 0.2) / weightSum,
    proficiencyCompatibility: (weights.proficiencyCompatibility ?? 0.15) / weightSum,
    languageCompatibility: (weights.languageCompatibility ?? 0.1) / weightSum,
    availabilityOverlap: (weights.availabilityOverlap ?? 0.15) / weightSum,
    learningPreference: (weights.learningPreference ?? 0.1) / weightSum,
  };

  const complementary = computeComplementaryScore(currentUser, candidate);
  const subjectScore = computeSubjectCategoryScore(currentUser, candidate);
  const proficiencyScore = computeProficiencyScore(currentUser, candidate);
  const language = computeLanguageScore(currentUser, candidate);
  const availability = computeAvailabilityScore(currentUser, candidate);
  const preferenceScore = computePreferenceScore(currentUser, candidate);

  const weightedTotal =
    complementary.score * normalizedWeights.complementarySkills +
    subjectScore * normalizedWeights.subjectCompatibility +
    proficiencyScore * normalizedWeights.proficiencyCompatibility +
    language.score * normalizedWeights.languageCompatibility +
    availability.score * normalizedWeights.availabilityOverlap +
    preferenceScore * normalizedWeights.learningPreference;

  const percentage = Math.max(0, Math.min(99, Math.round(weightedTotal * 100)));

  const breakdown = {
    complementarySkills: Math.round(complementary.score * 100),
    subjectCompatibility: Math.round(subjectScore * 100),
    proficiencyCompatibility: Math.round(proficiencyScore * 100),
    languageCompatibility: Math.round(language.score * 100),
    availabilityOverlap: Math.round(availability.score * 100),
    learningPreference: Math.round(preferenceScore * 100),
  };

  const explanation = buildMatchExplanation(candidate, {
    theyTeachMe: complementary.theyTeachMe,
    iTeachThem: complementary.iTeachThem,
    sharedSlots: availability.sharedSlots,
    sharedLanguages: language.shared,
  });

  return {
    percentage,
    breakdown,
    theyTeachMe: complementary.theyTeachMe,
    iTeachThem: complementary.iTeachThem,
    sharedSlots: availability.sharedSlots,
    sharedLanguages: language.shared,
    explanation,
  };
}

export function rankMatches(currentUser, students, weights = DEFAULT_MATCH_WEIGHTS) {
  return students
    .filter((s) => s.id !== currentUser.id)
    .map((student) => ({
      student,
      match: calculateMatch(currentUser, student, weights),
    }))
    .sort((a, b) => b.match.percentage - a.match.percentage);
}
