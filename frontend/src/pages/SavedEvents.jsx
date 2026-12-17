import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import EventGrid from '../components/EventGrid';
import LoadingSpinner from '../components/LoadingSpinner';
import SuccessMessage from '../components/SuccessMessage';
import { api } from '../services/api';

export default function SavedEvents() {
  const [events, setEvents] = useState([]);
  const [registrationsMap, setRegistrationsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadSaved = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [savedRes, regsRes] = await Promise.all([
        api.getSavedEvents(),
        api.getMyRegistrations(),
      ]);
      setEvents(savedRes.events || []);
      const map = {};
      (regsRes.registrations || []).forEach((r) => {
        const evId = r.eventId?._id || r.eventId;
        if (evId) map[evId] = r.registrationStatus;
      });
      setRegistrationsMap(map);
    } catch (err) {
      setError(err.message || 'Failed to load saved events.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const handleBookmarkChange = (eventId, isSavedNow) => {
    if (!isSavedNow) {
      setEvents((prev) => prev.filter((ev) => ev._id !== eventId));
      setSuccess('Removed event from Saved Events.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="container page-header-row">
          <div>
            <h1 className="page-title">Saved Events</h1>
            <p className="page-subtitle">
              Events you bookmarked to review and register for later.
            </p>
          </div>
          <Link to="/events" className="btn btn-primary btn-sm">
            Explore More Events
          </Link>
        </div>
      </div>

      <div className="container">
        <ErrorMessage message={error} onDismiss={() => setError('')} />
        <SuccessMessage message={success} onDismiss={() => setSuccess('')} />

        {loading ? (
          <LoadingSpinner text="Loading your bookmarked events..." />
        ) : events.length > 0 ? (
          <EventGrid
            events={events}
            registrationsMap={registrationsMap}
            onBookmarkChange={handleBookmarkChange}
          />
        ) : (
          <EmptyState
            title="No saved events yet"
            description="Bookmark interesting events while browsing so you can quickly compare schedules and register later."
            action={
              <Link to="/events" className="btn btn-primary">
                Return to Event Discovery
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
}

