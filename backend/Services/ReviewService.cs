using Microsoft.EntityFrameworkCore;
using SmartBooking.API.Data;
using SmartBooking.API.DTOs;
using SmartBooking.API.Exceptions;
using SmartBooking.API.Models;

namespace SmartBooking.API.Services;

public interface IReviewService
{
    Task CreateAsync(CreateReviewDto dto, int userId, CancellationToken cancellationToken = default);
}

public class ReviewService : IReviewService
{
    private readonly AppDbContext _db;

    public ReviewService(AppDbContext db) => _db = db;

    public async Task CreateAsync(
        CreateReviewDto dto,
        int userId,
        CancellationToken cancellationToken = default)
    {
        var propertyExists = await _db.Properties.AnyAsync(
            property => property.Id == dto.PropertyId && property.IsActive,
            cancellationToken);

        if (!propertyExists)
        {
            throw new NotFoundException("Property not found.");
        }

        var hasStayed = await _db.Reservations.AnyAsync(reservation =>
            reservation.UserId == userId &&
            reservation.PropertyId == dto.PropertyId &&
            reservation.Status == ReservationStatuses.Confirmed &&
            reservation.CheckOut.Date < DateTime.UtcNow.Date,
            cancellationToken);

        if (!hasStayed)
        {
            throw new AppValidationException("You can only review properties you've stayed at.");
        }

        var alreadyReviewed = await _db.Reviews.AnyAsync(review =>
            review.UserId == userId &&
            review.PropertyId == dto.PropertyId,
            cancellationToken);

        if (alreadyReviewed)
        {
            throw new ConflictException("You have already reviewed this property.");
        }

        var review = new Review
        {
            UserId = userId,
            PropertyId = dto.PropertyId,
            Rating = dto.Rating,
            Comment = dto.Comment.Trim()
        };

        _db.Reviews.Add(review);
        await _db.SaveChangesAsync(cancellationToken);
    }
}
