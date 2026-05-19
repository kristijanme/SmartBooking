export default function Stars({ rating, size = 'md' }) {
  return (
    <div className="stars" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map(value => (
        <svg key={value}
          className={`star ${value <= Math.round(rating) ? 'filled' : 'empty'} ${size}`}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M12 2.7l2.8 5.7 6.3.9-4.6 4.5 1.1 6.3L12 17.1 6.4 20.1l1.1-6.3-4.6-4.5 6.3-.9L12 2.7z" />
        </svg>
      ))}
    </div>
  );
}
