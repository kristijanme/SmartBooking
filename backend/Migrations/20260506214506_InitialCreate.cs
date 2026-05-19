using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace SmartBooking.API.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Properties",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(140)", maxLength: 140, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: false),
                    Location = table.Column<string>(type: "nvarchar(140)", maxLength: 140, nullable: false),
                    PricePerNight = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    MaxGuests = table.Column<int>(type: "int", nullable: false),
                    Bedrooms = table.Column<int>(type: "int", nullable: false),
                    ImageUrl = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    Amenities = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Properties", x => x.Id);
                    table.CheckConstraint("CK_Properties_Bedrooms", "[Bedrooms] BETWEEN 0 AND 50");
                    table.CheckConstraint("CK_Properties_MaxGuests", "[MaxGuests] BETWEEN 1 AND 50");
                    table.CheckConstraint("CK_Properties_PricePerNight", "[PricePerNight] > 0");
                });

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    PasswordHash = table.Column<string>(type: "nvarchar(512)", maxLength: 512, nullable: false),
                    Role = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false, defaultValue: "User"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Id);
                    table.CheckConstraint("CK_Users_Role", "[Role] IN ('User', 'Admin')");
                });

            migrationBuilder.CreateTable(
                name: "Reservations",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    PropertyId = table.Column<int>(type: "int", nullable: false),
                    CheckIn = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CheckOut = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Guests = table.Column<int>(type: "int", nullable: false),
                    TotalPrice = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    Status = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false, defaultValue: "Pending"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Reservations", x => x.Id);
                    table.CheckConstraint("CK_Reservations_DateRange", "[CheckOut] > [CheckIn]");
                    table.CheckConstraint("CK_Reservations_Guests", "[Guests] BETWEEN 1 AND 50");
                    table.CheckConstraint("CK_Reservations_Status", "[Status] IN ('Pending', 'Confirmed', 'Cancelled')");
                    table.CheckConstraint("CK_Reservations_TotalPrice", "[TotalPrice] >= 0");
                    table.ForeignKey(
                        name: "FK_Reservations_Properties_PropertyId",
                        column: x => x.PropertyId,
                        principalTable: "Properties",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Reservations_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Reviews",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    PropertyId = table.Column<int>(type: "int", nullable: false),
                    Rating = table.Column<int>(type: "int", nullable: false),
                    Comment = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Reviews", x => x.Id);
                    table.CheckConstraint("CK_Reviews_Rating", "[Rating] BETWEEN 1 AND 5");
                    table.ForeignKey(
                        name: "FK_Reviews_Properties_PropertyId",
                        column: x => x.PropertyId,
                        principalTable: "Properties",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Reviews_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "Properties",
                columns: new[] { "Id", "Amenities", "Bedrooms", "CreatedAt", "Description", "ImageUrl", "IsActive", "Location", "MaxGuests", "Name", "PricePerNight" },
                values: new object[,]
                {
                    { 1, "Pool,WiFi,Parking,Kitchen,Air Conditioning", 3, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Stunning villa with panoramic sea views, private pool, and luxury interiors.", "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800", true, "Ohrid, Macedonia", 6, "Sunset Villa", 120m },
                    { 2, "Fireplace,WiFi,Hiking Trails,Kitchen", 2, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Cozy cabin nestled in pine forests with a fireplace and breathtaking mountain views.", "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=800", true, "Mavrovo, Macedonia", 4, "Mountain Retreat", 75m },
                    { 3, "WiFi,Gym,Rooftop,Concierge", 1, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Modern loft apartment in the heart of the city with designer furniture and rooftop access.", "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800", true, "Skopje, Macedonia", 2, "City Loft", 55m },
                    { 4, "Lake Access,Kayaks,BBQ,WiFi,Parking", 4, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Charming lakeside property with private dock, kayaks included, and stunning sunsets.", "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800", true, "Dojran, Macedonia", 8, "Lake House", 95m },
                    { 5, "WiFi,Historic Views,Kitchen,Air Conditioning", 2, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Beautifully restored old-town apartment with original stone walls and modern comforts.", "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800", true, "Ohrid Old Town, Macedonia", 4, "Heritage Apartment", 65m },
                    { 6, "Wine Tasting,WiFi,Garden,Breakfast", 1, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Romantic cottage surrounded by vineyards, wine tasting included, harvest season events.", "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800", true, "Tikves, Macedonia", 2, "Vineyard Cottage", 85m }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Properties_IsActive_Location",
                table: "Properties",
                columns: new[] { "IsActive", "Location" });

            migrationBuilder.CreateIndex(
                name: "IX_Reservations_PropertyId_CheckIn_CheckOut_Status",
                table: "Reservations",
                columns: new[] { "PropertyId", "CheckIn", "CheckOut", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_Reservations_UserId_CreatedAt",
                table: "Reservations",
                columns: new[] { "UserId", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_Reviews_PropertyId_CreatedAt",
                table: "Reviews",
                columns: new[] { "PropertyId", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_Reviews_UserId_PropertyId",
                table: "Reviews",
                columns: new[] { "UserId", "PropertyId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Users_Email",
                table: "Users",
                column: "Email",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Reservations");

            migrationBuilder.DropTable(
                name: "Reviews");

            migrationBuilder.DropTable(
                name: "Properties");

            migrationBuilder.DropTable(
                name: "Users");
        }
    }
}
