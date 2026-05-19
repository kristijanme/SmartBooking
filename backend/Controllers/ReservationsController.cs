using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartBooking.API.DTOs;
using SmartBooking.API.Models;
using SmartBooking.API.Services;

namespace SmartBooking.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReservationsController : ControllerBase
{
    private readonly IReservationService _reservationService;

    public ReservationsController(IReservationService reservationService) =>
        _reservationService = reservationService;

    private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private bool IsAdmin() => User.IsInRole(UserRoles.Admin);

    [HttpGet("my")]
    public async Task<ActionResult<IReadOnlyList<ReservationDto>>> GetMyReservations(
        CancellationToken cancellationToken) =>
        Ok(await _reservationService.GetMyReservationsAsync(GetUserId(), cancellationToken));

    [HttpGet]
    [Authorize(Roles = UserRoles.Admin)]
    public async Task<ActionResult<IReadOnlyList<AdminReservationDto>>> GetAll(
        CancellationToken cancellationToken) =>
        Ok(await _reservationService.GetAllAsync(cancellationToken));

    [HttpPost]
    public async Task<ActionResult<ReservationDto>> Create(
        CreateReservationDto dto,
        CancellationToken cancellationToken)
    {
        var reservation = await _reservationService.CreateAsync(dto, GetUserId(), cancellationToken);
        return CreatedAtAction(nameof(GetMyReservations), reservation);
    }

    [HttpPatch("{id}/cancel")]
    public async Task<IActionResult> Cancel(int id, CancellationToken cancellationToken)
    {
        await _reservationService.CancelAsync(id, GetUserId(), IsAdmin(), cancellationToken);
        return Ok(new { message = "Reservation cancelled successfully." });
    }

    [HttpPatch("{id}/status")]
    [Authorize(Roles = UserRoles.Admin)]
    public async Task<IActionResult> UpdateStatus(
        int id,
        UpdateReservationStatusDto dto,
        CancellationToken cancellationToken)
    {
        await _reservationService.UpdateStatusAsync(id, dto, cancellationToken);
        return Ok(new { message = "Status updated." });
    }
}
