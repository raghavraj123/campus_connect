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

export const INTEREST_TO_CATEGORIES = {
  Technology: ['Technical', 'Hackathon', 'Workshop'],
  Coding: ['Technical', 'Hackathon', 'Workshop'],
  Sports: ['Sports'],
  Music: ['Cultural', 'Creative Arts'],
  Dance: ['Cultural'],
  Photography: ['Creative Arts', 'Club Activity'],
  Entrepreneurship: ['Seminar', 'Career', 'Hackathon'],
  'Creative arts': ['Creative Arts', 'Cultural'],
  'Career development': ['Career', 'Seminar', 'Workshop'],
};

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
      currentMinPoints: currentLevel.minPoints,
      nextLevel: null,
      nextLevelPoints: currentLevel.minPoints,
      pointsToNext: 0,
      progressPercent: 100,
    };
  }

  const span = nextLevel.minPoints - currentLevel.minPoints;
  const gainedInLevel = safePoints - currentLevel.minPoints;
  const progressPercent = Math.min(100, Math.max(0, Math.round((gainedInLevel / span) * 100)));

  return {
    currentLevel: currentLevel.name,
    currentMinPoints: currentLevel.minPoints,
    nextLevel: nextLevel.name,
    nextLevelPoints: nextLevel.minPoints,
    pointsToNext: Math.max(0, nextLevel.minPoints - safePoints),
    progressPercent,
  };
}

export function calculateBadges(attendedEvents = []) {
  const totalAttended = attendedEvents.length;
  const categoryCounts = {};
  const uniqueCategories = new Set();

  for (const item of attendedEvents) {
    const category = item?.category || item?.eventId?.category;
    if (!category) continue;
    categoryCounts[category] = (categoryCounts[category] || 0) + 1;
    uniqueCategories.add(category);
  }

  const techCount = categoryCounts.Technical || 0;
  const creativeCount = (categoryCounts.Cultural || 0) + (categoryCounts['Creative Arts'] || 0);
  const workshopCount = categoryCounts.Workshop || 0;
  const hackathonCount = categoryCounts.Hackathon || 0;
  const distinctCount = uniqueCategories.size;

  return [
    {
      id: 'first-step',
      name: 'First Step',
      description: 'Attend your first campus event',
      icon: 'sparkles',
      unlocked: totalAttended >= 1,
      current: Math.min(totalAttended, 1),
      target: 1,
    },
    {
      id: 'tech-enthusiast',
      name: 'Tech Enthusiast',
      description: 'Attend 3 Technical events',
      icon: 'cpu',
      unlocked: techCount >= 3,
      current: Math.min(techCount, 3),
      target: 3,
    },
    {
      id: 'creative-star',
      name: 'Creative Star',
      description: 'Attend 3 Cultural or Creative Arts events',
      icon: 'palette',
      unlocked: creativeCount >= 3,
      current: Math.min(creativeCount, 3),
      target: 3,
    },
    {
      id: 'workshop-warrior',
      name: 'Workshop Warrior',
      description: 'Attend 5 Workshops',
      icon: 'wrench',
      unlocked: workshopCount >= 5,
      current: Math.min(workshopCount, 5),
      target: 5,
    },
    {
      id: 'all-rounder',
      name: 'All-Rounder',
      description: 'Attend events from 5 different categories',
      icon: 'compass',
      unlocked: distinctCount >= 5,
      current: Math.min(distinctCount, 5),
      target: 5,
    },
    {
      id: 'hackathon-hero',
      name: 'Hackathon Hero',
      description: 'Attend a Hackathon',
      icon: 'trophy',
      unlocked: hackathonCount >= 1,
      current: Math.min(hackathonCount, 1),
      target: 1,
    },
  ];
}

export function getCategoriesForInterests(interests = []) {
  const matched = new Set();
  for (const interest of interests) {
    const categories = INTEREST_TO_CATEGORIES[interest];
    if (Array.isArray(categories)) {
      categories.forEach((cat) => matched.add(cat));
    }
  }
  return Array.from(matched);
}

