using System.Data;
using Microsoft.EntityFrameworkCore;
using SmartBooking.API.Data;
using SmartBooking.API.DTOs;
using SmartBooking.API.Exceptions;
using SmartBooking.API.Models;

namespace SmartBooking.API.Services;

public interface IReservationService
{
    Task<IReadOnlyList<ReservationDto>> GetMyReservationsAsync(int userId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<AdminReservationDto>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<ReservationDto> CreateAsync(CreateReservationDto dto, int userId, CancellationToken cancellationToken = default);
    Task CancelAsync(int id, int userId, bool isAdmin, CancellationToken cancellationToken = default);
    Task UpdateStatusAsync(int id, UpdateReservationStatusDto dto, CancellationToken cancellationToken = default);
}

public class ReservationService : IReservationService
{
    private readonly AppDbContext _db;

    public ReservationService(AppDbContext db) => _db = db;

    public async Task<IReadOnlyList<ReservationDto>> GetMyReservationsAsync(
        int userId,
        CancellationToken cancellationToken = default)
    {
        var reservations = await _db.Reservations
            .AsNoTracking()
            .Where(reservation => reservation.UserId == userId)
            .Include(reservation => reservation.Property)
            .OrderByDescending(reservation => reservation.CreatedAt)
            .ToListAsync(cancellationToken);

        return reservations.Select(reservation => reservation.ToDto()).ToList();
    }

    public async Task<IReadOnlyList<AdminReservationDto>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var reservations = await _db.Reservations
            .AsNoTracking()
            .Include(reservation => reservation.Property)
            .Include(reservation => reservation.User)
            .OrderByDescending(reservation => reservation.CreatedAt)
            .ToListAsync(cancellationToken);

        return reservations
            .Select(reservation => new AdminReservationDto(
                reservation.ToDto(),
                reservation.User.ToDto()))
            .ToList();
    }

    public async Task<ReservationDto> CreateAsync(
        CreateReservationDto dto,
        int userId,
        CancellationToken cancellationToken = default)
    {
        var checkIn = dto.CheckIn!.Value.Date;
        var checkOut = dto.CheckOut!.Value.Date;

        await using var transaction = await _db.Database.BeginTransactionAsync(
            IsolationLevel.Serializable,
            cancellationToken);

        var property = await _db.Properties
            .FirstOrDefaultAsync(p => p.Id == dto.PropertyId && p.IsActive, cancellationToken);

        if (property is null)
        {
            throw new NotFoundException("Property not found.");
        }

        if (dto.Guests > property.MaxGuests)
        {
            throw new AppValidationException($"Maximum guests allowed is {property.MaxGuests}.");
        }

        var conflict = await _db.Reservations.AnyAsync(reservation =>
            reservation.PropertyId == property.Id &&
            reservation.Status != ReservationStatuses.Cancelled &&
            reservation.CheckIn < checkOut &&
            reservation.CheckOut > checkIn,
            cancellationToken);

        if (conflict)
        {
            throw new ConflictException("Property is not available for the selected dates.");
        }

        var reservation = new Reservation
        {
            UserId = userId,
            PropertyId = property.Id,
            CheckIn = checkIn,
            CheckOut = checkOut,
            Guests = dto.Guests,
            TotalPrice = (checkOut - checkIn).Days * property.PricePerNight,
            Status = ReservationStatuses.Confirmed,
            Notes = string.IsNullOrWhiteSpace(dto.Notes) ? null : dto.Notes.Trim()
        };

        _db.Reservations.Add(reservation);
        await _db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        reservation.Property = property;
        return reservation.ToDto();
    }

    public async Task CancelAsync(
        int id,
        int userId,
        bool isAdmin,
        CancellationToken cancellationToken = default)
    {
        var reservation = await _db.Reservations.FindAsync(new object?[] { id }, cancellationToken);

        if (reservation is null)
        {
            throw new NotFoundException("Reservation not found.");
        }

        if (!isAdmin && reservation.UserId != userId)
        {
            throw new ForbiddenException("You can only cancel your own reservations.");
        }

        if (reservation.Status == ReservationStatuses.Cancelled)
        {
            throw new AppValidationException("Reservation is already cancelled.");
        }

        if (reservation.CheckIn.Date <= DateTime.UtcNow.Date)
        {
            throw new AppValidationException("Cannot cancel a reservation that has already started.");
        }

        reservation.Status = ReservationStatuses.Cancelled;
        await _db.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateStatusAsync(
        int id,
        UpdateReservationStatusDto dto,
        CancellationToken cancellationToken = default)
    {
        if (!ReservationStatuses.IsValid(dto.Status))
        {
            throw new AppValidationException($"Status must be one of: {string.Join(", ", ReservationStatuses.All)}.");
        }

        var reservation = await _db.Reservations.FindAsync(new object?[] { id }, cancellationToken);

        if (reservation is null)
        {
            throw new NotFoundException("Reservation not found.");
        }

        reservation.Status = dto.Status;
        await _db.SaveChangesAsync(cancellationToken);
    }
}
