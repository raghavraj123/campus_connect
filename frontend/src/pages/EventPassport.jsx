import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BadgeCard from '../components/BadgeCard';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import ProgressBar from '../components/ProgressBar';
import { api } from '../services/api';
import { formatDate } from '../utils/dateFormatter';

export default function EventPassport() {
  const [passport, setPassport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    async function loadPassport() {
      try {
        setLoading(true);
        setError('');
        const res = await api.getPassport();
        if (!ignore) setPassport(res.passport);
      } catch (err) {
        if (!ignore) setError(err.message || 'Unable to load your Campus Event Passport.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadPassport();
    return () => {
      ignore = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="container section">
        <LoadingSpinner text="Opening your Campus Event Passport..." />
      </div>
    );
  }

  if (!passport) {
    return (
      <div className="container section">
        <ErrorMessage message={error || 'Passport unavailable.'} />
      </div>
    );
  }

  const {
    student,
    totalPoints,
    completedEventsCount,
    levelInfo,
    badges,
    categoriesAttended,
    participationHistory,
  } = passport;

  return (
    <div className="container section-sm">
      <ErrorMessage message={error} onDismiss={() => setError('')} />

      {/* Digital Passport Header */}
      <div className="passport-hero">
        <div style={{ flex: 1, minWidth: '250px' }}>
          <span
            className="chip"
            style={{ background: 'rgba(255,255,255,0.16)', color: '#E0E7FF', marginBottom: '0.75rem' }}
          >
            CAMPUS EVENT PASSPORT
          </span>
          <h1 style={{ fontSize: 'clamp(1.65rem, 3vw, 2.25rem)', marginBottom: '0.3rem' }}>
            {student.name}
          </h1>
          <p style={{ color: '#CBD5E1', fontSize: '0.95rem' }}>
            {student.rollNumber} • {student.course} ({student.branch}) • Year {student.year}
          </p>
        </div>

        <div
          style={{
            background: 'rgba(15, 23, 42, 0.55)',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.25rem 1.5rem',
            minWidth: '270px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.78rem', color: '#A5B4FC', textTransform: 'uppercase' }}>
                Current Rank
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
                {levelInfo.currentLevel}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#34D399' }}>
                {totalPoints}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#CBD5E1' }}>Total Points</div>
            </div>
          </div>

          <div style={{ marginTop: '0.9rem' }}>
            <ProgressBar
              value={levelInfo.progressPercent}
              max={100}
              labelLeft={
                levelInfo.nextLevel
                  ? `${levelInfo.pointsToNext} pts to ${levelInfo.nextLevel}`
                  : 'Highest Rank Achieved!'
              }
              labelRight={`${levelInfo.progressPercent}%`}
              tone="success"
            />
          </div>
        </div>
      </div>

      {/* Quick Passport Metrics */}
      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <div className="card">
          <div className="stats-label">Confirmed Attendances</div>
          <div className="stats-value">{completedEventsCount}</div>
          <div className="stats-sub">Verified by event organizers</div>
        </div>
        <div className="card">
          <div className="stats-label">Achievement Badges</div>
          <div className="stats-value">
            {badges.filter((b) => b.unlocked).length} / {badges.length}
          </div>
          <div className="stats-sub">Automatic milestone unlocks</div>
        </div>
        <div className="card">
          <div className="stats-label">Categories Explored</div>
          <div className="stats-value">{categoriesAttended.length}</div>
          <div className="stats-sub">
            {categoriesAttended.map((c) => c.category).join(', ') || 'Attend events to begin'}
          </div>
        </div>
      </div>

      {/* Achievement Badges */}
      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="section-title" style={{ marginBottom: '0.35rem' }}>
          Achievement Badges
        </h2>
        <p className="section-subtitle" style={{ marginBottom: '1.25rem' }}>
          Points and badges are awarded only after administrators confirm your event attendance.
        </p>

        <div className="grid-3">
          {badges.map((badge) => (
            <BadgeCard key={badge.id} badge={badge} />
          ))}
        </div>
      </section>

      {/* Participation History */}
      <section>
        <div className="section-header" style={{ marginBottom: '1.25rem' }}>
          <div>
            <h2 className="section-title">Verified Participation History</h2>
            <p className="section-subtitle">
              Chronological record of every event you attended and points earned.
            </p>
          </div>
          <Link to="/events" className="btn btn-primary btn-sm">
            Earn More Points
          </Link>
        </div>

        {participationHistory.length > 0 ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Category</th>
                  <th>Venue</th>
                  <th>Date</th>
                  <th>Points Earned</th>
                </tr>
              </thead>
              <tbody>
                {participationHistory.map((item) => (
                  <tr key={item.registrationId}>
                    <td>
                      <Link
                        to={`/events/${item.eventId}`}
                        style={{ fontWeight: 600, color: 'var(--color-primary)' }}
                      >
                        {item.title}
                      </Link>
                    </td>
                    <td>
                      <span className="chip chip-primary">{item.category}</span>
                    </td>
                    <td>{item.venue}</td>
                    <td>{formatDate(item.startTime)}</td>
                    <td>
                      <span className="chip chip-success">+{item.pointsAwarded} pts</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No verified participations yet"
            description="Register for an upcoming campus event and make sure the organizer marks you Present to stamp your passport!"
            action={
              <Link to="/events" className="btn btn-primary">
                Browse Upcoming Events
              </Link>
            }
          />
        )}
      </section>
    </div>
  );
}

