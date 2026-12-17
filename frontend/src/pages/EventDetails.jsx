import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button';
import ClashWarning from '../components/ClashWarning';
import ConfirmDialog from '../components/ConfirmDialog';
import ErrorMessage from '../components/ErrorMessage';
import EventGrid from '../components/EventGrid';
import { BookmarkIcon, CalendarIcon, MapPinIcon, UsersIcon } from '../components/Icons';
import LoadingSpinner from '../components/LoadingSpinner';
import SeatAvailability from '../components/SeatAvailability';
import SuccessMessage from '../components/SuccessMessage';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatDateTime, formatTimeRange } from '../utils/dateFormatter';
import { getPointsForCategory } from '../utils/pointsCalculator';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, toggleSavedEvent } = useAuth();

  const [event, setEvent] = useState(null);
  const [relatedEvents, setRelatedEvents] = useState([]);
  const [userRegistration, setUserRegistration] = useState(null);
  const [imgSrc, setImgSrc] = useState('/images/event-fallback.svg');

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [clashModalOpen, setClashModalOpen] = useState(false);
  const [conflicts, setConflicts] = useState([]);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  const loadDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.getEventById(id);
      setEvent(data.event);
      setImgSrc(data.event?.image || '/images/event-fallback.svg');
      setRelatedEvents(data.relatedEvents || []);
      setUserRegistration(data.userRegistration || null);
    } catch (err) {
      setError(err.message || 'Unable to load event details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const isSaved = (user?.savedEvents || []).some(
    (savedId) => String(savedId) === String(event?._id)
  );

  const handleBookmarkToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const savedNow = await toggleSavedEvent(event._id);
      setSuccess(savedNow ? 'Event added to your Saved Events.' : 'Event removed from bookmarks.');
    } catch (err) {
      setError(err.message || 'Could not update bookmark.');
    }
  };

  const completeRegistration = async (acknowledgeClash = false) => {
    try {
      setActionLoading(true);
      setError('');
      const res = await api.registerForEvent(event._id, acknowledgeClash);
      setUserRegistration(res.registration);
      if (res.event) {
        setEvent(res.event);
      }
      setClashModalOpen(false);
      setSuccess(res.message || 'Successfully registered for this event!');
    } catch (err) {
      if (err.status === 409 && err.data?.clashDetected) {
        setConflicts(err.data.conflicts || []);
        setClashModalOpen(true);
      } else {
        setError(err.message || 'Registration failed.');
        setClashModalOpen(false);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleRegisterClick = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/events/${id}` } });
      return;
    }

    try {
      setActionLoading(true);
      setError('');
      setSuccess('');
      const clashCheck = await api.checkClash(event._id);
      if (clashCheck.hasClash && clashCheck.conflicts?.length > 0) {
        setConflicts(clashCheck.conflicts);
        setClashModalOpen(true);
        setActionLoading(false);
        return;
      }
      await completeRegistration(false);
    } catch (err) {
      setError(err.message || 'Unable to verify schedule.');
      setActionLoading(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!userRegistration) return;
    try {
      setActionLoading(true);
      setError('');
      const res = await api.cancelRegistration(userRegistration._id);
      setUserRegistration(res.registration);
      setCancelDialogOpen(false);
      setSuccess('Your registration has been cancelled and your seat was released.');
      await loadDetails();
    } catch (err) {
      setError(err.message || 'Failed to cancel registration.');
      setCancelDialogOpen(false);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container section">
        <LoadingSpinner text="Loading event details..." />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container section">
        <ErrorMessage message={error || 'Event not found.'} />
        <Link to="/events" className="btn btn-primary">
          Back to Explore Events
        </Link>
      </div>
    );
  }

  const isRegistered = userRegistration?.registrationStatus === 'registered';
  const seatInfo = event.seatInfo || {};
  const isDisabled =
    isRegistered ||
    seatInfo.isFull ||
    seatInfo.isClosed ||
    event.status === 'cancelled';

  let disabledReason = '';
  if (event.status === 'cancelled') {
    disabledReason = 'This event has been cancelled.';
  } else if (seatInfo.eventEnded || event.status === 'completed') {
    disabledReason = 'This event has already ended.';
  } else if (seatInfo.eventStarted) {
    disabledReason = 'Registration closed because the event has started.';
  } else if (seatInfo.deadlinePassed) {
    disabledReason = 'The registration deadline has passed.';
  } else if (seatInfo.isFull) {
    disabledReason = 'All seats for this event are currently filled.';
  }

  const canCancel = isRegistered && !seatInfo.eventStarted && event.status !== 'cancelled';

  return (
    <div className="container section-sm">
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/events" style={{ color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.92rem' }}>
          ← Back to Explore Events
        </Link>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError('')} />
      <SuccessMessage message={success} onDismiss={() => setSuccess('')} />

      <div className="event-details-layout">
        <div>
          <div className="event-banner-wrap">
            <img
              src={imgSrc}
              alt={event.title}
              className="event-banner-img"
              onError={() => setImgSrc('/images/event-fallback.svg')}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            <span className="chip chip-primary">{event.category}</span>
            <span className="chip chip-secondary">
              +{getPointsForCategory(event.category)} Passport Points
            </span>
            {event.featured && <span className="chip chip-warning">Featured</span>}
            {event.status === 'cancelled' && <span className="chip chip-error">Cancelled</span>}
          </div>

          <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.35rem)', marginBottom: '0.75rem' }}>
            {event.title}
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '1.05rem', marginBottom: '1.5rem' }}>
            {event.shortDescription}
          </p>

          <div className="event-info-grid">
            <div className="info-tile">
              <div className="info-tile-label">Event Schedule</div>
              <div className="info-tile-value">{formatTimeRange(event.startTime, event.endTime)}</div>
            </div>
            <div className="info-tile">
              <div className="info-tile-label">Venue</div>
              <div className="info-tile-value">{event.venue}</div>
            </div>
            <div className="info-tile">
              <div className="info-tile-label">Organizer</div>
              <div className="info-tile-value">
                {event.organizerName} ({event.organizerContact})
              </div>
            </div>
            <div className="info-tile">
              <div className="info-tile-label">Registration Deadline</div>
              <div className="info-tile-value">{formatDateTime(event.registrationDeadline)}</div>
            </div>
            <div className="info-tile">
              <div className="info-tile-label">Eligibility</div>
              <div className="info-tile-value">{event.eligibility || 'Open to all students'}</div>
            </div>
            <div className="info-tile">
              <div className="info-tile-label">Capacity</div>
              <div className="info-tile-value">{event.maxParticipants} Participants Max</div>
            </div>
          </div>

          <div className="card" style={{ marginTop: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>About This Event</h2>
            <p style={{ whiteSpace: 'pre-line', color: 'var(--color-text-muted)' }}>
              {event.description}
            </p>
          </div>
        </div>

        <aside className="card sticky-sidebar-card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Registration &amp; Seats</h2>

          <SeatAvailability event={event} />

          <div
            style={{
              margin: '1.25rem 0',
              padding: '0.9rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              fontSize: '0.9rem',
            }}
          >
            <div className="event-meta-row">
              <CalendarIcon size={16} />
              <span>Starts: {formatDateTime(event.startTime)}</span>
            </div>
            <div className="event-meta-row">
              <MapPinIcon size={16} />
              <span>{event.venue}</span>
            </div>
            <div className="event-meta-row">
              <UsersIcon size={16} />
              <span>
                {event.remainingSeats ?? 0} of {event.maxParticipants} seats available
              </span>
            </div>
          </div>

          {isRegistered && (
            <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
              <div>
                <strong>You are registered!</strong>
                <div style={{ fontSize: '0.84rem', marginTop: '0.2rem' }}>
                  Attendance status: <strong>{userRegistration.attendanceStatus}</strong>
                </div>
              </div>
            </div>
          )}

          {!isRegistered && disabledReason && (
            <div className="alert alert-warning" style={{ marginBottom: '1rem' }}>
              <span>{disabledReason}</span>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {!isRegistered ? (
              <Button
                block
                disabled={isDisabled || actionLoading}
                onClick={handleRegisterClick}
              >
                {actionLoading ? 'Checking Schedule...' : 'Register for Event'}
              </Button>
            ) : (
              canCancel && (
                <Button
                  variant="danger"
                  block
                  disabled={actionLoading}
                  onClick={() => setCancelDialogOpen(true)}
                >
                  Cancel Registration
                </Button>
              )
            )}

            <Button variant="outline" block onClick={handleBookmarkToggle}>
              <BookmarkIcon size={16} filled={isSaved} />
              <span>{isSaved ? 'Bookmarked' : 'Bookmark Event'}</span>
            </Button>
          </div>
        </aside>
      </div>

      {relatedEvents.length > 0 && (
        <section className="section">
          <h2 className="section-title" style={{ marginBottom: '1.25rem' }}>
            Related {event.category} Events
          </h2>
          <EventGrid events={relatedEvents} />
        </section>
      )}

      <ClashWarning
        isOpen={clashModalOpen}
        conflicts={conflicts}
        targetEvent={event}
        loading={actionLoading}
        onCancel={() => setClashModalOpen(false)}
        onProceed={() => completeRegistration(true)}
      />

      <ConfirmDialog
        isOpen={cancelDialogOpen}
        title="Cancel Event Registration?"
        message={`Are you sure you want to cancel your registration for "${event.title}"? Your reserved seat will be released immediately.`}
        confirmLabel="Yes, Cancel Registration"
        loading={actionLoading}
        onConfirm={handleCancelRegistration}
        onCancel={() => setCancelDialogOpen(false)}
      />
    </div>
  );
}

