import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createReview, getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

function StarPicker({ value, onChange }) {
  const { t } = useTranslation();
  const [hovered, setHovered] = useState(0);

  return (
    <div className="star-picker" role="group" aria-label={t('review_your_rating')}>
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type="button"
          className={`star-pick-btn ${star <= (hovered || value) ? 'filled' : ''}`}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(star)}
          aria-label={`${star} star${star !== 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}
      {!value && !hovered && (
        <span className="star-pick-hint">{t('review_tap_star')}</span>
      )}
    </div>
  );
}

export default function ReviewForm({ propertyId, onSuccess }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!user) {
    return (
      <div className="review-login-notice">
        <span>{t('review_login_required')}</span>
      </div>
    );
  }

  if (success) {
    return (
      <div className="review-success">
        <span className="review-success-icon">✓</span>
        {t('review_submitted')}
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) {
      setError(t('review_your_rating') + ' is required.');
      return;
    }
    if (comment.trim().length < 2) {
      setError('Comment must be at least 2 characters.');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await createReview({ propertyId, rating, comment: comment.trim() });
      setSuccess(true);
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not submit review. You may only review properties you have stayed at.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="review-form-wrap">
      <h3 className="review-form-title">{t('review_write')}</h3>
      <form onSubmit={handleSubmit} className="review-form">
        {error && <div className="auth-error">{error}</div>}
        <div className="form-group">
          <label className="form-label">{t('review_your_rating')}</label>
          <StarPicker value={rating} onChange={setRating} />
        </div>
        <div className="form-group">
          <label className="form-label">{t('review_your_comment')}</label>
          <textarea
            className="form-input"
            rows="3"
            placeholder={t('review_comment_placeholder')}
            value={comment}
            onChange={e => setComment(e.target.value)}
            required
            minLength={2}
            style={{ resize: 'vertical' }}
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || !rating}
        >
          {loading ? <span className="spinner light" /> : null}
          {loading ? t('review_submitting') : t('review_submit')}
        </button>
      </form>
    </div>
  );
}
