import { useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardSidebar from '../components/DashboardSidebar';
import ErrorMessage from '../components/ErrorMessage';
import EventForm from '../components/EventForm';
import SuccessMessage from '../components/SuccessMessage';
import { api } from '../services/api';

export default function CreateEvent() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [createdEventId, setCreatedEventId] = useState('');

  const handleCreate = async (payload) => {
    try {
      setSubmitting(true);
      setError('');
      setSuccess('');
      const res = await api.createEvent(payload);
      setCreatedEventId(res.event?._id || '');
      setSuccess(`Event "${res.event?.title}" created successfully!`);
    } catch (err) {
      setError(err.message || 'Failed to create event.');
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
            <h1 className="page-title">Create New Event</h1>
            <p className="page-subtitle">
              Publish a new campus activity with live seat limits and registration deadlines.
            </p>
          </div>
          <Link to="/admin/events" className="btn btn-outline btn-sm">
            Back to Manage Events
          </Link>
        </div>

        <ErrorMessage message={error} onDismiss={() => setError('')} />
        <SuccessMessage message={success} onDismiss={() => setSuccess('')} />

        {createdEventId && (
          <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to={`/events/${createdEventId}`} className="btn btn-secondary btn-sm">
              View Published Event
            </Link>
            <Link to="/admin/events" className="btn btn-outline btn-sm">
              Go to Manage Events
            </Link>
          </div>
        )}

        <EventForm
          onSubmit={handleCreate}
          submitting={submitting}
          submitLabel="Create Event"
        />
      </div>
    </div>
  );
}

