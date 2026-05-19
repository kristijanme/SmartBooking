using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartBooking.API.DTOs;
using SmartBooking.API.Models;
using SmartBooking.API.Services;

namespace SmartBooking.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PropertiesController : ControllerBase
{
    private readonly IPropertyService _propertyService;

    public PropertiesController(IPropertyService propertyService) => _propertyService = propertyService;

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<PropertyDto>>> GetAll(
        [FromQuery] PropertySearchDto filters,
        CancellationToken cancellationToken) =>
        Ok(await _propertyService.GetAllAsync(filters, cancellationToken));

    [HttpGet("{id}")]
    public async Task<ActionResult<PropertyDetailsDto>> GetById(
        int id,
        CancellationToken cancellationToken) =>
        Ok(await _propertyService.GetByIdAsync(id, cancellationToken));

    [HttpPost]
    [Authorize(Roles = UserRoles.Admin)]
    public async Task<ActionResult<PropertyDto>> Create(
        CreatePropertyDto dto,
        CancellationToken cancellationToken)
    {
        var property = await _propertyService.CreateAsync(dto, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = property.Id }, property);
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = UserRoles.Admin)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await _propertyService.DeactivateAsync(id, cancellationToken);
        return NoContent();
    }

    [HttpGet("{id}/availability")]
    public async Task<IActionResult> CheckAvailability(
        int id,
        [FromQuery] DateTime checkIn,
        [FromQuery] DateTime checkOut,
        CancellationToken cancellationToken) =>
        Ok(new
        {
            available = await _propertyService.CheckAvailabilityAsync(
                id,
                checkIn,
                checkOut,
                cancellationToken)
        });
}
