import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import DashboardSidebar from '../components/DashboardSidebar';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import SearchBar from '../components/SearchBar';
import SuccessMessage from '../components/SuccessMessage';
import { api } from '../services/api';
import { formatDate } from '../utils/dateFormatter';
import { EVENT_CATEGORIES } from '../utils/pointsCalculator';

export default function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [dialogState, setDialogState] = useState({ open: false, type: '', event: null });
  const [actionLoading, setActionLoading] = useState(false);

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.getAdminEvents({
        search,
        status: statusFilter,
        category: categoryFilter,
      });
      setEvents(res.events || []);
    } catch (err) {
      setError(err.message || 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadEvents();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadEvents]);

  const handleConfirmAction = async () => {
    const { type, event } = dialogState;
    if (!event) return;

    try {
      setActionLoading(true);
      setError('');
      if (type === 'cancel') {
        const res = await api.updateEventStatus(event._id, 'cancelled');
        setSuccess(res.message || 'Event cancelled.');
      } else if (type === 'delete') {
        const res = await api.deleteEvent(event._id);
        setSuccess(res.message);
      }
      setDialogState({ open: false, type: '', event: null });
      await loadEvents();
    } catch (err) {
      setError(err.message || 'Action failed.');
      setDialogState({ open: false, type: '', event: null });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="admin-layout">
      <DashboardSidebar />

      <div className="admin-main">
        <div className="page-header-row" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1 className="page-title">Manage Events</h1>
            <p className="page-subtitle">
              Edit details, inspect participants, cancel schedules, or delete unused drafts.
            </p>
          </div>
          <Link to="/admin/events/create" className="btn btn-primary btn-sm">
            + Create New Event
          </Link>
        </div>

        <ErrorMessage message={error} onDismiss={() => setError('')} />
        <SuccessMessage message={success} onDismiss={() => setSuccess('')} />

        <div className="filter-panel">
          <div className="grid-3">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search title, venue, or organizer..."
            />

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="admin-cat-filter" className="form-label">
                Category
              </label>
              <select
                id="admin-cat-filter"
                className="form-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="All">All Categories</option>
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="admin-status-filter" className="form-label">
                Status
              </label>
              <select
                id="admin-status-filter"
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="published">Published</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading events table..." />
        ) : events.length === 0 ? (
          <EmptyState
            title="No events found"
            description="Adjust your filters or create a new campus event."
            action={
              <Link to="/admin/events/create" className="btn btn-primary">
                Create Event
              </Link>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Event Title</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Venue</th>
                  <th>Registered</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev._id}>
                    <td style={{ fontWeight: 600 }}>{ev.title}</td>
                    <td>{ev.category}</td>
                    <td>{formatDate(ev.startTime)}</td>
                    <td>{ev.venue}</td>
                    <td>{ev.registeredCount}</td>
                    <td>{ev.maxParticipants}</td>
                    <td>
                      <span
                        className={`chip ${
                          ev.status === 'published'
                            ? 'chip-success'
                            : ev.status === 'cancelled'
                            ? 'chip-error'
                            : 'chip-neutral'
                        }`}
                      >
                        {ev.status}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <Link to={`/events/${ev._id}`} className="btn btn-outline btn-sm">
                          View
                        </Link>
                        <Link
                          to={`/admin/events/${ev._id}/edit`}
                          className="btn btn-secondary btn-sm"
                        >
                          Edit
                        </Link>
                        <Link
                          to={`/admin/events/${ev._id}/participants`}
                          className="btn btn-outline btn-sm"
                        >
                          Participants
                        </Link>
                        {ev.status !== 'cancelled' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setDialogState({ open: true, type: 'cancel', event: ev })
                            }
                          >
                            Cancel
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() =>
                            setDialogState({ open: true, type: 'delete', event: ev })
                          }
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={dialogState.open}
        title={
          dialogState.type === 'cancel' ? 'Cancel Event?' : 'Delete Event?'
        }
        message={
          dialogState.type === 'cancel'
            ? `Are you sure you want to cancel "${dialogState.event?.title}"? Students will see it marked as cancelled.`
            : dialogState.event?.historyCount > 0
            ? `"${dialogState.event?.title}" has existing registration history. Deleting it will automatically cancel and archive the event instead of erasing student records. Continue?`
            : `Are you sure you want to permanently delete "${dialogState.event?.title}"? This action cannot be undone.`
        }
        confirmLabel={dialogState.type === 'cancel' ? 'Cancel Event' : 'Proceed'}
        loading={actionLoading}
        onConfirm={handleConfirmAction}
        onCancel={() => setDialogState({ open: false, type: '', event: null })}
      />
    </div>
  );
}

