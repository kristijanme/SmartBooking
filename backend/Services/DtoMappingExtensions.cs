using SmartBooking.API.DTOs;
using SmartBooking.API.Models;

namespace SmartBooking.API.Services;

internal static class DtoMappingExtensions
{
    public static UserDto ToDto(this User user) =>
        new(user.Id, user.Name, user.Email, user.Role);

    public static PropertyDto ToDto(this Property property)
    {
        var averageRating = property.Reviews.Any()
            ? Math.Round(property.Reviews.Average(review => review.Rating), 1)
            : 0;

        return new PropertyDto(
            property.Id,
            property.Name,
            property.Description,
            property.Location,
            property.PricePerNight,
            property.MaxGuests,
            property.Bedrooms,
            property.ImageUrl,
            property.Amenities,
            property.IsActive,
            averageRating,
            property.Reviews.Count);
    }

    public static ReservationDto ToDto(this Reservation reservation) =>
        new(
            reservation.Id,
            reservation.PropertyId,
            reservation.Property.Name,
            reservation.Property.Location,
            reservation.Property.ImageUrl,
            reservation.CheckIn,
            reservation.CheckOut,
            reservation.Guests,
            reservation.TotalPrice,
            reservation.Status,
            reservation.CreatedAt,
            reservation.Notes);

    public static ReviewDto ToDto(this Review review) =>
        new(review.Id, review.User.Name, review.Rating, review.Comment, review.CreatedAt);
}
