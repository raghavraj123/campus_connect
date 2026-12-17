export function computeSeatMetrics(event, activeCountOverride) {
  const maxParticipants = Math.max(1, Number(event?.maxParticipants) || 1);
  const registeredCount = Math.max(
    0,
    Number(
      activeCountOverride !== undefined ? activeCountOverride : event?.registeredCount ?? 0
    ) || 0
  );
  const remainingSeats = Math.max(0, maxParticipants - registeredCount);
  const occupancyPercentage = Math.min(100, Math.round((registeredCount / maxParticipants) * 100));

  const now = Date.now();
  const deadlinePassed = event?.registrationDeadline
    ? now > new Date(event.registrationDeadline).getTime()
    : false;
  const eventEnded = event?.endTime ? now > new Date(event.endTime).getTime() : false;
  const eventStarted = event?.startTime ? now >= new Date(event.startTime).getTime() : false;

  const isCancelled = event?.status === 'cancelled';
  const isCompleted = event?.status === 'completed' || eventEnded;
  const isFull = remainingSeats === 0;
  const isClosed = isCancelled || isCompleted || deadlinePassed || eventStarted;

  let statusLabel = 'Seats Available';
  if (isCancelled) {
    statusLabel = 'Cancelled';
  } else if (isCompleted || deadlinePassed || eventStarted) {
    statusLabel = 'Registration Closed';
  } else if (isFull) {
    statusLabel = 'Sold Out';
  } else if (occupancyPercentage >= 80 || remainingSeats <= 5) {
    statusLabel = 'Almost Full';
  } else if (occupancyPercentage >= 50) {
    statusLabel = 'Filling Fast';
  }

  return {
    maxParticipants,
    registeredCount,
    remainingSeats,
    occupancyPercentage,
    statusLabel,
    isFull,
    isClosed,
    deadlinePassed,
    eventStarted,
    eventEnded,
  };
}

export function formatEventWithSeats(eventDoc, activeCountOverride) {
  const plain = typeof eventDoc.toObject === 'function' ? eventDoc.toObject() : { ...eventDoc };
  const seatInfo = computeSeatMetrics(plain, activeCountOverride);
  return {
    ...plain,
    registeredCount: seatInfo.registeredCount,
    remainingSeats: seatInfo.remainingSeats,
    occupancyPercentage: seatInfo.occupancyPercentage,
    availabilityStatus: seatInfo.statusLabel,
    seatInfo,
  };
}

