import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateBadges } from '../src/utils/badgeCalculator.js';
import { eventsOverlap, findClashingEvents } from '../src/utils/clashDetector.js';
import { formatDate, formatTimeRange } from '../src/utils/dateFormatter.js';
import { calculateLevelInfo, getPointsForCategory } from '../src/utils/pointsCalculator.js';

test('Frontend clashDetector matches overlap rules and ignores cancelled registrations', () => {
  assert.equal(
    eventsOverlap('2026-12-20T09:00:00Z', '2026-12-20T11:00:00Z', '2026-12-20T11:00:00Z', '2026-12-20T13:00:00Z'),
    false
  );
  assert.equal(
    eventsOverlap('2026-12-20T09:00:00Z', '2026-12-20T11:00:00Z', '2026-12-20T10:30:00Z', '2026-12-20T12:00:00Z'),
    true
  );

  const conflicts = findClashingEvents(
    { _id: 'ev2', startTime: '2026-12-20T10:30:00Z', endTime: '2026-12-20T12:00:00Z' },
    [
      {
        registrationStatus: 'registered',
        event: {
          _id: 'ev1',
          title: 'CodeFest',
          status: 'published',
          startTime: '2026-12-20T09:00:00Z',
          endTime: '2026-12-20T11:00:00Z',
        },
      },
      {
        registrationStatus: 'cancelled',
        event: {
          _id: 'ev3',
          title: 'Ignored Cancelled',
          status: 'published',
          startTime: '2026-12-20T10:00:00Z',
          endTime: '2026-12-20T12:00:00Z',
        },
      },
    ]
  );

  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].title, 'CodeFest');
});

test('Frontend pointsCalculator & badgeCalculator compute levels and badges', () => {
  assert.equal(getPointsForCategory('Hackathon'), 50);
  assert.equal(getPointsForCategory('Seminar'), 10);

  const level = calculateLevelInfo(120);
  assert.equal(level.currentLevel, 'Active Participant');
  assert.equal(level.nextLevel, 'Event Master');
  assert.equal(level.pointsToNext, 130);

  const badges = calculateBadges([
    { category: 'Workshop' },
    { category: 'Workshop' },
    { category: 'Workshop' },
    { category: 'Workshop' },
    { category: 'Workshop' },
  ]);
  const workshopBadge = badges.find((b) => b.id === 'workshop-warrior');
  assert.equal(workshopBadge.unlocked, true);
});

test('Frontend dateFormatter formats valid dates gracefully', () => {
  assert.notEqual(formatDate('2026-12-20T10:00:00Z'), 'Invalid Date');
  assert.ok(formatTimeRange('2026-12-20T10:00:00Z', '2026-12-20T12:00:00Z').includes('-'));
});

