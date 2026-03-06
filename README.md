# Challenge Gateway Plus

Enhanced course project starter for **Advanced Backend & DevOps**.

## Added features
- JWT auth: register, login, me
- Roles: USER / ADMIN
- Event types: Hackathon, Opportunity, Contest, Olympiad, Internship
- Categories
- Challenge search, filtering, sorting and pagination
- Challenge details page
- Favorites
- Comments
- Admin dashboard for creating and deleting entries
- Beautiful responsive React UI
- PostgreSQL + Prisma + Docker Compose

## Tech stack
- Frontend: React + Vite + TypeScript
- Backend: NestJS + Prisma + PostgreSQL
- Auth: JWT + bcrypt
- Styling: custom responsive CSS

## Run locally

### 1. Database
From the project root:

```bash
docker compose up -d db
```

### 2. Backend

```bash
cd backend
copy .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed
npm run start:dev
```

### 3. Frontend
Open a new terminal:

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

## Demo accounts
After `npm run seed`:
- Admin: `admin@challenge.local` / `123456`
- User: `user@challenge.local` / `123456`

## Main pages
- `/` home
- `/challenges` explore list
- `/challenges/:id` details + comments
- `/favorites` saved items
- `/admin` admin dashboard
- `/login`
- `/register`

## Notes
This version is a strong project base. For full 90+ course coverage, add tests, CI/CD, deploy, monitoring and load testing.
