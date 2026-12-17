import { EVENT_CATEGORIES } from '../utils/pointsCalculator';

export default function CategoryFilter({ value, onChange }) {
  return (
    <div className="form-group" style={{ marginBottom: 0 }}>
      <label htmlFor="category-filter" className="form-label">
        Category
      </label>
      <select
        id="category-filter"
        className="form-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="All">All Categories</option>
        {EVENT_CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
    </div>
  );
}

