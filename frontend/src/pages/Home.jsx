import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import EventGrid from '../components/EventGrid';
import { AwardIcon, CalendarIcon, CheckCircleIcon, SparklesIcon, UsersIcon } from '../components/Icons';
import LoadingSpinner from '../components/LoadingSpinner';
import StatsCard from '../components/StatsCard';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const HOME_CATEGORIES = [
  { name: 'Technical', label: 'Technical', desc: 'Coding, AI & Engineering' },
  { name: 'Cultural', label: 'Cultural', desc: 'Festivals, Music & Dance' },
  { name: 'Sports', label: 'Sports', desc: 'Tournaments & Athletics' },
  { name: 'Workshop', label: 'Workshops', desc: 'Hands-on Skill Labs' },
  { name: 'Hackathon', label: 'Hackathons', desc: '24-Hour Build Sprints' },
  { name: 'Seminar', label: 'Seminars', desc: 'Tech & Founder Talks' },
  { name: 'Creative Arts', label: 'Creative Arts', desc: 'Photography, Poetry & Art' },
  { name: 'Career', label: 'Career Events', desc: 'Placements & Bootcamps' },
  { name: 'Club Activity', label: 'Club Activities', desc: 'Debates & Student Clubs' },
];

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [stats, setStats] = useState(null);
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [registrationsMap, setRegistrationsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadHomeData() {
      try {
        setLoading(true);
        setError('');

        const [statsRes, featuredRes, upcomingRes] = await Promise.all([
          api.getPublicStats(),
          api.getEvents({ featured: 'true', dateFilter: 'upcoming', limit: 3 }),
          api.getEvents({ dateFilter: 'upcoming', sort: 'upcoming', limit: 6 }),
        ]);

        if (ignore) return;
        setStats(statsRes.stats);
        setFeaturedEvents(featuredRes.events || []);
        setUpcomingEvents(upcomingRes.events || []);

        if (isAuthenticated) {
          try {
            const regsRes = await api.getMyRegistrations();
            if (!ignore) {
              const map = {};
              (regsRes.registrations || []).forEach((r) => {
                const evId = r.eventId?._id || r.eventId;
                if (evId) map[evId] = r.registrationStatus;
              });
              setRegistrationsMap(map);
            }
          } catch {
            // Optional for homepage badges
          }
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load campus events.');
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadHomeData();
    return () => {
      ignore = true;
    };
  }, [isAuthenticated]);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">
              <SparklesIcon size={15} />
              <span>Discover. Connect. Participate.</span>
            </div>
            <h1 className="hero-title">Never Miss a Campus Moment.</h1>
            <p className="hero-subtitle">
              Discover exciting events, connect with your campus community, and make every
              experience count. Avoid schedule clashes, track live seats, and build your digital
              Campus Event Passport.
            </p>
            <div className="hero-actions">
              <Link to="/events" className="btn btn-primary">
                Explore Events
              </Link>
              <Link to="/passport" className="btn btn-outline-light">
                View My Passport
              </Link>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-collage">
              <div className="hero-collage-grid">
                <div className="hero-mini-card">
                  <div className="hero-mini-tag">HACKATHON • +50 PTS</div>
                  <div className="hero-mini-title">InnovateX Sprint</div>
                  <div className="hero-mini-meta">24-Hr Campus Build</div>
                </div>
                <div className="hero-mini-card">
                  <div className="hero-mini-tag">CLASH DETECTOR</div>
                  <div className="hero-mini-title">Zero Overlaps</div>
                  <div className="hero-mini-meta">Smart Schedule Check</div>
                </div>
                <div className="hero-mini-card">
                  <div className="hero-mini-tag">LIVE TRACKER</div>
                  <div className="hero-mini-title">Real-Time Seats</div>
                  <div className="hero-mini-meta">Instant Availability</div>
                </div>
                <div className="hero-mini-card">
                  <div className="hero-mini-tag">EVENT PASSPORT</div>
                  <div className="hero-mini-title">6 Unlockable Badges</div>
                  <div className="hero-mini-meta">Verified Attendance</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Statistics Strip */}
      <section className="container hero-stats-strip">
        <div className="grid-4">
          <StatsCard
            label="Published Events"
            value={stats ? stats.totalEvents : '—'}
            subtext="Curated campus activities"
            icon={<CalendarIcon size={22} />}
          />
          <StatsCard
            label="Upcoming Events"
            value={stats ? stats.upcomingEvents : '—'}
            subtext="Open for discovery"
            icon={<SparklesIcon size={22} />}
          />
          <StatsCard
            label="Registered Students"
            value={stats ? stats.totalStudents : '—'}
            subtext="Active campus learners"
            icon={<UsersIcon size={22} />}
          />
          <StatsCard
            label="Confirmed Participations"
            value={stats ? stats.confirmedParticipations : '—'}
            subtext="Verified passport stamps"
            icon={<AwardIcon size={22} />}
          />
        </div>
      </section>

      <div className="container">
        <ErrorMessage message={error} onDismiss={() => setError('')} />
      </div>

      {/* Featured Events */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured Campus Events</h2>
              <p className="section-subtitle">
                Flagship hackathons, technical competitions, workshops, and cultural fests.
              </p>
            </div>
            <Link to="/events" className="btn btn-outline btn-sm">
              View All Events
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading featured events..." />
          ) : featuredEvents.length > 0 ? (
            <EventGrid events={featuredEvents} registrationsMap={registrationsMap} />
          ) : (
            <EmptyState
              title="No featured events right now"
              description="Explore all upcoming events to discover what's happening across campus."
              action={
                <Link to="/events" className="btn btn-primary">
                  Browse All Events
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* Explore by Category */}
      <section className="section" style={{ background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Explore by Category</h2>
              <p className="section-subtitle">
                Jump straight into events aligned with your academic and creative interests.
              </p>
            </div>
          </div>

          <div className="category-grid">
            {HOME_CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={`/events?category=${encodeURIComponent(cat.name)}`}
                className="category-card"
              >
                <div className="category-card-left">
                  <div className="category-icon-box">
                    <SparklesIcon size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.02rem' }}>{cat.label}</h3>
                    <p style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                      {cat.desc}
                    </p>
                  </div>
                </div>
                <span style={{ color: 'var(--color-primary)', fontWeight: 700 }} aria-hidden="true">
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">How CampusConnect Works</h2>
              <p className="section-subtitle">
                Three simple steps from discovery to verified campus achievements.
              </p>
            </div>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">1</div>
              <h3 style={{ marginBottom: '0.45rem' }}>Discover Events</h3>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.94rem' }}>
                Browse one unified campus calendar, filter by category or timeframe, and view
                personalized recommendations tailored to your interests.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">2</div>
              <h3 style={{ marginBottom: '0.45rem' }}>Register for Activities</h3>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.94rem' }}>
                Reserve your seat in one click with live capacity tracking and automatic schedule
                clash alerts before any overlap occurs.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">3</div>
              <h3 style={{ marginBottom: '0.45rem' }}>Attend &amp; Earn Rewards</h3>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.94rem' }}>
                When organizers confirm your attendance, your Campus Event Passport awards points,
                levels up your rank, and unlocks achievement badges.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Events Chronological */}
      <section className="section-sm">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Upcoming Events</h2>
              <p className="section-subtitle">
                The nearest scheduled activities in chronological order.
              </p>
            </div>
            <Link to="/events?dateFilter=upcoming" className="btn btn-secondary btn-sm">
              See Full Schedule
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner text="Fetching upcoming schedule..." />
          ) : upcomingEvents.length > 0 ? (
            <EventGrid events={upcomingEvents} registrationsMap={registrationsMap} />
          ) : (
            <EmptyState
              title="No upcoming events scheduled"
              description="Check back soon or ask your club coordinator to publish new campus activities."
            />
          )}
        </div>
      </section>

      {/* Call to Action */}
      <section className="section-sm">
        <div className="container">
          <div className="cta-banner">
            <div>
              <h2>Ready to Make Every Campus Experience Count?</h2>
              <p>
                Create your student account, choose your interests, and start building your verified
                Campus Event Passport today.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {isAuthenticated ? (
                <Link to="/dashboard" className="btn btn-primary">
                  <CheckCircleIcon size={18} />
                  <span>Go to Dashboard</span>
                </Link>
              ) : (
                <>
                  <Link to="/signup" className="btn btn-primary">
                    Create Student Account
                  </Link>
                  <Link to="/events" className="btn btn-outline-light">
                    Browse Events
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

