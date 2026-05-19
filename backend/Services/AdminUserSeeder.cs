using Microsoft.EntityFrameworkCore;
using SmartBooking.API.Data;
using SmartBooking.API.Models;

namespace SmartBooking.API.Services;

public static class AdminUserSeeder
{
    public static async Task SeedAsync(IServiceProvider services)
    {
        var configuration = services.GetRequiredService<IConfiguration>();
        var logger = services
            .GetRequiredService<ILoggerFactory>()
            .CreateLogger("AdminUserSeeder");

        var email = configuration["AdminSeed:Email"];
        var password = configuration["AdminSeed:Password"];
        var name = configuration["AdminSeed:Name"] ?? "SmartBooking Admin";

        if (string.IsNullOrWhiteSpace(email) && string.IsNullOrWhiteSpace(password))
        {
            return;
        }

        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password) || password.Length < 8)
        {
            logger.LogWarning("AdminSeed was provided but is incomplete. Set AdminSeed__Email and AdminSeed__Password with at least 8 characters.");
            return;
        }

        var normalizedEmail = email.Trim().ToLowerInvariant();
        var db = services.GetRequiredService<AppDbContext>();
        var existing = await db.Users.FirstOrDefaultAsync(user => user.Email == normalizedEmail);

        if (existing is null)
        {
            db.Users.Add(new User
            {
                Name = name.Trim(),
                Email = normalizedEmail,
                Role = UserRoles.Admin,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(password)
            });
        }
        else if (existing.Role != UserRoles.Admin)
        {
            existing.Role = UserRoles.Admin;
        }
        else
        {
            return;
        }

        await db.SaveChangesAsync();
        logger.LogInformation("Admin user seed is ready for {Email}.", normalizedEmail);
    }
}
