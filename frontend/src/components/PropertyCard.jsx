import { Link } from 'react-router-dom';
import Stars from './Stars';
import './PropertyCard.css';

export default function PropertyCard({ property }) {
  const amenityList = property.amenities?.split(',').slice(0, 3) || [];

  return (
    <Link to={`/properties/${property.id}`} className="property-card card">
      <div className="property-image">
        <img src={property.imageUrl} alt={property.name} loading="lazy" />
        <div className="property-price">
          <span className="price-amount">${property.pricePerNight}</span>
          <span className="price-unit">/ night</span>
        </div>
      </div>
      <div className="property-info">
        <div className="property-header">
          <h3 className="property-name">{property.name}</h3>
          {property.reviewCount > 0 && (
            <div className="property-rating">
              <Stars rating={property.averageRating} size="sm" />
              <span className="rating-count">{property.reviewCount}</span>
            </div>
          )}
        </div>
        <p className="property-location">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          {property.location}
        </p>
        <div className="property-meta">
          <span>{property.bedrooms} bed{property.bedrooms !== 1 ? 's' : ''}</span>
          <span className="meta-separator" aria-hidden="true" />
          <span>Up to {property.maxGuests} guests</span>
        </div>
        {amenityList.length > 0 && (
          <div className="property-amenities">
            {amenityList.map(amenity => (
              <span key={amenity} className="amenity-tag">{amenity.trim()}</span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
