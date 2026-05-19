using Microsoft.EntityFrameworkCore;
using SmartBooking.API.Data;
using SmartBooking.API.DTOs;
using SmartBooking.API.Exceptions;
using SmartBooking.API.Models;

namespace SmartBooking.API.Services;

public interface IPropertyService
{
    Task<IReadOnlyList<PropertyDto>> GetAllAsync(PropertySearchDto filters, CancellationToken cancellationToken = default);
    Task<PropertyDetailsDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<PropertyDto> CreateAsync(CreatePropertyDto dto, CancellationToken cancellationToken = default);
    Task DeactivateAsync(int id, CancellationToken cancellationToken = default);
    Task<bool> CheckAvailabilityAsync(int id, DateTime checkIn, DateTime checkOut, CancellationToken cancellationToken = default);
}

public class PropertyService : IPropertyService
{
    private readonly AppDbContext _db;

    public PropertyService(AppDbContext db) => _db = db;

    public async Task<IReadOnlyList<PropertyDto>> GetAllAsync(
        PropertySearchDto filters,
        CancellationToken cancellationToken = default)
    {
        var query = _db.Properties
            .AsNoTracking()
            .Include(property => property.Reviews)
            .Where(property => property.IsActive);

        if (!string.IsNullOrWhiteSpace(filters.Location))
        {
            var location = filters.Location.Trim();
            query = query.Where(property => EF.Functions.Like(property.Location, $"%{location}%"));
        }

        if (filters.Guests.HasValue)
        {
            query = query.Where(property => property.MaxGuests >= filters.Guests.Value);
        }

        if (filters.CheckIn.HasValue && filters.CheckOut.HasValue)
        {
            var checkIn = filters.CheckIn.Value.Date;
            var checkOut = filters.CheckOut.Value.Date;

            query = query.Where(property => !property.Reservations.Any(reservation =>
                reservation.Status != ReservationStatuses.Cancelled &&
                reservation.CheckIn < checkOut &&
                reservation.CheckOut > checkIn));
        }

        var properties = await query
            .OrderBy(property => property.Location)
            .ThenBy(property => property.PricePerNight)
            .ToListAsync(cancellationToken);

        return properties.Select(property => property.ToDto()).ToList();
    }

    public async Task<PropertyDetailsDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var property = await _db.Properties
            .AsNoTracking()
            .Include(p => p.Reviews)
            .ThenInclude(review => review.User)
            .FirstOrDefaultAsync(property => property.Id == id && property.IsActive, cancellationToken);

        if (property is null)
        {
            throw new NotFoundException("Property not found.");
        }

        var reviews = property.Reviews
            .OrderByDescending(review => review.CreatedAt)
            .Select(review => review.ToDto())
            .ToList();

        return new PropertyDetailsDto(property.ToDto(), reviews);
    }

    public async Task<PropertyDto> CreateAsync(CreatePropertyDto dto, CancellationToken cancellationToken = default)
    {
        var property = new Property
        {
            Name = dto.Name.Trim(),
            Description = dto.Description.Trim(),
            Location = dto.Location.Trim(),
            PricePerNight = dto.PricePerNight,
            MaxGuests = dto.MaxGuests,
            Bedrooms = dto.Bedrooms,
            ImageUrl = dto.ImageUrl.Trim(),
            Amenities = NormalizeAmenities(dto.Amenities),
            IsActive = true
        };

        _db.Properties.Add(property);
        await _db.SaveChangesAsync(cancellationToken);

        return property.ToDto();
    }

    public async Task DeactivateAsync(int id, CancellationToken cancellationToken = default)
    {
        var property = await _db.Properties.FirstOrDefaultAsync(p => p.Id == id, cancellationToken);

        if (property is null)
        {
            throw new NotFoundException("Property not found.");
        }

        property.IsActive = false;
        await _db.SaveChangesAsync(cancellationToken);
    }

    public async Task<bool> CheckAvailabilityAsync(
        int id,
        DateTime checkIn,
        DateTime checkOut,
        CancellationToken cancellationToken = default)
    {
        if (checkIn.Date < DateTime.UtcNow.Date)
        {
            throw new AppValidationException("Check-in date cannot be in the past.");
        }

        if (checkOut.Date <= checkIn.Date)
        {
            throw new AppValidationException("Check-out must be after check-in.");
        }

        var exists = await _db.Properties.AnyAsync(
            property => property.Id == id && property.IsActive,
            cancellationToken);

        if (!exists)
        {
            throw new NotFoundException("Property not found.");
        }

        return !await HasReservationConflictAsync(id, checkIn.Date, checkOut.Date, cancellationToken);
    }

    private Task<bool> HasReservationConflictAsync(
        int propertyId,
        DateTime checkIn,
        DateTime checkOut,
        CancellationToken cancellationToken) =>
        _db.Reservations.AnyAsync(reservation =>
            reservation.PropertyId == propertyId &&
            reservation.Status != ReservationStatuses.Cancelled &&
            reservation.CheckIn < checkOut &&
            reservation.CheckOut > checkIn,
            cancellationToken);

    private static string NormalizeAmenities(string amenities) =>
        string.Join(",", amenities
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Distinct(StringComparer.OrdinalIgnoreCase));
}
