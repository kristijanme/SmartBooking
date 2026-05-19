import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ToastContainer, useToast } from '../components/Toast';
import { cancelReservation, getErrorMessage, getMyReservations } from '../services/api';
import './MyReservations.css';

const statusBadge = (status) => {
  const map = { Confirmed: 'badge-confirmed', Pending: 'badge-pending', Cancelled: 'badge-cancelled' };
  return <span className={`badge ${map[status] || ''}`}>{status}</span>;
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export default function MyReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);
  const { toasts, addToast } = useToast();

  const load = async () => {
    try {
      setError('');
      const { data } = await getMyReservations();
      setReservations(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load reservations.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this reservation?')) return;

    try {
      setCancellingId(id);
      await cancelReservation(id);
      addToast('Reservation cancelled.');
      await load();
    } catch (err) {
      addToast(getErrorMessage(err, 'Could not cancel reservation.'), 'error');
    } finally {
      setCancellingId(null);
    }
  };

  const upcoming = reservations.filter(item => item.status !== 'Cancelled' && new Date(item.checkIn) >= new Date());
  const past = reservations.filter(item => item.status === 'Cancelled' || new Date(item.checkIn) < new Date());

  if (loading) {
    return <div className="page-loader"><div className="spinner" /><span>Loading reservations...</span></div>;
  }

  return (
    <div className="my-reservations">
      <ToastContainer toasts={toasts} />
      <div className="container">
        <div className="page-header">
          <h1>My Stays</h1>
          <p>Manage your upcoming and past reservations.</p>
        </div>

        {error ? (
          <div className="error-state">
            <h3>Unable to load reservations</h3>
            <p>{error}</p>
            <button className="btn btn-primary" onClick={load}>Try again</button>
          </div>
        ) : reservations.length === 0 ? (
          <div className="empty-state">
            <h3>No reservations yet</h3>
            <p>When you book a property, it will appear here.</p>
            <Link to="/" className="btn btn-primary">Browse properties</Link>
          </div>
        ) : (
          <>
            {upcoming.length > 0 && (
              <section className="reservation-section">
                <h2>Upcoming ({upcoming.length})</h2>
                <div className="reservations-grid">
                  {upcoming.map(reservation => (
                    <ReservationCard key={reservation.id} reservation={reservation} onCancel={handleCancel} cancellingId={cancellingId} />
                  ))}
                </div>
              </section>
            )}

            {past.length > 0 && (
              <section className="reservation-section">
                <h2>Past and Cancelled ({past.length})</h2>
                <div className="reservations-grid">
                  {past.map(reservation => (
                    <ReservationCard key={reservation.id} reservation={reservation} onCancel={handleCancel} cancellingId={cancellingId} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ReservationCard({ reservation, onCancel, cancellingId }) {
  const nights = Math.round((new Date(reservation.checkOut) - new Date(reservation.checkIn)) / 86400000);
  const isUpcoming = reservation.status !== 'Cancelled' && new Date(reservation.checkIn) >= new Date();

  return (
    <div className="reservation-card card">
      <div className="res-image">
        <img src={reservation.propertyImage} alt={reservation.propertyName} />
      </div>
      <div className="res-body">
        <div className="res-header">
          <div>
            <Link to={`/properties/${reservation.propertyId}`} className="res-name">{reservation.propertyName}</Link>
            <p className="res-location">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              {reservation.propertyLocation}
            </p>
          </div>
          {statusBadge(reservation.status)}
        </div>

        <div className="res-dates">
          <div className="date-block">
            <span className="date-label">Check in</span>
            <span className="date-value">{formatDate(reservation.checkIn)}</span>
          </div>
          <div className="date-arrow" aria-hidden="true" />
          <div className="date-block">
            <span className="date-label">Check out</span>
            <span className="date-value">{formatDate(reservation.checkOut)}</span>
          </div>
          <div className="date-block">
            <span className="date-label">Duration</span>
            <span className="date-value">{nights} night{nights !== 1 ? 's' : ''}</span>
          </div>
        </div>

        {reservation.notes && <p className="res-notes">{reservation.notes}</p>}

        <div className="res-footer">
          <span className="res-total">${reservation.totalPrice} total</span>
          {isUpcoming && (
            <button className="btn btn-danger btn-sm"
              onClick={() => onCancel(reservation.id)}
              disabled={cancellingId === reservation.id}
            >
              {cancellingId === reservation.id ? 'Cancelling...' : 'Cancel'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
