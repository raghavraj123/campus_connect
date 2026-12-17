import { formatTimeRange } from '../utils/dateFormatter';
import Button from './Button';
import { AlertTriangleIcon } from './Icons';
import Modal from './Modal';

export default function ClashWarning({
  isOpen,
  conflicts = [],
  targetEvent,
  loading = false,
  onCancel,
  onProceed,
}) {
  return (
    <Modal
      isOpen={isOpen}
      title="Schedule Conflict Detected"
      onClose={onCancel}
      footer={
        <>
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            Cancel Registration
          </Button>
          <Button variant="primary" onClick={onProceed} disabled={loading}>
            {loading ? 'Registering...' : 'Acknowledge & Register Anyway'}
          </Button>
        </>
      }
    >
      <div className="alert alert-warning" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.7rem', alignItems: 'flex-start' }}>
          <AlertTriangleIcon size={22} />
          <div>
            <strong>Timing overlap found!</strong>
            <p style={{ marginTop: '0.25rem', fontSize: '0.88rem' }}>
              <strong>{targetEvent?.title}</strong> overlaps with {conflicts.length} event
              {conflicts.length > 1 ? 's' : ''} already on your schedule:
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {conflicts.map((conflict) => (
          <div
            key={conflict.eventId || conflict._id}
            style={{
              padding: '0.85rem 1rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              background: 'var(--color-bg)',
            }}
          >
            <div style={{ fontWeight: 600 }}>{conflict.title}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>
              {formatTimeRange(conflict.startTime, conflict.endTime)}
            </div>
            {conflict.venue && (
              <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                Venue: {conflict.venue}
              </div>
            )}
          </div>
        ))}
      </div>
    </Modal>
  );
}

