import { Link } from 'react-router-dom';

export default function About() {
  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1 className="page-title">About CampusConnect</h1>
          <p className="page-subtitle">
            Smart College Event and Engagement Platform — Discover. Connect. Participate.
          </p>
        </div>
      </div>

      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
        <div className="card">
          <h2 style={{ marginBottom: '0.6rem' }}>What is CampusConnect?</h2>
          <p style={{ color: 'var(--color-text-muted)' }}>
            CampusConnect is a centralized full-stack web platform built to unify college event
            discovery, student registrations, conflict-free scheduling, and verified participation
            tracking. Instead of hunting through scattered WhatsApp forwards, notice boards, and
            emails, students and organizers interact through one clean hub.
          </p>
        </div>

        <div className="grid-2">
          <div className="card">
            <h3 style={{ marginBottom: '0.6rem' }}>The Problem It Solves</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
              In most colleges, event announcements are fragmented across club groups, posters, and
              emails. Students miss deadlines, accidentally register for overlapping sessions, and
              lack a verified record of co-curricular participation. Organizers struggle with manual
              spreadsheets, overbooking, and attendance tracking.
            </p>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '0.6rem' }}>Project Objectives</h3>
            <ul style={{ paddingLeft: '1.25rem', color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
              <li>Provide a single searchable directory of all upcoming campus events.</li>
              <li>Prevent scheduling conflicts automatically using the Event Clash Detector.</li>
              <li>Enforce accurate capacity limits via Live Seat Availability Tracking.</li>
              <li>Motivate student participation through the Campus Event Passport.</li>
            </ul>
          </div>
        </div>

        <div className="card">
          <h2 style={{ marginBottom: '1rem' }}>Distinguishing Features</h2>
          <div className="grid-2">
            <div>
              <h4>Campus Event Passport</h4>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem', marginTop: '0.25rem' }}>
                Verified attendance awards category-based points, advances student ranks from
                Beginner to Campus Champion, and automatically unlocks 6 achievement badges.
              </p>
            </div>
            <div>
              <h4>Event Clash Detector</h4>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem', marginTop: '0.25rem' }}>
                Checks new registrations against active events using interval overlap logic on both
                frontend and backend before confirming a seat.
              </p>
            </div>
            <div>
              <h4>Interest-Based Recommendations</h4>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem', marginTop: '0.25rem' }}>
                Maps each student’s chosen interests to matching upcoming events using transparent
                JavaScript filtering and sorting rules.
              </p>
            </div>
            <div>
              <h4>Live Seat Availability Tracker</h4>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem', marginTop: '0.25rem' }}>
                Atomic backend reservation prevents overbooking while displaying real-time occupancy
                bars and availability labels.
              </p>
            </div>
          </div>
        </div>

        <div className="grid-2">
          <div className="card">
            <h3 style={{ marginBottom: '0.6rem' }}>Benefits for Students</h3>
            <ul style={{ paddingLeft: '1.25rem', color: 'var(--color-text-muted)', fontSize: '0.94rem' }}>
              <li>Never miss deadlines or events matching your skills.</li>
              <li>Avoid accidental time overlaps with clear schedule warnings.</li>
              <li>Bookmark interesting events and manage upcoming registrations easily.</li>
              <li>Maintain a verified portfolio of attended events and badges.</li>
            </ul>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '0.6rem' }}>Benefits for Organizers</h3>
            <ul style={{ paddingLeft: '1.25rem', color: 'var(--color-text-muted)', fontSize: '0.94rem' }}>
              <li>Publish, edit, and manage event statuses from a protected dashboard.</li>
              <li>Eliminate manual Google Forms and seat overbooking.</li>
              <li>Filter participants and mark attendance in seconds.</li>
              <li>Track category-wise engagement across the semester.</li>
            </ul>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '0.6rem' }}>Technology Stack</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', marginBottom: '1rem' }}>
            Built with React.js (Vite), React Router DOM, React Hooks, Fetch API, and plain CSS3 on
            the frontend, powered by Node.js, Express.js, MongoDB, Mongoose, bcryptjs, and JWT
            HTTP-only cookie authentication on the backend.
          </p>
          <Link to="/events" className="btn btn-primary">
            Explore Live Events
          </Link>
        </div>
      </div>
    </div>
  );
}

