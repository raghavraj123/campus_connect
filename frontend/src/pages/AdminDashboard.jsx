import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardSidebar from '../components/DashboardSidebar';
import ErrorMessage from '../components/ErrorMessage';
import { AwardIcon, CalendarIcon, CheckCircleIcon, SparklesIcon, UsersIcon } from '../components/Icons';
import LoadingSpinner from '../components/LoadingSpinner';
import ProgressBar from '../components/ProgressBar';
import StatsCard from '../components/StatsCard';
import { api } from '../services/api';
import { formatDate } from '../utils/dateFormatter';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    async function loadAdmin() {
      try {
        setLoading(true);
        setError('');
        const res = await api.getAdminStats();
        if (!ignore) setData(res);
      } catch (err) {
        if (!ignore) setError(err.message || 'Failed to load admin overview.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadAdmin();
    return () => {
      ignore = true;
    };
  }, []);

  const stats = data?.stats || {};
  const categoryStats = data?.categoryStats || [];
  const maxCategoryCount = Math.max(1, ...categoryStats.map((c) => c.count));

  return (
    <div className="admin-layout">
      <DashboardSidebar />

      <div className="admin-main">
        <div className="page-header-row" style={{ marginBottom: '1.75rem' }}>
          <div>
            <h1 className="page-title">Admin Dashboard</h1>
            <p className="page-subtitle">
              Monitor campus events, student registrations, and verified attendance.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <Link to="/admin/events/create" className="btn btn-primary btn-sm">
              + Create Event
            </Link>
            <Link to="/admin/events" className="btn btn-outline btn-sm">
              Manage Events
            </Link>
          </div>
        </div>

        <ErrorMessage message={error} onDismiss={() => setError('')} />

        {loading ? (
          <LoadingSpinner text="Loading organizer analytics..." />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="grid-3">
              <StatsCard
                label="Total Events"
                value={stats.totalEvents ?? 0}
                icon={<CalendarIcon size={22} />}
              />
              <StatsCard
                label="Upcoming Events"
                value={stats.upcomingEvents ?? 0}
                icon={<SparklesIcon size={22} />}
              />
              <StatsCard
                label="Completed Events"
                value={stats.completedEvents ?? 0}
                icon={<CheckCircleIcon size={22} />}
              />
              <StatsCard
                label="Total Registrations"
                value={stats.totalRegistrations ?? 0}
                icon={<UsersIcon size={22} />}
              />
              <StatsCard
                label="Total Students"
                value={stats.totalStudents ?? 0}
                icon={<UsersIcon size={22} />}
              />
              <StatsCard
                label="Confirmed Attendance"
                value={stats.confirmedAttendance ?? 0}
                icon={<AwardIcon size={22} />}
              />
            </div>

            <div className="grid-2">
              <div className="card">
                <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>
                  Category-Wise Event Distribution
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {categoryStats.map((item) => (
                    <ProgressBar
                      key={item.category}
                      value={item.count}
                      max={maxCategoryCount}
                      labelLeft={item.category}
                      labelRight={`${item.count} event${item.count === 1 ? '' : 's'}`}
                    />
                  ))}
                </div>
              </div>

              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h2 style={{ fontSize: '1.15rem' }}>Upcoming Events</h2>
                  <Link to="/admin/events" style={{ color: 'var(--color-primary)', fontSize: '0.88rem', fontWeight: 600 }}>
                    View All
                  </Link>
                </div>
                {(data?.upcomingEvents || []).length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {data.upcomingEvents.map((ev) => (
                      <div
                        key={ev._id}
                        style={{
                          padding: '0.75rem',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '0.75rem',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600 }}>{ev.title}</div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                            {formatDate(ev.startTime)} • {ev.registeredCount}/{ev.maxParticipants} seats
                          </div>
                        </div>
                        <Link
                          to={`/admin/events/${ev._id}/participants`}
                          className="btn btn-outline btn-sm"
                        >
                          Participants
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--color-text-muted)' }}>No upcoming events.</p>
                )}
              </div>
            </div>

            {/* Recent Events Table */}
            <section>
              <h2 style={{ fontSize: '1.2rem', marginBottom: '0.9rem' }}>Recent Events</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Category</th>
                      <th>Date</th>
                      <th>Registered</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.recentEvents || []).map((ev) => (
                      <tr key={ev._id}>
                        <td style={{ fontWeight: 600 }}>{ev.title}</td>
                        <td>{ev.category}</td>
                        <td>{formatDate(ev.startTime)}</td>
                        <td>
                          {ev.registeredCount} / {ev.maxParticipants}
                        </td>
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
                            <Link to={`/admin/events/${ev._id}/edit`} className="btn btn-outline btn-sm">
                              Edit
                            </Link>
                            <Link
                              to={`/admin/events/${ev._id}/participants`}
                              className="btn btn-secondary btn-sm"
                            >
                              Attendance
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Recent Registrations */}
            <section>
              <h2 style={{ fontSize: '1.2rem', marginBottom: '0.9rem' }}>Recent Registrations</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Roll No.</th>
                      <th>Event</th>
                      <th>Registered On</th>
                      <th>Attendance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.recentRegistrations || []).map((reg) => (
                      <tr key={reg._id}>
                        <td>{reg.userId?.name || 'Student'}</td>
                        <td>{reg.userId?.rollNumber || '—'}</td>
                        <td>{reg.eventId?.title || 'Event'}</td>
                        <td>{formatDate(reg.registrationDate)}</td>
                        <td>
                          <span
                            className={`chip ${
                              reg.attendanceStatus === 'present'
                                ? 'chip-success'
                                : reg.attendanceStatus === 'absent'
                                ? 'chip-error'
                                : 'chip-warning'
                            }`}
                          >
                            {reg.attendanceStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

