import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Stars from '../components/Stars';
import ReviewForm from '../components/ReviewForm';
import { ToastContainer, useToast } from '../components/Toast';
import { checkAvailability, createReservation, getErrorMessage, getProperty } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './PropertyDetail.css';

const today = () => new Date().toISOString().split('T')[0];

const addOneDay = (dateValue) => {
  if (!dateValue) return today();
  const date = new Date(`${dateValue}T00:00:00`);
  date.setDate(date.getDate() + 1);
  return date.toISOString().split('T')[0];
};

export default function PropertyDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toasts, addToast } = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [booking, setBooking] = useState({ checkIn: '', checkOut: '', guests: 1, notes: '' });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [availability, setAvailability] = useState({ status: 'idle', message: '' });
  const [nights, setNights] = useState(0);

  const loadProperty = async () => {
    try {
      setLoading(true);
      setLoadError('');
      const response = await getProperty(id);
      setData(response.data);
    } catch (err) {
      setLoadError(getErrorMessage(err, 'Property could not be loaded.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProperty(); }, [id]);

  useEffect(() => {
    if (booking.checkIn && booking.checkOut) {
      const count = Math.max(0, Math.round((new Date(booking.checkOut) - new Date(booking.checkIn)) / 86400000));
      setNights(count);
    } else {
      setNights(0);
    }
  }, [booking.checkIn, booking.checkOut]);

  useEffect(() => {
    if (!booking.checkIn || !booking.checkOut || nights < 1) {
      setAvailability({ status: 'idle', message: '' });
      return;
    }

    let active = true;

    const verifyAvailability = async () => {
      try {
        setAvailability({ status: 'checking', message: t('prop_avail_checking') });
        const { data: result } = await checkAvailability(id, booking.checkIn, booking.checkOut);

        if (!active) return;
        setAvailability(result.available
          ? { status: 'available', message: t('prop_avail_available') }
          : { status: 'unavailable', message: t('prop_avail_unavailable') });
      } catch (err) {
        if (!active) return;
        setAvailability({ status: 'error', message: getErrorMessage(err, 'Could not verify availability.') });
      }
    };

    verifyAvailability();

    return () => { active = false; };
  }, [booking.checkIn, booking.checkOut, id, nights]);

  const handleBook = async (event) => {
    event.preventDefault();

    if (!user) {
      navigate('/login');
      return;
    }

    if (nights < 1) {
      addToast('Please select valid dates.', 'error');
      return;
    }

    if (availability.status === 'unavailable') {
      addToast('This property is not available for the selected dates.', 'error');
      return;
    }

    try {
      setBookingLoading(true);
      await createReservation({
        propertyId: Number(id),
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
        guests: Number(booking.guests),
        notes: booking.notes
      });
      addToast('Reservation confirmed.');
      setBooking({ checkIn: '', checkOut: '', guests: 1, notes: '' });
      setAvailability({ status: 'idle', message: '' });
    } catch (err) {
      addToast(getErrorMessage(err, 'Booking failed. Please try again.'), 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return <div className="page-loader"><div className="spinner" /><span>{t('common_loading')}</span></div>;
  }

  if (loadError) {
    return (
      <div className="page-loader">
        <h2>Property unavailable</h2>
        <p>{loadError}</p>
        <button className="btn btn-primary" onClick={loadProperty}>{t('common_try_again')}</button>
      </div>
    );
  }

  const { property, reviews } = data;
  const amenities = property.amenities?.split(',').map(amenity => amenity.trim()).filter(Boolean) || [];
  const totalPrice = nights * property.pricePerNight;
  const rating = Number(property.averageRating || 0);
  const canSubmit = !bookingLoading && availability.status !== 'checking' && availability.status !== 'unavailable';

  const nightsLabel = nights === 1
    ? t('prop_nights', { count: nights })
    : t('prop_nights_plural', { count: nights });

  const bedsLabel = property.bedrooms === 1
    ? t('prop_bedrooms', { count: property.bedrooms })
    : t('prop_bedrooms_plural', { count: property.bedrooms });

  return (
    <div className="property-detail">
      <ToastContainer toasts={toasts} />

      <div className="detail-hero">
        <img src={property.imageUrl} alt={property.name} />
        <div className="detail-hero-overlay" />
      </div>

      <div className="container detail-body">
        <div className="detail-main">
          <div className="detail-info">
            <div className="detail-header">
              <div>
                <p className="detail-location">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  {property.location}
                </p>
                <h1 className="detail-title">{property.name}</h1>
                {property.reviewCount > 0 && (
                  <div className="detail-rating">
                    <Stars rating={rating} />
                    <span>{rating.toFixed(1)}</span>
                    <span className="rating-sep" />
                    <span>
                      {property.reviewCount === 1
                        ? t('review_count', { count: property.reviewCount })
                        : t('review_count_plural', { count: property.reviewCount })}
                    </span>
                  </div>
                )}
              </div>
              <div className="detail-price-badge">
                <span className="big-price">${property.pricePerNight}</span>
                <span>{t('prop_night')}</span>
              </div>
            </div>

            <div className="detail-stats">
              <div className="stat-item">
                <span className="stat-kicker">{t('prop_beds')}</span>
                <span>{bedsLabel}</span>
              </div>
              <div className="stat-item">
                <span className="stat-kicker">{t('prop_guests')}</span>
                <span>{t('prop_up_to_guests', { count: property.maxGuests })}</span>
              </div>
            </div>

            <div className="detail-description">
              <h2>{t('prop_about')}</h2>
              <p>{property.description}</p>
            </div>

            {amenities.length > 0 && (
              <div className="detail-amenities">
                <h2>{t('prop_whats_included')}</h2>
                <div className="amenities-grid">
                  {amenities.map(amenity => (
                    <div key={amenity} className="amenity-item">
                      <span className="included-dot" /> {amenity}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews section */}
            <div className="detail-reviews">
              <h2>
                {property.reviewCount > 0 ? (
                  <>
                    <Stars rating={rating} />
                    {t('review_avg', { rating: rating.toFixed(1) })} &mdash; {property.reviewCount === 1
                      ? t('review_count', { count: property.reviewCount })
                      : t('review_count_plural', { count: property.reviewCount })}
                  </>
                ) : t('review_title')}
              </h2>

              {reviews.length > 0 ? (
                <div className="reviews-grid">
                  {reviews.map(review => (
                    <div key={review.id} className="review-card">
                      <div className="review-header">
                        <div className="reviewer-avatar">{review.userName[0]}</div>
                        <div>
                          <strong>{review.userName}</strong>
                          <div className="review-date">{new Date(review.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}</div>
                        </div>
                      </div>
                      <Stars rating={review.rating} size="sm" />
                      <p>{review.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-reviews-msg">{t('prop_no_reviews')}</p>
              )}

              {/* Write a review form */}
              <ReviewForm propertyId={Number(id)} onSuccess={loadProperty} />
            </div>
          </div>

          <div className="booking-widget card">
            <div className="booking-header">
              <div>
                <span className="big-price">${property.pricePerNight}</span>
                <span className="price-per"> {t('prop_night')}</span>
              </div>
              {property.reviewCount > 0 && (
                <span className="booking-rating">{t('common_rating', { rating: rating.toFixed(1) })}</span>
              )}
            </div>

            <form onSubmit={handleBook} className="booking-form">
              <div className="date-inputs">
                <div className="form-group">
                  <label className="form-label">{t('prop_check_in')}</label>
                  <input className="form-input" type="date" required
                    min={today()}
                    value={booking.checkIn}
                    onChange={event => setBooking(current => ({ ...current, checkIn: event.target.value, checkOut: '' }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('prop_check_out')}</label>
                  <input className="form-input" type="date" required
                    min={booking.checkIn ? addOneDay(booking.checkIn) : today()}
                    value={booking.checkOut}
                    onChange={event => setBooking(current => ({ ...current, checkOut: event.target.value }))}
                  />
                </div>
              </div>

              {availability.message && (
                <div className={`availability-note ${availability.status}`}>
                  {availability.message}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">{t('prop_guests_max', { max: property.maxGuests })}</label>
                <input className="form-input" type="number" min="1" max={property.maxGuests} required
                  value={booking.guests}
                  onChange={event => setBooking(current => ({ ...current, guests: event.target.value }))}
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t('prop_notes')}</label>
                <textarea className="form-input" rows="2" placeholder={t('prop_notes_placeholder')}
                  value={booking.notes}
                  onChange={event => setBooking(current => ({ ...current, notes: event.target.value }))}
                  style={{ resize: 'none' }}
                />
              </div>

              {nights > 0 && (
                <div className="price-breakdown">
                  <div className="price-row">
                    <span>${property.pricePerNight} x {nightsLabel}</span>
                    <span>${totalPrice}</span>
                  </div>
                  <div className="price-row total">
                    <strong>{t('prop_total')}</strong>
                    <strong>${totalPrice}</strong>
                  </div>
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={!canSubmit}>
                {bookingLoading ? <span className="spinner light" /> : null}
                {user ? (bookingLoading ? t('prop_reserving') : t('prop_reserve')) : t('prop_sign_in_book')}
              </button>
              {!user && <p className="booking-note">{t('prop_sign_in_redirect')}</p>}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
