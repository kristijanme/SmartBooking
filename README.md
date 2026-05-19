# SmartBooking

SmartBooking is a full-stack property booking system built with ASP.NET Core 8, Entity Framework Core, SQL Server, React, and Vite. It supports property discovery, JWT authentication, reservations, reviews, Admin/User roles, and business rules that prevent invalid bookings.

Live app: add your deployed Vercel URL here after deployment.  
Live API: add your deployed Render URL here after deployment.

## Tech Stack

- Backend: ASP.NET Core 8 Web API, EF Core, SQL Server, JWT Bearer auth, Swagger
- Frontend: React 18, Vite 8, Axios, React Router
- Database: SQL Server LocalDB for development, Azure SQL for production
- Deployment target: Render for backend, Vercel for frontend, Azure SQL for database

## Project Structure

```text
SmartBooking/
  backend/
    Controllers/   Thin HTTP endpoints
    Services/      Business logic and DTO mapping
    Middleware/    Global API exception handling
    Exceptions/    API exception types
    Models/        EF entities and role/status constants
    Data/          AppDbContext, schema rules, seed data
    DTOs/          Validated request/response models
  frontend/
    src/
      components/
      context/
      pages/
      services/
```

## Main Features

- Register/login with JWT authentication
- User and Admin roles
- Admin console for creating properties and managing reservation status
- Public property browsing with location, guest, and date availability filters
- Reservation creation with strict business rules
- Global API error responses with consistent `message`, `status`, and `traceId`
- DTO validation with DataAnnotations and custom date/status checks
- SQL indexes and check constraints for stricter data integrity
- Review rule: users can review only properties they have completed stays for

## Backend Rules

Reservations are rejected when:

- Check-in is in the past
- Check-out is not after check-in
- Guest count exceeds the property limit
- The property is inactive or missing
- Another active reservation overlaps the same property and date range

The reservation creation service runs the conflict check and insert inside a serializable transaction to reduce double-booking race conditions.

## Local Setup

### Prerequisites

- .NET 8 SDK
- Node.js 20.19+ or 22.12+ (required by Vite 8)
- SQL Server LocalDB or SQL Server Express

### Backend

```bash
cd backend
dotnet restore
dotnet ef migrations add InitialCreate
dotnet ef database update
dotnet run
```

API: `http://localhost:5000`  
Swagger: `http://localhost:5000/swagger`

### Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

App: `http://localhost:5173`

For macOS/Linux, use `cp .env.example .env` instead of `copy`.

## Configuration

Backend settings can be provided through environment variables in production:

```text
ConnectionStrings__DefaultConnection=Server=...;Database=SmartBookingDb;User Id=...;Password=...;Encrypt=True;
Jwt__Key=replace-with-a-long-random-secret-at-least-32-characters
Jwt__Issuer=SmartBooking
Jwt__Audience=SmartBookingUsers
Frontend__Url=https://your-vercel-app.vercel.app
AdminSeed__Name=SmartBooking Admin
AdminSeed__Email=admin@example.com
AdminSeed__Password=replace-with-a-strong-password
```

Do not commit real secrets. Use Render/Vercel/Azure environment variables.

## Roles

New registrations are always created as `User`.

To create an admin safely, set `AdminSeed__Email` and `AdminSeed__Password` before starting the backend. The app will create that admin user if it does not exist, or promote the matching existing user to `Admin`.

Admin permissions:

- Create properties
- Soft-delete properties
- View all reservations
- Update reservation status

User permissions:

- Create reservations
- View own reservations
- Cancel own future reservations
- Create eligible reviews

## Deployment

### Database: Azure SQL

1. Create an Azure SQL Database.
2. Allow Azure services or your Render outbound IP to access it.
3. Copy the ADO.NET connection string.
4. Set it as `ConnectionStrings__DefaultConnection` in Render.
5. Run migrations against Azure SQL during deployment or from a trusted machine.

### Backend: Render

1. Push the repository to GitHub.
2. Create a new Render Web Service.
3. Choose Docker as the runtime/environment.
4. Set root directory to `backend` if you pushed the inner project folder, or `SmartBooking/SmartBooking/backend` if you pushed the outer `SmartBooking_FULL` folder.
5. Render will use `backend/Dockerfile`.
6. Add the environment variables from the Configuration section.
7. Set `Frontend__Url` to the final Vercel URL.

### Frontend: Vercel

1. Import the GitHub repository into Vercel.
2. Set root directory to `frontend`.
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add `VITE_API_URL=https://your-render-api.onrender.com`
6. Redeploy after the backend URL is final.

## API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register user |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/properties` | Public | List/filter properties |
| GET | `/api/properties/{id}` | Public | Property details and reviews |
| GET | `/api/properties/{id}/availability` | Public | Date availability |
| POST | `/api/properties` | Admin | Create property |
| DELETE | `/api/properties/{id}` | Admin | Soft delete property |
| GET | `/api/reservations/my` | User | Own reservations |
| GET | `/api/reservations` | Admin | All reservations |
| POST | `/api/reservations` | User | Create reservation |
| PATCH | `/api/reservations/{id}/cancel` | User/Admin | Cancel reservation |
| PATCH | `/api/reservations/{id}/status` | Admin | Update status |
| POST | `/api/reviews` | User | Create review |

## Verification

These commands were used after the refactor:

```bash
cd backend
dotnet restore
dotnet build --no-restore

cd ../frontend
npm install
npm run build
```

Backend and frontend builds pass with zero reported NuGet/npm vulnerabilities after dependency updates.
