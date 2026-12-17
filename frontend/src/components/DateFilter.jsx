export default function DateFilter({ value, onChange }) {
  return (
    <div className="form-group" style={{ marginBottom: 0 }}>
      <label htmlFor="date-filter" className="form-label">
        Timeframe
      </label>
      <select
        id="date-filter"
        className="form-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="upcoming">Upcoming Events</option>
        <option value="today">Happening Today</option>
        <option value="week">This Week</option>
        <option value="month">This Month</option>
        <option value="past">Past Events</option>
        <option value="All">All Dates</option>
      </select>
    </div>
  );
}

