export default function SortDropdown({ value, onChange }) {
  return (
    <div className="form-group" style={{ marginBottom: 0 }}>
      <label htmlFor="sort-dropdown" className="form-label">
        Sort By
      </label>
      <select
        id="sort-dropdown"
        className="form-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="upcoming">Upcoming First</option>
        <option value="recent">Recently Added</option>
        <option value="seats">Most Available Seats</option>
        <option value="name">Event Name (A-Z)</option>
      </select>
    </div>
  );
}

