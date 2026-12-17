import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container section" style={{ textAlign: 'center', maxWidth: '560px' }}>
      <div className="card" style={{ padding: '3rem 2rem' }}>
        <span className="chip chip-primary" style={{ marginBottom: '1rem' }}>
          Error 404
        </span>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '0.6rem' }}>Page Not Found</h1>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.75rem' }}>
          The campus page or event link you followed does not exist or may have been moved.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">
            Return Home
          </Link>
          <Link to="/events" className="btn btn-outline">
            Explore Events
          </Link>
        </div>
      </div>
    </div>
  );
}

