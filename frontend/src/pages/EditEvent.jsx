import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DashboardSidebar from '../components/DashboardSidebar';
import ErrorMessage from '../components/ErrorMessage';
import EventForm from '../components/EventForm';
import LoadingSpinner from '../components/LoadingSpinner';
import SuccessMessage from '../components/SuccessMessage';
import { api } from '../services/api';

export default function EditEvent() {
  const { id } = useParams();
  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let ignore = false;
    async function loadEvent() {
      try {
        setLoading(true);
        setError('');
        const res = await api.getEventById(id);
        if (!ignore) setEventData(res.event);
      } catch (err) {
        if (!ignore) setError(err.message || 'Unable to load event for editing.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadEvent();
    return () => {
      ignore = true;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    try {
      setSubmitting(true);
      setError('');
      setSuccess('');
      const res = await api.updateEvent(id, payload);
      setEventData(res.event);
      setSuccess(`Event "${res.event?.title}" updated successfully!`);
    } catch (err) {
      setError(err.message || 'Could not update event.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-layout">
      <DashboardSidebar />

      <div className="admin-main">
        <div className="page-header-row" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1 className="page-title">Edit Event</h1>
            <p className="page-subtitle">
              Update schedule, venue, capacity, or status. Active registrations:{' '}
              <strong>{eventData?.registeredCount ?? 0}</strong>.
            </p>
          </div>
          <Link to="/admin/events" className="btn btn-outline btn-sm">
            Back to Manage Events
          </Link>
        </div>

        <ErrorMessage message={error} onDismiss={() => setError('')} />
        <SuccessMessage message={success} onDismiss={() => setSuccess('')} />

        {loading ? (
          <LoadingSpinner text="Loading event details..." />
        ) : eventData ? (
          <EventForm
            initialData={eventData}
            isEdit
            onSubmit={handleUpdate}
            submitting={submitting}
            submitLabel="Update Event"
          />
        ) : null}
      </div>
    </div>
  );
}

