import assert from 'node:assert/strict';
import test from 'node:test';
import { eventsOverlap, findClashingEvents } from '../utils/clashDetector.js';
import {
  calculateBadges,
  calculateLevelInfo,
  getCategoriesForInterests,
  getPointsForCategory,
} from '../utils/passportUtils.js';
import { computeSeatMetrics } from '../utils/seatTracker.js';
import { validateEventPayload, validatePasswordStrength } from '../utils/validators.js';

test('Clash Detector: detects strict overlaps and ignores exact boundaries', () => {
  assert.equal(
    eventsOverlap('2026-12-20T10:00:00Z', '2026-12-20T12:00:00Z', '2026-12-20T11:00:00Z', '2026-12-20T13:00:00Z'),
    true
  );
  // Exact boundary (12:00 end == 12:00 start) must NOT overlap
  assert.equal(
    eventsOverlap('2026-12-20T10:00:00Z', '2026-12-20T12:00:00Z', '2026-12-20T12:00:00Z', '2026-12-20T14:00:00Z'),
    false
  );
  // Different dates must NOT overlap
  assert.equal(
    eventsOverlap('2026-12-20T10:00:00Z', '2026-12-20T12:00:00Z', '2026-12-21T10:00:00Z', '2026-12-21T12:00:00Z'),
    false
  );
});

test('Clash Detector: ignores cancelled registrations and cancelled events', () => {
  const target = {
    _id: 'event-target',
    title: 'Battle of Bands',
    startTime: '2026-12-20T15:00:00Z',
    endTime: '2026-12-20T18:00:00Z',
  };

  const registrations = [
    {
      registrationStatus: 'cancelled',
      eventId: {
        _id: 'event-cancelled-reg',
        title: 'Cancelled Reg Event',
        status: 'published',
        startTime: '2026-12-20T14:00:00Z',
        endTime: '2026-12-20T17:00:00Z',
      },
    },
    {
      registrationStatus: 'registered',
      eventId: {
        _id: 'event-cancelled-ev',
        title: 'Cancelled Event',
        status: 'cancelled',
        startTime: '2026-12-20T14:00:00Z',
        endTime: '2026-12-20T17:00:00Z',
      },
    },
    {
      registrationStatus: 'registered',
      eventId: {
        _id: 'event-active-clash',
        title: 'React Workshop',
        status: 'published',
        startTime: '2026-12-20T14:00:00Z',
        endTime: '2026-12-20T16:30:00Z',
      },
    },
  ];

  const conflicts = findClashingEvents(target, registrations);
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].title, 'React Workshop');
});

test('Passport Points & Levels: calculates points, levels, and badges accurately', () => {
  assert.equal(getPointsForCategory('Seminar'), 10);
  assert.equal(getPointsForCategory('Workshop'), 20);
  assert.equal(getPointsForCategory('Technical'), 30);
  assert.equal(getPointsForCategory('Hackathon'), 50);

  assert.equal(calculateLevelInfo(0).currentLevel, 'Beginner');
  assert.equal(calculateLevelInfo(50).currentLevel, 'Campus Explorer');
  assert.equal(calculateLevelInfo(130).currentLevel, 'Active Participant');
  assert.equal(calculateLevelInfo(250).currentLevel, 'Event Master');
  assert.equal(calculateLevelInfo(520).currentLevel, 'Campus Champion');

  const attended = [
    { category: 'Technical' },
    { category: 'Technical' },
    { category: 'Technical' },
    { category: 'Hackathon' },
    { category: 'Workshop' },
    { category: 'Cultural' },
    { category: 'Sports' },
  ];
  const badges = calculateBadges(attended);
  const badgeMap = Object.fromEntries(badges.map((b) => [b.id, b.unlocked]));

  assert.equal(badgeMap['first-step'], true);
  assert.equal(badgeMap['tech-enthusiast'], true);
  assert.equal(badgeMap['hackathon-hero'], true);
  assert.equal(badgeMap['all-rounder'], true);
  assert.equal(badgeMap['workshop-warrior'], false);
  assert.equal(badgeMap['creative-star'], false);
});

test('Interest Mapping: maps student interests to event categories', () => {
  const categories = getCategoriesForInterests(['Coding', 'Photography']);
  assert.ok(categories.includes('Technical'));
  assert.ok(categories.includes('Hackathon'));
  assert.ok(categories.includes('Creative Arts'));
});

test('Seat Availability Tracker: computes status labels properly', () => {
  const futureStart = new Date(Date.now() + 86400000).toISOString();
  const futureEnd = new Date(Date.now() + 90000000).toISOString();
  const futureDeadline = new Date(Date.now() + 43200000).toISOString();

  const open = computeSeatMetrics({
    maxParticipants: 100,
    registeredCount: 20,
    status: 'published',
    startTime: futureStart,
    endTime: futureEnd,
    registrationDeadline: futureDeadline,
  });
  assert.equal(open.remainingSeats, 80);
  assert.equal(open.statusLabel, 'Seats Available');

  const almostFull = computeSeatMetrics({
    maxParticipants: 20,
    registeredCount: 17,
    status: 'published',
    startTime: futureStart,
    endTime: futureEnd,
    registrationDeadline: futureDeadline,
  });
  assert.equal(almostFull.statusLabel, 'Almost Full');

  const soldOut = computeSeatMetrics({
    maxParticipants: 15,
    registeredCount: 15,
    status: 'published',
    startTime: futureStart,
    endTime: futureEnd,
    registrationDeadline: futureDeadline,
  });
  assert.equal(soldOut.isFull, true);
  assert.equal(soldOut.statusLabel, 'Sold Out');
});

test('Validators: password strength and event payload validation', () => {
  assert.ok(validatePasswordStrength('123'));
  assert.ok(validatePasswordStrength('onlyletters'));
  assert.equal(validatePasswordStrength('Student@123'), null);

  const errors = validateEventPayload(
    {
      title: 'Test Event',
      shortDescription: 'A short valid summary',
      description: 'A longer event description for testing validation.',
      category: 'Technical',
      image: '/images/event-codefest.svg',
      startTime: '2027-01-10T10:00:00Z',
      endTime: '2027-01-10T09:00:00Z', // Invalid: before startTime
      venue: 'Hall A',
      organizerName: 'Club',
      organizerContact: 'club@campus.edu',
      maxParticipants: 10,
      registrationDeadline: '2027-01-10T08:00:00Z',
    },
    { isEdit: true, currentRegisteredCount: 15 }
  );
  assert.ok(errors.some((e) => e.includes('end time')));
  assert.ok(errors.some((e) => e.includes('current active registrations')));
});

