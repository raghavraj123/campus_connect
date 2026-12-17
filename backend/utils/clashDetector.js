/**
 * Checks whether two time intervals overlap strictly.
 * Events sharing an exact boundary (e.g. 11:00 end and 11:00 start) do NOT overlap.
 */
export function eventsOverlap(startA, endA, startB, endB) {
  const aStart = new Date(startA).getTime();
  const aEnd = new Date(endA).getTime();
  const bStart = new Date(startB).getTime();
  const bEnd = new Date(endB).getTime();

  if ([aStart, aEnd, bStart, bEnd].some((value) => Number.isNaN(value))) {
    return false;
  }

  return aStart < bEnd && aEnd > bStart;
}

/**
 * Finds all active registered events that overlap with targetEvent.
 */
export function findClashingEvents(targetEvent, registrations = []) {
  if (!targetEvent) return [];

  const targetId = String(targetEvent._id || targetEvent.id || '');
  const conflicts = [];

  for (const reg of registrations) {
    if (reg.registrationStatus === 'cancelled') continue;

    const existingEvent = reg.eventId && typeof reg.eventId === 'object' ? reg.eventId : reg;
    if (!existingEvent || !existingEvent.startTime || !existingEvent.endTime) continue;
    if (existingEvent.status === 'cancelled') continue;

    const existingId = String(existingEvent._id || existingEvent.id || '');
    if (targetId && existingId === targetId) continue;

    if (
      eventsOverlap(
        targetEvent.startTime,
        targetEvent.endTime,
        existingEvent.startTime,
        existingEvent.endTime
      )
    ) {
      conflicts.push({
        eventId: existingEvent._id,
        title: existingEvent.title,
        category: existingEvent.category,
        startTime: existingEvent.startTime,
        endTime: existingEvent.endTime,
        venue: existingEvent.venue,
      });
    }
  }

  return conflicts;
}

