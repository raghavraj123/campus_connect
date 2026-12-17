import ProgressBar from './ProgressBar';

export default function SeatAvailability({ event, compact = false }) {
  const seatInfo = event?.seatInfo || {};
  const maxParticipants = seatInfo.maxParticipants ?? event?.maxParticipants ?? 1;
  const registeredCount = seatInfo.registeredCount ?? event?.registeredCount ?? 0;
  const remainingSeats =
    seatInfo.remainingSeats ?? Math.max(0, maxParticipants - registeredCount);
  const occupancy =
    seatInfo.occupancyPercentage ??
    Math.min(100, Math.round((registeredCount / Math.max(1, maxParticipants)) * 100));
  const statusLabel = seatInfo.statusLabel || event?.availabilityStatus || 'Seats Available';

  let chipClass = 'chip-success';
  let barTone = 'success';

  if (statusLabel === 'Sold Out' || statusLabel === 'Cancelled') {
    chipClass = 'chip-error';
    barTone = 'error';
  } else if (statusLabel === 'Almost Full' || statusLabel === 'Filling Fast') {
    chipClass = 'chip-warning';
    barTone = 'warning';
  } else if (statusLabel === 'Registration Closed') {
    chipClass = 'chip-neutral';
    barTone = 'primary';
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
          marginBottom: '0.45rem',
          flexWrap: 'wrap',
        }}
      >
        <span className={`chip ${chipClass}`}>{statusLabel}</span>
        <span style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>
          {remainingSeats} / {maxParticipants} seats left
        </span>
      </div>

      {!compact && (
        <ProgressBar
          value={registeredCount}
          max={maxParticipants}
          labelLeft={`${registeredCount} registered`}
          labelRight={`${occupancy}% full`}
          tone={barTone}
        />
      )}
    </div>
  );
}

