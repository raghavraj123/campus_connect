import { Link } from 'react-router-dom';

export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className="logo-link" style={light ? { color: '#ffffff' } : undefined}>
      <span className="logo-badge" aria-hidden="true">
        CC
      </span>
      <span>CampusConnect</span>
    </Link>
  );
}

