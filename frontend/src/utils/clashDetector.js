export function eventsOverlap(startA, endA, startB, endB) {
  const aStart = new Date(startA).getTime();
  const aEnd = new Date(endA).getTime();
  const bStart = new Date(startB).getTime();
  const bEnd = new Date(endB).getTime();

  if ([aStart, aEnd, bStart, bEnd].some((v) => Number.isNaN(v))) {
    return false;
  }
  return aStart < bEnd && aEnd > bStart;
}

export function findClashingEvents(targetEvent, registrations = []) {
  if (!targetEvent) return [];
  const targetId = String(targetEvent._id || targetEvent.id || '');

  return registrations
    .filter((reg) => reg.registrationStatus !== 'cancelled')
    .map((reg) => reg.eventId || reg.event || reg)
    .filter(
      (ev) =>
        ev &&
        ev.status !== 'cancelled' &&
        String(ev._id || ev.id || '') !== targetId &&
        eventsOverlap(targetEvent.startTime, targetEvent.endTime, ev.startTime, ev.endTime)
    );
}

