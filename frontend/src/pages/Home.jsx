import { useEffect, useState } from 'react';
import PropertyCard from '../components/PropertyCard';
import { getErrorMessage, getProperties } from '../services/api';
import './Home.css';

const today = () => new Date().toISOString().split('T')[0];

export default function Home() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ location: '', guests: '', checkIn: '', checkOut: '' });
  const [searched, setSearched] = useState(false);

  const loadProperties = async (params = {}) => {
    try {
      setLoading(true);
      setError('');
      const { data } = await getProperties(params);
      setProperties(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load properties.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProperties(); }, []);

  const handleSearch = (event) => {
    event.preventDefault();

    if ((filters.checkIn && !filters.checkOut) || (!filters.checkIn && filters.checkOut)) {
      setError('Select both check-in and check-out dates.');
      return;
    }

    if (filters.checkIn && filters.checkOut && filters.checkOut <= filters.checkIn) {
      setError('Check-out must be after check-in.');
      return;
    }

    const params = {};
    if (filters.location.trim()) params.location = filters.location.trim();
    if (filters.guests) params.guests = filters.guests;
    if (filters.checkIn) params.checkIn = filters.checkIn;
    if (filters.checkOut) params.checkOut = filters.checkOut;

    setSearched(Object.keys(params).length > 0);
    loadProperties(params);
  };

  const handleClear = () => {
    setFilters({ location: '', guests: '', checkIn: '', checkOut: '' });
    setSearched(false);
    loadProperties();
  };

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-bg" />
        <div className="container hero-content">
          <div className="hero-label">Handpicked stays</div>
          <h1 className="hero-title">
            Find your perfect<br />
            <em>place to stay</em>
          </h1>
          <p className="hero-subtitle">
            Discover unique properties across Macedonia, from lakeside villas to mountain retreats.
          </p>

          <form className="search-form" onSubmit={handleSearch}>
            <div className="search-field">
              <label>Where</label>
              <input
                className="form-input"
                type="text"
                placeholder="City, region..."
                value={filters.location}
                onChange={event => setFilters(current => ({ ...current, location: event.target.value }))}
              />
            </div>
            <div className="search-divider" />
            <div className="search-field">
              <label>Check in</label>
              <input
                className="form-input"
                type="date"
                value={filters.checkIn}
                min={today()}
                onChange={event => setFilters(current => ({ ...current, checkIn: event.target.value, checkOut: '' }))}
              />
            </div>
            <div className="search-divider" />
            <div className="search-field">
              <label>Check out</label>
              <input
                className="form-input"
                type="date"
                value={filters.checkOut}
                min={filters.checkIn || today()}
                onChange={event => setFilters(current => ({ ...current, checkOut: event.target.value }))}
              />
            </div>
            <div className="search-divider" />
            <div className="search-field">
              <label>Guests</label>
              <input
                className="form-input"
                type="number"
                placeholder="2"
                min="1"
                max="50"
                value={filters.guests}
                onChange={event => setFilters(current => ({ ...current, guests: event.target.value }))}
              />
            </div>
            <button type="submit" className="btn btn-primary search-btn" disabled={loading}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>
        </div>
      </section>

      <section className="results-section">
        <div className="container">
          <div className="results-header">
            <h2>
              {searched ? `${properties.length} propert${properties.length !== 1 ? 'ies' : 'y'} found` : 'All properties'}
            </h2>
            {searched && (
              <button className="btn btn-ghost btn-sm" onClick={handleClear}>Clear filters</button>
            )}
          </div>

          {loading ? (
            <div className="page-loader">
              <div className="spinner" />
              <span>Loading properties...</span>
            </div>
          ) : error ? (
            <div className="error-state">
              <h3>Unable to load properties</h3>
              <p>{error}</p>
              <button className="btn btn-primary" onClick={() => loadProperties()}>Try again</button>
            </div>
          ) : properties.length === 0 ? (
            <div className="empty-state">
              <h3>No properties found</h3>
              <p>Try adjusting your search filters.</p>
              {searched && <button className="btn btn-outline" onClick={handleClear}>Show all</button>}
            </div>
          ) : (
            <div className="properties-grid">
              {properties.map(property => <PropertyCard key={property.id} property={property} />)}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
