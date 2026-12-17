import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DashboardSidebar from '../components/DashboardSidebar';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import ParticipantTable from '../components/ParticipantTable';
import SearchBar from '../components/SearchBar';
import SuccessMessage from '../components/SuccessMessage';
import { api } from '../services/api';
import { getPointsForCategory } from '../utils/pointsCalculator';

export default function Participants() {
  const { id: routeEventId } = useParams();
  const navigate = useNavigate();

  const [allEvents, setAllEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(routeEventId || '');
  const [eventInfo, setEventInfo] = useState(null);
  const [participants, setParticipants] = useState([]);

  const [search, setSearch] = useState('');
  const [attendanceFilter, setAttendanceFilter] = useState('All');
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingParticipants, setLoadingParticipants] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (routeEventId) {
      setSelectedEventId(routeEventId);
    }
  }, [routeEventId]);

  useEffect(() => {
    let ignore = false;
    async function loadAdminEvents() {
      try {
        setLoadingEvents(true);
        const res = await api.getAdminEvents();
        if (ignore) return;
        const list = res.events || [];
        setAllEvents(list);
        if (!routeEventId && list.length > 0 && !selectedEventId) {
          setSelectedEventId(list[0]._id);
        }
      } catch (err) {
        if (!ignore) setError(err.message || 'Unable to load events list.');
      } finally {
        if (!ignore) setLoadingEvents(false);
      }
    }
    loadAdminEvents();
    return () => {
      ignore = true;
    };
  }, [routeEventId, selectedEventId]);

  const loadParticipants = useCallback(async () => {
    if (!selectedEventId) return;
    try {
      setLoadingParticipants(true);
      setError('');
      const res = await api.getEventParticipants(selectedEventId, {
        search,
        attendanceStatus: attendanceFilter,
      });
      setEventInfo(res.event);
      setParticipants(res.participants || []);
    } catch (err) {
      setError(err.message || 'Failed to load participants.');
    } finally {
      setLoadingParticipants(false);
    }
  }, [selectedEventId, search, attendanceFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadParticipants();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadParticipants]);

  const handleMarkAttendance = async (registrationId, attendanceStatus) => {
    try {
      setUpdatingId(registrationId);
      setError('');
      setSuccess('');
      const res = await api.markAttendance(registrationId, attendanceStatus);
      setSuccess(res.message);
      await loadParticipants();
    } catch (err) {
      setError(err.message || 'Failed to update attendance.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="admin-layout">
      <DashboardSidebar />

      <div className="admin-main">
        <div className="page-header-row" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1 className="page-title">Participant Management &amp; Attendance</h1>
            <p className="page-subtitle">
              Confirm attendance to automatically award Campus Event Passport points.
            </p>
          </div>
        </div>

        <ErrorMessage message={error} onDismiss={() => setError('')} />
        <SuccessMessage message={success} onDismiss={() => setSuccess('')} />

        <div className="filter-panel">
          <div className="grid-3">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="select-event-participants" className="form-label">
                Select Event
              </label>
              <select
                id="select-event-participants"
                className="form-select"
                value={selectedEventId}
                onChange={(e) => {
                  setSelectedEventId(e.target.value);
                  navigate(`/admin/events/${e.target.value}/participants`);
                }}
              >
                {allEvents.map((ev) => (
                  <option key={ev._id} value={ev._id}>
                    {ev.title} ({ev.registeredCount}/{ev.maxParticipants})
                  </option>
                ))}
              </select>
            </div>

            <SearchBar
              value={search}
              onChange={setSearch}
              label="Search Student"
              placeholder="Name, roll number, email..."
            />

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="attendance-filter" className="form-label">
                Attendance Status
              </label>
              <select
                id="attendance-filter"
                className="form-select"
                value={attendanceFilter}
                onChange={(e) => setAttendanceFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="present">Present</option>
                <option value="absent">Absent</option>
              </select>
            </div>
          </div>
        </div>

        {eventInfo && (
          <div
            className="card"
            style={{
              marginBottom: '1.25rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.15rem' }}>{eventInfo.title}</h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem' }}>
                {eventInfo.category} (+{getPointsForCategory(eventInfo.category)} passport points on
                confirmation) • {eventInfo.venue}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <span className="chip chip-primary">
                {eventInfo.registeredCount} / {eventInfo.maxParticipants} Registered
              </span>
              <span className="chip chip-neutral">{participants.length} Shown</span>
            </div>
          </div>
        )}

        {loadingEvents || loadingParticipants ? (
          <LoadingSpinner text="Loading event participants..." />
        ) : participants.length > 0 ? (
          <ParticipantTable
            participants={participants}
            updatingId={updatingId}
            onMarkAttendance={handleMarkAttendance}
          />
        ) : (
          <EmptyState
            title="No participants found"
            description="No student registrations match the selected event or filters yet."
          />
        )}
      </div>
    </div>
  );
}

