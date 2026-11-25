# JobConnect

JobConnect is a full-stack job portal with internal PostgreSQL data and external job listings from Adzuna and Greenhouse.

## Job seeker features

- Search internal and external listings by keyword and location, then filter by employment type and sort by posting date.
- Save internal jobs to your account and manage them from the seeker dashboard.
- Apply to internal roles with an optional cover letter and track each application through its status stages.

## Development

1. Copy `server/.env.example` to `server/.env` and configure PostgreSQL and API credentials.
2. Create the PostgreSQL database and run `database/schema.sql`.
3. Install dependencies with `npm install`.
4. Start both applications with `npm run dev`.

- Frontend: http://localhost:5173
- Backend health: http://localhost:5000/api/health
