import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../components/Button';
import CategoryFilter from '../components/CategoryFilter';
import DateFilter from '../components/DateFilter';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import EventGrid from '../components/EventGrid';
import LoadingSpinner from '../components/LoadingSpinner';
import SearchBar from '../components/SearchBar';
import SortDropdown from '../components/SortDropdown';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function ExploreEvents() {
  const { isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [dateFilter, setDateFilter] = useState(searchParams.get('dateFilter') || 'upcoming');
  const [availability, setAvailability] = useState(searchParams.get('availability') || 'All');
  const [sort, setSort] = useState(searchParams.get('sort') || 'upcoming');

  const [events, setEvents] = useState([]);
  const [registrationsMap, setRegistrationsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const urlCategory = searchParams.get('category');
    if (urlCategory) {
      setCategory(urlCategory);
    }
  }, [searchParams]);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.getEvents({
        search,
        category,
        dateFilter,
        availability,
        sort,
      });
      setEvents(res.events || []);

      if (isAuthenticated) {
        try {
          const regsRes = await api.getMyRegistrations();
          const map = {};
          (regsRes.registrations || []).forEach((r) => {
            const evId = r.eventId?._id || r.eventId;
            if (evId) map[evId] = r.registrationStatus;
          });
          setRegistrationsMap(map);
        } catch {
          // Non-critical
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  }, [search, category, dateFilter, availability, sort, isAuthenticated]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEvents();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchEvents]);

  const handleClearFilters = () => {
    setSearch('');
    setCategory('All');
    setDateFilter('upcoming');
    setAvailability('All');
    setSort('upcoming');
    setSearchParams({});
  };

  const hasCustomFilters =
    search !== '' ||
    category !== 'All' ||
    dateFilter !== 'upcoming' ||
    availability !== 'All' ||
    sort !== 'upcoming';

  return (
    <div>
      <div className="page-header">
        <div className="container page-header-row">
          <div>
            <h1 className="page-title">Explore Campus Events</h1>
            <p className="page-subtitle">
              Search workshops, hackathons, seminars, cultural nights, and club activities.
            </p>
          </div>
          {hasCustomFilters && (
            <Button variant="outline" size="sm" onClick={handleClearFilters}>
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      <div className="container">
        <div className="filter-panel">
          <div className="filter-controls">
            <SearchBar value={search} onChange={setSearch} />
            <CategoryFilter value={category} onChange={setCategory} />
            <DateFilter value={dateFilter} onChange={setDateFilter} />

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="availability-filter" className="form-label">
                Availability
              </label>
              <select
                id="availability-filter"
                className="form-select"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="available">Seats Available</option>
                <option value="filling">Filling Fast / Almost Full</option>
                <option value="soldout">Sold Out</option>
              </select>
            </div>

            <SortDropdown value={sort} onChange={setSort} />
          </div>
        </div>

        <ErrorMessage message={error} onDismiss={() => setError('')} />

        <div className="filter-summary-bar">
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.94rem' }}>
            Showing <strong>{events.length}</strong> event{events.length === 1 ? '' : 's'}
            {category !== 'All' ? ` in ${category}` : ''}
          </p>
        </div>

        {loading ? (
          <LoadingSpinner text="Discovering matching events..." />
        ) : events.length > 0 ? (
          <EventGrid events={events} registrationsMap={registrationsMap} />
        ) : (
          <EmptyState
            title="No matching events found"
            description="Try adjusting your search keywords, category, timeframe, or seat availability filters."
            action={
              <Button variant="primary" onClick={handleClearFilters}>
                Reset All Filters
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}

