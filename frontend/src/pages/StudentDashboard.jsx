import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BadgeCard from '../components/BadgeCard';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import EventGrid from '../components/EventGrid';
import { AwardIcon, CalendarIcon, CheckCircleIcon, SparklesIcon } from '../components/Icons';
import LoadingSpinner from '../components/LoadingSpinner';
import ProgressBar from '../components/ProgressBar';
import StatsCard from '../components/StatsCard';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatDateTime } from '../utils/dateFormatter';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [passport, setPassport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError('');
        const [regsRes, recsRes, passRes] = await Promise.all([
          api.getMyRegistrations(),
          api.getRecommendations(),
          api.getPassport(),
        ]);
        if (ignore) return;
        setRegistrations(regsRes.registrations || []);
        setRecommendations(recsRes.recommendations || []);
        setPassport(passRes.passport || null);
      } catch (err) {
        if (!ignore) setError(err.message || 'Failed to load dashboard data.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      ignore = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="container section">
        <LoadingSpinner text="Loading your personalized dashboard..." />
      </div>
    );
  }

  const now = Date.now();
  const activeRegistrations = registrations.filter((r) => r.registrationStatus === 'registered');

  const upcomingRegistrations = activeRegistrations
    .filter((r) => r.event && new Date(r.event.endTime).getTime() >= now && r.event.status !== 'completed')
    .sort((a, b) => new Date(a.event.startTime) - new Date(b.event.startTime));

  const completedRegistrations = activeRegistrations.filter(
    (r) => r.event && (r.event.status === 'completed' || new Date(r.event.endTime).getTime() < now)
  );

  const nextUpcoming = upcomingRegistrations[0] || null;
  const recentlyRegistered = [...activeRegistrations]
    .sort((a, b) => new Date(b.registrationDate) - new Date(a.registrationDate))
    .slice(0, 4);

  const unlockedBadges = (passport?.badges || []).filter((b) => b.unlocked);

  return (
    <div>
      <div className="page-header">
        <div className="container page-header-row">
          <div>
            <h1 className="page-title">Welcome back, {user?.name}!</h1>
            <p className="page-subtitle">
              {user?.course} • {user?.branch} • Year {user?.year} ({user?.rollNumber || 'Student'})
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <Link to="/events" className="btn btn-primary btn-sm">
              Explore Events
            </Link>
            <Link to="/passport" className="btn btn-outline btn-sm">
              View Passport
            </Link>
          </div>
        </div>
      </div>

      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <ErrorMessage message={error} onDismiss={() => setError('')} />

        {/* Summary Stats */}
        <div className="grid-4">
          <StatsCard
            label="Total Registered"
            value={activeRegistrations.length}
            subtext="Active event enrollments"
            icon={<CalendarIcon size={22} />}
          />
          <StatsCard
            label="Upcoming Events"
            value={upcomingRegistrations.length}
            subtext="On your schedule"
            icon={<SparklesIcon size={22} />}
          />
          <StatsCard
            label="Completed Events"
            value={completedRegistrations.length}
            subtext="Past participations"
            icon={<CheckCircleIcon size={22} />}
          />
          <StatsCard
            label="Passport Points"
            value={passport?.totalPoints ?? user?.points ?? 0}
            subtext={passport?.levelInfo?.currentLevel || 'Beginner'}
            icon={<AwardIcon size={22} />}
          />
        </div>

        {/* Next Upcoming & Profile Summary */}
        <div className="grid-2">
          <div className="card">
            <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>Next Upcoming Event</h2>
            {nextUpcoming ? (
              <div>
                <span className="chip chip-primary" style={{ marginBottom: '0.5rem' }}>
                  {nextUpcoming.event.category}
                </span>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.35rem' }}>
                  {nextUpcoming.event.title}
                </h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem', marginBottom: '0.85rem' }}>
                  {formatDateTime(nextUpcoming.event.startTime)} • {nextUpcoming.event.venue}
                </p>
                <Link to={`/events/${nextUpcoming.event._id}`} className="btn btn-secondary btn-sm">
                  Open Event Details
                </Link>
              </div>
            ) : (
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.94rem' }}>
                You have no upcoming events scheduled yet. Browse the catalog to register!
              </p>
            )}
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h2 style={{ fontSize: '1.2rem' }}>Passport Progress</h2>
              <Link to="/profile" style={{ color: 'var(--color-primary)', fontSize: '0.88rem', fontWeight: 600 }}>
                Edit Interests
              </Link>
            </div>
            <p style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem' }}>
              Current Rank: <strong>{passport?.levelInfo?.currentLevel || 'Beginner'}</strong>
              {passport?.levelInfo?.nextLevel
                ? ` — ${passport.levelInfo.pointsToNext} pts to ${passport.levelInfo.nextLevel}`
                : ' — Maximum Rank Achieved!'}
            </p>
            <ProgressBar
              value={passport?.levelInfo?.progressPercent || 0}
              max={100}
              labelLeft={`${passport?.totalPoints || 0} total points`}
              labelRight={`${passport?.levelInfo?.progressPercent || 0}%`}
            />
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
              <Link to="/my-events" className="btn btn-outline btn-sm">
                My Events
              </Link>
              <Link to="/saved-events" className="btn btn-outline btn-sm">
                Saved Events
              </Link>
              <Link to="/passport" className="btn btn-outline btn-sm">
                Full Passport
              </Link>
            </div>
          </div>
        </div>

        {/* Upcoming Schedule & Recently Registered */}
        <div className="grid-2">
          <div className="card">
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Upcoming Schedule</h2>
            {upcomingRegistrations.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {upcomingRegistrations.slice(0, 4).map((reg) => (
                  <Link
                    key={reg._id}
                    to={`/events/${reg.event._id}`}
                    style={{
                      padding: '0.8rem',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{reg.event.title}</div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                        {formatDateTime(reg.event.startTime)} • {reg.event.venue}
                      </div>
                    </div>
                    <span className="chip chip-primary">{reg.event.category}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>
                No upcoming scheduled sessions.
              </p>
            )}
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Recently Registered</h2>
            {recentlyRegistered.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {recentlyRegistered.map((reg) => (
                  <div
                    key={reg._id}
                    style={{
                      padding: '0.8rem',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{reg.event?.title}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                        Attendance: <strong>{reg.attendanceStatus}</strong>
                      </div>
                    </div>
                    <Link to={`/events/${reg.event?._id}`} className="btn btn-outline btn-sm">
                      View
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>
                You haven’t registered for any events yet.
              </p>
            )}
          </div>
        </div>

        {/* Personalized Recommendations */}
        <section>
          <div className="section-header" style={{ marginBottom: '1.25rem' }}>
            <div>
              <h2 className="section-title" style={{ fontSize: '1.45rem' }}>
                Recommended for You
              </h2>
              <p className="section-subtitle">
                {(user?.interests || []).length > 0
                  ? `Curated from your interests: ${user.interests.join(', ')}`
                  : 'Select interests in your profile for tailored event suggestions.'}
              </p>
            </div>
            <Link to="/profile" className="btn btn-outline btn-sm">
              Update Interests
            </Link>
          </div>

          {recommendations.length > 0 ? (
            <EventGrid events={recommendations.slice(0, 3)} />
          ) : (
            <EmptyState
              title="You're all caught up!"
              description="No new matching upcoming events right now. Check Explore Events to see the full campus calendar."
              action={
                <Link to="/events" className="btn btn-primary">
                  Explore All Events
                </Link>
              }
            />
          )}
        </section>

        {/* Recent Achievements */}
        <section>
          <div className="section-header" style={{ marginBottom: '1.25rem' }}>
            <div>
              <h2 className="section-title" style={{ fontSize: '1.45rem' }}>
                Recent Achievements
              </h2>
              <p className="section-subtitle">
                {unlockedBadges.length} of {(passport?.badges || []).length} Campus Event Passport
                badges unlocked.
              </p>
            </div>
            <Link to="/passport" className="btn btn-secondary btn-sm">
              Open Event Passport
            </Link>
          </div>

          {unlockedBadges.length > 0 ? (
            <div className="grid-3">
              {unlockedBadges.slice(0, 3).map((badge) => (
                <BadgeCard key={badge.id} badge={badge} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No badges unlocked yet"
              description="Attend an event and have your organizer confirm attendance to unlock your First Step badge!"
            />
          )}
        </section>
      </div>
    </div>
  );
}

