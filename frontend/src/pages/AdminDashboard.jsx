import { useEffect, useMemo, useState } from 'react';
import {
  createProperty,
  getAllReservations,
  getErrorMessage,
  updateReservationStatus
} from '../services/api';
import { useToast, ToastContainer } from '../components/Toast';
import './AdminDashboard.css';

const emptyForm = {
  name: '',
  location: '',
  pricePerNight: '',
  maxGuests: '',
  bedrooms: '',
  imageUrl: '',
  amenities: '',
  description: ''
};

const statuses = ['Pending', 'Confirmed', 'Cancelled'];

export default function AdminDashboard() {
  const { toasts, addToast } = useToast();
  const [form, setForm] = useState(emptyForm);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const stats = useMemo(() => {
    const confirmed = reservations.filter(item => item.reservation.status === 'Confirmed');
    const cancelled = reservations.filter(item => item.reservation.status === 'Cancelled');
    const revenue = confirmed.reduce((sum, item) => sum + Number(item.reservation.totalPrice || 0), 0);

    return {
      total: reservations.length,
      confirmed: confirmed.length,
      cancelled: cancelled.length,
      revenue
    };
  }, [reservations]);

  const loadReservations = async () => {
    try {
      setError('');
      const { data } = await getAllReservations();
      setReservations(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load admin reservations.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadReservations(); }, []);

  const updateField = (field, value) => {
    setForm(current => ({ ...current, [field]: value }));
  };

  const handleCreateProperty = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      await createProperty({
        ...form,
        pricePerNight: Number(form.pricePerNight),
        maxGuests: Number(form.maxGuests),
        bedrooms: Number(form.bedrooms)
      });
      setForm(emptyForm);
      addToast('Property created successfully.');
    } catch (err) {
      addToast(getErrorMessage(err, 'Could not create property.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      setUpdatingId(id);
      await updateReservationStatus(id, status);
      setReservations(current =>
        current.map(item =>
          item.reservation.id === id
            ? { ...item, reservation: { ...item.reservation, status } }
            : item
        )
      );
      addToast('Reservation status updated.');
    } catch (err) {
      addToast(getErrorMessage(err, 'Could not update reservation status.'), 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="admin-page">
      <ToastContainer toasts={toasts} />
      <div className="container">
        <div className="page-header admin-header">
          <div>
            <h1>Admin Console</h1>
            <p>Create properties and manage booking status.</p>
          </div>
        </div>

        <section className="admin-stats" aria-label="Reservation summary">
          <Stat label="Reservations" value={stats.total} />
          <Stat label="Confirmed" value={stats.confirmed} />
          <Stat label="Cancelled" value={stats.cancelled} />
          <Stat label="Revenue" value={`$${stats.revenue.toFixed(2)}`} />
        </section>

        <div className="admin-layout">
          <section className="admin-panel">
            <div className="panel-heading">
              <h2>Add Property</h2>
              <span>Admin only</span>
            </div>

            <form className="admin-form" onSubmit={handleCreateProperty}>
              <div className="form-grid two">
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input className="form-input" required minLength="3"
                    value={form.name}
                    onChange={event => updateField('name', event.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input className="form-input" required minLength="2"
                    value={form.location}
                    onChange={event => updateField('location', event.target.value)}
                  />
                </div>
              </div>

              <div className="form-grid three">
                <div className="form-group">
                  <label className="form-label">Nightly price</label>
                  <input className="form-input" type="number" min="1" step="0.01" required
                    value={form.pricePerNight}
                    onChange={event => updateField('pricePerNight', event.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Guests</label>
                  <input className="form-input" type="number" min="1" max="50" required
                    value={form.maxGuests}
                    onChange={event => updateField('maxGuests', event.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Bedrooms</label>
                  <input className="form-input" type="number" min="0" max="50" required
                    value={form.bedrooms}
                    onChange={event => updateField('bedrooms', event.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input className="form-input" type="url" required
                  value={form.imageUrl}
                  onChange={event => updateField('imageUrl', event.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Amenities</label>
                <input className="form-input" placeholder="WiFi, Parking, Kitchen"
                  value={form.amenities}
                  onChange={event => updateField('amenities', event.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-input" rows="5" required minLength="20"
                  value={form.description}
                  onChange={event => updateField('description', event.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
                {saving ? <span className="spinner light" /> : null}
                {saving ? 'Creating...' : 'Create property'}
              </button>
            </form>
          </section>

          <section className="admin-panel reservations-panel">
            <div className="panel-heading">
              <h2>Reservations</h2>
              <button className="btn btn-outline btn-sm" onClick={loadReservations} disabled={loading}>
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="panel-state"><div className="spinner" /><span>Loading reservations...</span></div>
            ) : error ? (
              <div className="panel-state error">
                <strong>Could not load reservations</strong>
                <p>{error}</p>
                <button className="btn btn-primary btn-sm" onClick={loadReservations}>Try again</button>
              </div>
            ) : reservations.length === 0 ? (
              <div className="panel-state">No reservations yet.</div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Guest</th>
                      <th>Property</th>
                      <th>Dates</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map(({ reservation, user }) => (
                      <tr key={reservation.id}>
                        <td>
                          <strong>{user.name}</strong>
                          <span>{user.email}</span>
                        </td>
                        <td>
                          <strong>{reservation.propertyName}</strong>
                          <span>{reservation.propertyLocation}</span>
                        </td>
                        <td>
                          <strong>{formatDate(reservation.checkIn)}</strong>
                          <span>to {formatDate(reservation.checkOut)}</span>
                        </td>
                        <td>${Number(reservation.totalPrice).toFixed(2)}</td>
                        <td>
                          <select className="status-select"
                            value={reservation.status}
                            disabled={updatingId === reservation.id}
                            onChange={event => handleStatusChange(reservation.id, event.target.value)}
                          >
                            {statuses.map(status => <option key={status} value={status}>{status}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat-tile">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
