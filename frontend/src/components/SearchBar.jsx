import { SearchIcon } from './Icons';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search by title, description, category, or venue...',
  label = 'Search Events',
}) {
  return (
    <div className="form-group" style={{ marginBottom: 0 }}>
      <label htmlFor="event-search-input" className="form-label">
        {label}
      </label>
      <div style={{ position: 'relative' }}>
        <span
          style={{
            position: 'absolute',
            left: '0.85rem',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--color-text-muted)',
            display: 'inline-flex',
          }}
        >
          <SearchIcon size={16} />
        </span>
        <input
          id="event-search-input"
          type="search"
          className="form-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={{ paddingLeft: '2.4rem' }}
        />
      </div>
    </div>
  );
}

