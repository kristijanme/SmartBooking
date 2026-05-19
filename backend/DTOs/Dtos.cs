using System.ComponentModel.DataAnnotations;
using SmartBooking.API.Models;

namespace SmartBooking.API.DTOs;

// Auth
public class RegisterDto
{
    [Required, StringLength(120, MinimumLength = 2)]
    public string Name { get; init; } = string.Empty;

    [Required, EmailAddress, StringLength(256)]
    public string Email { get; init; } = string.Empty;

    [Required, StringLength(128), SmartBooking.API.Models.StrongPassword]
    public string Password { get; init; } = string.Empty;
}

public class LoginDto
{
    [Required, EmailAddress, StringLength(256)]
    public string Email { get; init; } = string.Empty;

    [Required, StringLength(128, MinimumLength = 8)]
    public string Password { get; init; } = string.Empty;
}

public record AuthResponseDto(string Token, UserDto User);

// User
public record UserDto(int Id, string Name, string Email, string Role);

// Property
public record PropertyDto(
    int Id, string Name, string Description, string Location,
    decimal PricePerNight, int MaxGuests, int Bedrooms,
    string ImageUrl, string Amenities, bool IsActive,
    double AverageRating, int ReviewCount
);

public record PropertyDetailsDto(PropertyDto Property, IReadOnlyList<ReviewDto> Reviews);

public class PropertySearchDto : IValidatableObject
{
    [StringLength(120)]
    public string? Location { get; init; }

    [Range(1, 50)]
    public int? Guests { get; init; }

    public DateTime? CheckIn { get; init; }
    public DateTime? CheckOut { get; init; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (CheckIn.HasValue != CheckOut.HasValue)
        {
            yield return new ValidationResult(
                "Both check-in and check-out are required when filtering by dates.",
                new[] { nameof(CheckIn), nameof(CheckOut) });
        }

        if (CheckIn.HasValue && CheckOut.HasValue)
        {
            if (CheckIn.Value.Date < DateTime.UtcNow.Date)
            {
                yield return new ValidationResult(
                    "Check-in date cannot be in the past.",
                    new[] { nameof(CheckIn) });
            }

            if (CheckOut.Value.Date <= CheckIn.Value.Date)
            {
                yield return new ValidationResult(
                    "Check-out must be after check-in.",
                    new[] { nameof(CheckOut) });
            }
        }
    }
}

public class CreatePropertyDto
{
    [Required, StringLength(140, MinimumLength = 3)]
    public string Name { get; init; } = string.Empty;

    [Required, StringLength(2000, MinimumLength = 20)]
    public string Description { get; init; } = string.Empty;

    [Required, StringLength(140, MinimumLength = 2)]
    public string Location { get; init; } = string.Empty;

    [Range(1, 10000)]
    public decimal PricePerNight { get; init; }

    [Range(1, 50)]
    public int MaxGuests { get; init; }

    [Range(0, 50)]
    public int Bedrooms { get; init; }

    [Required, Url, StringLength(1000)]
    public string ImageUrl { get; init; } = string.Empty;

    [StringLength(1000)]
    public string Amenities { get; init; } = string.Empty;
}

// Reservation
public class CreateReservationDto : IValidatableObject
{
    [Range(1, int.MaxValue)]
    public int PropertyId { get; init; }

    [Required]
    public DateTime? CheckIn { get; init; }

    [Required]
    public DateTime? CheckOut { get; init; }

    [Range(1, 50)]
    public int Guests { get; init; }

    [StringLength(500)]
    public string? Notes { get; init; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (!CheckIn.HasValue || !CheckOut.HasValue)
        {
            yield break;
        }

        if (CheckIn.Value.Date < DateTime.UtcNow.Date)
        {
            yield return new ValidationResult(
                "Check-in date cannot be in the past.",
                new[] { nameof(CheckIn) });
        }

        if (CheckOut.Value.Date <= CheckIn.Value.Date)
        {
            yield return new ValidationResult(
                "Check-out must be after check-in.",
                new[] { nameof(CheckOut) });
        }
    }
}

public record ReservationDto(
    int Id, int PropertyId, string PropertyName, string PropertyLocation, string PropertyImage,
    DateTime CheckIn, DateTime CheckOut, int Guests,
    decimal TotalPrice, string Status, DateTime CreatedAt, string? Notes
);

public record AdminReservationDto(ReservationDto Reservation, UserDto User);

public class UpdateReservationStatusDto : IValidatableObject
{
    [Required]
    public string Status { get; init; } = string.Empty;

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (!ReservationStatuses.IsValid(Status))
        {
            yield return new ValidationResult(
                $"Status must be one of: {string.Join(", ", ReservationStatuses.All)}.",
                new[] { nameof(Status) });
        }
    }
}

// Review
public class CreateReviewDto
{
    [Range(1, int.MaxValue)]
    public int PropertyId { get; init; }

    [Range(1, 5)]
    public int Rating { get; init; }

    [Required, StringLength(1000, MinimumLength = 2)]
    public string Comment { get; init; } = string.Empty;
}

public record ReviewDto(int Id, string UserName, int Rating, string Comment, DateTime CreatedAt);
