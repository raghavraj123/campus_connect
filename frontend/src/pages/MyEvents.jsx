import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import SuccessMessage from '../components/SuccessMessage';
import { api } from '../services/api';
import { formatDateTime } from '../utils/dateFormatter';

export default function MyEvents() {
  const [registrations, setRegistrations] = useState([]);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [selectedToCancel, setSelectedToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadRegistrations = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.getMyRegistrations();
      setRegistrations(res.registrations || []);
    } catch (err) {
      setError(err.message || 'Unable to load your registrations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRegistrations();
  }, [loadRegistrations]);

  const handleConfirmCancel = async () => {
    if (!selectedToCancel) return;
    try {
      setCancelling(true);
      setError('');
      await api.cancelRegistration(selectedToCancel._id);
      setSuccess(`Registration for "${selectedToCancel.event?.title}" has been cancelled.`);
      setSelectedToCancel(null);
      await loadRegistrations();
    } catch (err) {
      setError(err.message || 'Could not cancel registration.');
      setSelectedToCancel(null);
    } finally {
      setCancelling(false);
    }
  };

  const now = Date.now();

  const upcomingList = registrations.filter(
    (r) =>
      r.registrationStatus === 'registered' &&
      r.event &&
      r.event.status === 'published' &&
      new Date(r.event.endTime).getTime() >= now
  );

  const completedList = registrations.filter(
    (r) =>
      r.registrationStatus === 'registered' &&
      r.event &&
      (r.event.status === 'completed' || new Date(r.event.endTime).getTime() < now)
  );

  const cancelledList = registrations.filter(
    (r) =>
      r.registrationStatus === 'cancelled' ||
      (r.event && r.event.status === 'cancelled')
  );

  const currentList =
    activeTab === 'upcoming'
      ? upcomingList
      : activeTab === 'completed'
      ? completedList
      : cancelledList;

  return (
    <div>
      <div className="page-header">
        <div className="container page-header-row">
          <div>
            <h1 className="page-title">My Events</h1>
            <p className="page-subtitle">
              Track your upcoming schedule, completed attendances, and cancelled registrations.
            </p>
          </div>
          <Link to="/events" className="btn btn-primary btn-sm">
            Discover More Events
          </Link>
        </div>
      </div>

      <div className="container">
        <ErrorMessage message={error} onDismiss={() => setError('')} />
        <SuccessMessage message={success} onDismiss={() => setSuccess('')} />

        <div className="tabs-bar" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'upcoming'}
            className={`tab-btn ${activeTab === 'upcoming' ? 'active' : ''}`}
            onClick={() => setActiveTab('upcoming')}
          >
            Upcoming ({upcomingList.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'completed'}
            className={`tab-btn ${activeTab === 'completed' ? 'active' : ''}`}
            onClick={() => setActiveTab('completed')}
          >
            Completed ({completedList.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'cancelled'}
            className={`tab-btn ${activeTab === 'cancelled' ? 'active' : ''}`}
            onClick={() => setActiveTab('cancelled')}
          >
            Cancelled ({cancelledList.length})
          </button>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading your event registrations..." />
        ) : currentList.length === 0 ? (
          <EmptyState
            title={`No ${activeTab} events`}
            description={
              activeTab === 'upcoming'
                ? 'You do not have any upcoming event registrations yet.'
                : activeTab === 'completed'
                ? 'Completed events you registered for will appear here.'
                : 'You have no cancelled registrations.'
            }
            action={
              <Link to="/events" className="btn btn-primary">
                Explore Events
              </Link>
            }
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {currentList.map((reg) => {
              const ev = reg.event;
              const eventStarted = ev ? now >= new Date(ev.startTime).getTime() : true;
              const canCancel =
                reg.registrationStatus === 'registered' &&
                ev?.status === 'published' &&
                !eventStarted;

              return (
                <div
                  key={reg._id}
                  className="card"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '1.25rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                      <span className="chip chip-primary">{ev?.category}</span>
                      <span
                        className={`chip ${
                          reg.registrationStatus === 'registered' ? 'chip-success' : 'chip-neutral'
                        }`}
                      >
                        {reg.registrationStatus}
                      </span>
                      {activeTab === 'completed' && (
                        <span
                          className={`chip ${
                            reg.attendanceStatus === 'present'
                              ? 'chip-success'
                              : reg.attendanceStatus === 'absent'
                              ? 'chip-error'
                              : 'chip-warning'
                          }`}
                        >
                          Attendance: {reg.attendanceStatus}
                        </span>
                      )}
                      {reg.pointsAwarded > 0 && (
                        <span className="chip chip-secondary">+{reg.pointsAwarded} pts earned</span>
                      )}
                    </div>

                    <h3 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>{ev?.title}</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                      {formatDateTime(ev?.startTime)} • {ev?.venue}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <Link to={`/events/${ev?._id}`} className="btn btn-outline btn-sm">
                      View Details
                    </Link>
                    {canCancel && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setSelectedToCancel(reg)}
                      >
                        Cancel Registration
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(selectedToCancel)}
        title="Cancel Registration?"
        message={`Cancel your seat for "${selectedToCancel?.event?.title}"? You can re-register later if seats remain open.`}
        confirmLabel="Confirm Cancellation"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setSelectedToCancel(null)}
      />
    </div>
  );
}

