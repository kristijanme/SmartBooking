using Microsoft.EntityFrameworkCore;
using SmartBooking.API.Models;

namespace SmartBooking.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Property> Properties => Set<Property>();
    public DbSet<Reservation> Reservations => Set<Reservation>();
    public DbSet<Review> Reviews => Set<Review>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(user => user.Email).IsUnique();
            entity.Property(user => user.Name).HasMaxLength(120).IsRequired();
            entity.Property(user => user.Email).HasMaxLength(256).IsRequired();
            entity.Property(user => user.PasswordHash).HasMaxLength(512).IsRequired();
            entity.Property(user => user.Role).HasMaxLength(32).HasDefaultValue(UserRoles.User).IsRequired();

            entity.ToTable(table =>
                table.HasCheckConstraint("CK_Users_Role", "[Role] IN ('User', 'Admin')"));
        });

        modelBuilder.Entity<Property>(entity =>
        {
            entity.HasIndex(property => new { property.IsActive, property.Location });
            entity.Property(property => property.Name).HasMaxLength(140).IsRequired();
            entity.Property(property => property.Description).HasMaxLength(2000).IsRequired();
            entity.Property(property => property.Location).HasMaxLength(140).IsRequired();
            entity.Property(property => property.PricePerNight).HasPrecision(18, 2);
            entity.Property(property => property.ImageUrl).HasMaxLength(1000).IsRequired();
            entity.Property(property => property.Amenities).HasMaxLength(1000);

            entity.ToTable(table =>
            {
                table.HasCheckConstraint("CK_Properties_PricePerNight", "[PricePerNight] > 0");
                table.HasCheckConstraint("CK_Properties_MaxGuests", "[MaxGuests] BETWEEN 1 AND 50");
                table.HasCheckConstraint("CK_Properties_Bedrooms", "[Bedrooms] BETWEEN 0 AND 50");
            });
        });

        modelBuilder.Entity<Reservation>(entity =>
        {
            entity.HasIndex(reservation => new { reservation.PropertyId, reservation.CheckIn, reservation.CheckOut, reservation.Status });
            entity.HasIndex(reservation => new { reservation.UserId, reservation.CreatedAt });
            entity.Property(reservation => reservation.TotalPrice).HasPrecision(18, 2);
            entity.Property(reservation => reservation.Status).HasMaxLength(32).HasDefaultValue(ReservationStatuses.Pending).IsRequired();
            entity.Property(reservation => reservation.Notes).HasMaxLength(500);

            entity.HasOne(reservation => reservation.User)
                .WithMany(user => user.Reservations)
                .HasForeignKey(reservation => reservation.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(reservation => reservation.Property)
                .WithMany(property => property.Reservations)
                .HasForeignKey(reservation => reservation.PropertyId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.ToTable(table =>
            {
                table.HasCheckConstraint("CK_Reservations_DateRange", "[CheckOut] > [CheckIn]");
                table.HasCheckConstraint("CK_Reservations_Guests", "[Guests] BETWEEN 1 AND 50");
                table.HasCheckConstraint("CK_Reservations_TotalPrice", "[TotalPrice] >= 0");
                table.HasCheckConstraint("CK_Reservations_Status", "[Status] IN ('Pending', 'Confirmed', 'Cancelled')");
            });
        });

        modelBuilder.Entity<Review>(entity =>
        {
            entity.HasIndex(review => new { review.UserId, review.PropertyId }).IsUnique();
            entity.HasIndex(review => new { review.PropertyId, review.CreatedAt });
            entity.Property(review => review.Comment).HasMaxLength(1000).IsRequired();

            entity.HasOne(review => review.User)
                .WithMany(user => user.Reviews)
                .HasForeignKey(review => review.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(review => review.Property)
                .WithMany(property => property.Reviews)
                .HasForeignKey(review => review.PropertyId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.ToTable(table =>
                table.HasCheckConstraint("CK_Reviews_Rating", "[Rating] BETWEEN 1 AND 5"));
        });

        var seedCreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc);

        // Seed data
        modelBuilder.Entity<Property>().HasData(
            new Property { Id = 1, Name = "Sunset Villa", Description = "Stunning villa with panoramic sea views, private pool, and luxury interiors.", Location = "Ohrid, Macedonia", PricePerNight = 120, MaxGuests = 6, Bedrooms = 3, ImageUrl = "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800", Amenities = "Pool,WiFi,Parking,Kitchen,Air Conditioning", IsActive = true, CreatedAt = seedCreatedAt },
            new Property { Id = 2, Name = "Mountain Retreat", Description = "Cozy cabin nestled in pine forests with a fireplace and breathtaking mountain views.", Location = "Mavrovo, Macedonia", PricePerNight = 75, MaxGuests = 4, Bedrooms = 2, ImageUrl = "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=800", Amenities = "Fireplace,WiFi,Hiking Trails,Kitchen", IsActive = true, CreatedAt = seedCreatedAt },
            new Property { Id = 3, Name = "City Loft", Description = "Modern loft apartment in the heart of the city with designer furniture and rooftop access.", Location = "Skopje, Macedonia", PricePerNight = 55, MaxGuests = 2, Bedrooms = 1, ImageUrl = "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800", Amenities = "WiFi,Gym,Rooftop,Concierge", IsActive = true, CreatedAt = seedCreatedAt },
            new Property { Id = 4, Name = "Lake House", Description = "Charming lakeside property with private dock, kayaks included, and stunning sunsets.", Location = "Dojran, Macedonia", PricePerNight = 95, MaxGuests = 8, Bedrooms = 4, ImageUrl = "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800", Amenities = "Lake Access,Kayaks,BBQ,WiFi,Parking", IsActive = true, CreatedAt = seedCreatedAt },
            new Property { Id = 5, Name = "Heritage Apartment", Description = "Beautifully restored old-town apartment with original stone walls and modern comforts.", Location = "Ohrid Old Town, Macedonia", PricePerNight = 65, MaxGuests = 4, Bedrooms = 2, ImageUrl = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800", Amenities = "WiFi,Historic Views,Kitchen,Air Conditioning", IsActive = true, CreatedAt = seedCreatedAt },
            new Property { Id = 6, Name = "Vineyard Cottage", Description = "Romantic cottage surrounded by vineyards, wine tasting included, harvest season events.", Location = "Tikves, Macedonia", PricePerNight = 85, MaxGuests = 2, Bedrooms = 1, ImageUrl = "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800", Amenities = "Wine Tasting,WiFi,Garden,Breakfast", IsActive = true, CreatedAt = seedCreatedAt }
        );
    }
}
