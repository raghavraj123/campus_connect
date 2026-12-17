import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo light />
            <p style={{ marginTop: '0.9rem', fontSize: '0.9rem', lineHeight: 1.65 }}>
              CampusConnect — Smart College Event and Engagement Platform. Centralizing campus
              events, conflict-free scheduling, live seat tracking, and gamified student
              participation.
            </p>
          </div>

          <div>
            <h4 className="footer-title">Explore</h4>
            <ul className="footer-links">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/events">Explore Events</Link>
              </li>
              <li>
                <Link to="/passport">Event Passport</Link>
              </li>
              <li>
                <Link to="/about">About CampusConnect</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">Student Portal</h4>
            <ul className="footer-links">
              <li>
                <Link to="/dashboard">Dashboard</Link>
              </li>
              <li>
                <Link to="/my-events">My Registrations</Link>
              </li>
              <li>
                <Link to="/saved-events">Saved Events</Link>
              </li>
              <li>
                <Link to="/profile">Profile &amp; Interests</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">Campus Helpdesk</h4>
            <ul className="footer-links">
              <li>Student Activities Council</li>
              <li>events@campusconnect.edu</li>
              <li>Block A, Student Union Center</li>
              <li>Mon - Fri, 9:00 AM - 5:00 PM</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {year} CampusConnect. Discover. Connect. Participate.</span>
          <span>College Web Development ESE Project</span>
        </div>
      </div>
    </footer>
  );
}

