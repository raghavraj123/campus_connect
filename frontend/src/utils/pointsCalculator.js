export const POINTS_BY_CATEGORY = {
  Seminar: 10,
  Workshop: 20,
  Cultural: 20,
  Sports: 20,
  Technical: 30,
  'Creative Arts': 20,
  Career: 20,
  'Club Activity': 10,
  Hackathon: 50,
};

export const ACHIEVEMENT_LEVELS = [
  { name: 'Beginner', minPoints: 0 },
  { name: 'Campus Explorer', minPoints: 50 },
  { name: 'Active Participant', minPoints: 100 },
  { name: 'Event Master', minPoints: 250 },
  { name: 'Campus Champion', minPoints: 500 },
];

export const EVENT_CATEGORIES = [
  'Technical',
  'Hackathon',
  'Workshop',
  'Cultural',
  'Sports',
  'Seminar',
  'Creative Arts',
  'Career',
  'Club Activity',
];

export const STUDENT_INTERESTS = [
  'Technology',
  'Coding',
  'Sports',
  'Music',
  'Dance',
  'Photography',
  'Entrepreneurship',
  'Creative arts',
  'Career development',
];

export function getPointsForCategory(category) {
  return POINTS_BY_CATEGORY[category] || 10;
}

export function calculateLevelInfo(totalPoints = 0) {
  const safePoints = Math.max(0, Number(totalPoints) || 0);
  let currentLevel = ACHIEVEMENT_LEVELS[0];
  let nextLevel = ACHIEVEMENT_LEVELS[1] || null;

  for (let i = 0; i < ACHIEVEMENT_LEVELS.length; i += 1) {
    if (safePoints >= ACHIEVEMENT_LEVELS[i].minPoints) {
      currentLevel = ACHIEVEMENT_LEVELS[i];
      nextLevel = ACHIEVEMENT_LEVELS[i + 1] || null;
    }
  }

  if (!nextLevel) {
    return {
      currentLevel: currentLevel.name,
      nextLevel: null,
      nextLevelPoints: currentLevel.minPoints,
      pointsToNext: 0,
      progressPercent: 100,
    };
  }

  const span = nextLevel.minPoints - currentLevel.minPoints;
  const gained = safePoints - currentLevel.minPoints;
  const progressPercent = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));

  return {
    currentLevel: currentLevel.name,
    nextLevel: nextLevel.name,
    nextLevelPoints: nextLevel.minPoints,
    pointsToNext: Math.max(0, nextLevel.minPoints - safePoints),
    progressPercent,
  };
}

