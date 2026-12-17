import EventCard from './EventCard';

export default function EventGrid({
  events = [],
  registrationsMap = {},
  onBookmarkChange = null,
}) {
  return (
    <div className="event-grid">
      {events.map((event) => (
        <EventCard
          key={event._id}
          event={event}
          registrationStatus={registrationsMap[event._id] || null}
          onBookmarkChange={onBookmarkChange}
          highlightNote={event.recommendationReason || ''}
        />
      ))}
    </div>
  );
}

