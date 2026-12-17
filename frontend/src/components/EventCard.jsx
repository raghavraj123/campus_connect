import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../utils/dateFormatter';
import { BookmarkIcon, CalendarIcon, MapPinIcon } from './Icons';
import SeatAvailability from './SeatAvailability';

export default function EventCard({
  event,
  registrationStatus = null,
  onBookmarkChange = null,
  highlightNote = '',
}) {
  const { user, isAuthenticated, toggleSavedEvent } = useAuth();
  const navigate = useNavigate();
  const [imgSrc, setImgSrc] = useState(event.image || '/images/event-fallback.svg');
  const [savingBookmark, setSavingBookmark] = useState(false);

  const isSaved = (user?.savedEvents || []).some(
    (id) => String(id) === String(event._id)
  );

  const handleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      setSavingBookmark(true);
      const savedNow = await toggleSavedEvent(event._id);
      if (onBookmarkChange) {
        onBookmarkChange(event._id, savedNow);
      }
    } catch {
      // Handled gracefully if request fails
    } finally {
      setSavingBookmark(false);
    }
  };

  return (
    <article className="event-card">
      <div className="event-card-media">
        <img
          src={imgSrc}
          alt={event.title}
          className="event-card-img"
          onError={() => setImgSrc('/images/event-fallback.svg')}
        />
        <div className="event-card-top-badges">
          <span className="chip chip-primary">{event.category}</span>
          <button
            type="button"
            className={`bookmark-icon-btn ${isSaved ? 'saved' : ''}`}
            onClick={handleBookmark}
            disabled={savingBookmark}
            aria-label={isSaved ? 'Remove bookmark' : 'Bookmark event'}
            title={isSaved ? 'Saved in bookmarks' : 'Bookmark event'}
          >
            <BookmarkIcon size={16} filled={isSaved} />
          </button>
        </div>
      </div>

      <div className="event-card-body">
        {highlightNote && (
          <span className="chip chip-secondary" style={{ alignSelf: 'flex-start' }}>
            {highlightNote}
          </span>
        )}

        <h3 className="event-card-title">{event.title}</h3>
        <p className="event-card-desc">{event.shortDescription}</p>

        <div className="event-card-meta">
          <div className="event-meta-row">
            <CalendarIcon size={15} />
            <span>{formatDateTime(event.startTime)}</span>
          </div>
          <div className="event-meta-row">
            <MapPinIcon size={15} />
            <span>{event.venue}</span>
          </div>
        </div>

        <SeatAvailability event={event} compact />

        <div className="event-card-footer">
          {registrationStatus === 'registered' ? (
            <span className="chip chip-success">Registered</span>
          ) : registrationStatus === 'cancelled' ? (
            <span className="chip chip-neutral">Cancelled</span>
          ) : (
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
              {event.organizerName}
            </span>
          )}

          <Link to={`/events/${event._id}`} className="btn btn-primary btn-sm">
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}

