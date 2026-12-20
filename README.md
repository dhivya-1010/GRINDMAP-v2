# GrindMap 2.0 – Developer Growth & Coding Intelligence Platform

> **"Code consistently. Grow intelligently. Compete meaningfully."**

GrindMap 2.0 is a full-stack developer productivity and coding intelligence platform that aggregates your coding activity across **GitHub**, **LeetCode**, and **Codeforces**, visualizes consistency streaks, and delivers streak-break notifications backed by **Supabase (PostgreSQL + Auth)**.

---

## Features

- **Multi-Platform Coding Aggregation:** Fetch and normalize live stats from **GitHub**, **LeetCode**, and **Codeforces**.
- **Activity & Progress Tracking:** Visualize total problems solved, circular progress goals, and GitHub contribution heatmaps.
- **Streak Monitoring & Notifications:** Track daily coding streaks and log/send streak-break notifications.
- **Supabase Authentication & Persistence:** JWT-authenticated Express endpoints scoped to each user's Supabase UUID (`profiles`, `platforms`, `activities`, `streaks`, `streak_notifications`).

---

## Technology Stack

- **Frontend:** React (`react-scripts` 5), React Router (`HashRouter`), Framer Motion, `react-calendar-heatmap`, `react-circular-progressbar`, `date-fns`
- **Backend:** Node.js (ES Modules), Express 5, Axios, CORS, `dotenv`
- **Database & Auth:** Supabase PostgreSQL (`@supabase/supabase-js`)

---

## Project Structure

```text
FrontEnd/
├── frontend/                  # React frontend application
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── package-lock.json
├── backend/                   # Node.js + Express API server
│   ├── src/
│   │   ├── config/            # Supabase & database initialization
│   │   ├── controllers/       # Auth, User, Scrape, Notification handlers
│   │   ├── middlewares/       # Supabase JWT authentication middleware
│   │   ├── models/            # Supabase table models
│   │   ├── routes/            # Express route definitions
│   │   └── services/          # Platform scrapers, normalizers & notifications
│   ├── package.json
│   ├── package-lock.json
│   └── .env.example
├── DATABASE_SETUP.md
├── NOTIFICATION_SETUP.md
├── STREAK_NOTIFICATION_GUIDE.md
├── TODO.md
├── README.md
└── .gitignore
```

---

## Environment Variable Setup

### 1. Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and configure:
- `PORT` — Express server port (default: `3001`)
- `SUPABASE_URL` — Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` — Your Supabase service role key (**backend only — never expose to the frontend**)
- `EMAIL_ENABLED`, `EMAIL_USER`, `EMAIL_PASSWORD`, `EMAIL_HOST`, `EMAIL_PORT` — Optional SMTP notification settings
- `FACULTY_EMAIL`, `FACULTY_NAME` — Optional faculty notification recipient

### 2. Frontend (`frontend/.env`)
Create `frontend/.env` with:
- `REACT_APP_API_URL=http://localhost:3001`
- `REACT_APP_SUPABASE_URL` — Your Supabase project URL
- `REACT_APP_SUPABASE_ANON_KEY` — Your Supabase public anon key

---

## Supabase Configuration

1. Create a Supabase project and obtain your `SUPABASE_URL`, `anon` key, and `service_role` key.
2. Ensure the five core tables (`profiles`, `platforms`, `activities`, `streaks`, `streak_notifications`) and Row Level Security (RLS) policies are provisioned. See [DATABASE_SETUP.md](./DATABASE_SETUP.md) for setup notes.

---

## Local Development

### Start Backend
```powershell
cd backend
npm install
npm run dev
```
The API server starts at `http://localhost:3001` (health check: `GET /health`).

### Start Frontend
```powershell
cd frontend
npm install
npm start
```
The React app starts at `http://localhost:3000`.

---

## Available API Routes

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/` | Public | API service status |
| `GET` | `/health` | Public | Health check (`{ status: "OK" }`) |
| `POST` | `/api/auth/register` | Public | Register user via Supabase Auth |
| `POST` | `/api/auth/login` | Public | Sign in and obtain JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Get verified authenticated user |
| `GET` | `/api/users/data` | Bearer JWT | Get user's profile, platforms, activities & streak |
| `PUT` | `/api/users/platforms` | Bearer JWT | Upsert platform handle & stats |
| `PUT` | `/api/users/activities` | Bearer JWT | Upsert daily activity record |
| `PUT` | `/api/users/streak` | Bearer JWT | Upsert user streak record |
| `POST` | `/api/scrape` | Public | Scrape `github`, `leetcode`, or `codeforces` stats |
| `POST` | `/api/notify/streak-broken` | Public | Log/send streak-broken notification |
| `GET` | `/api/notify/history/:email` | Public | Get notification history by student email |
| `GET` | `/api/notify/all` | Public | Get all notifications |
| `GET` | `/api/notify/stats/:email` | Public | Get notification statistics by student email |

---

## Deployment

- **Frontend:** Run `npm run build` inside `frontend/` (or `npm run deploy` for GitHub Pages via `gh-pages`). Set `REACT_APP_API_URL` to your deployed backend URL.
- **Backend:** Deploy `backend/` to Render, Railway, or any Node.js host with `npm start` and configure `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `PORT` in the host's environment variables.

---

## Additional Documentation

- [DATABASE_SETUP.md](./DATABASE_SETUP.md)
- [NOTIFICATION_SETUP.md](./NOTIFICATION_SETUP.md)
- [STREAK_NOTIFICATION_GUIDE.md](./STREAK_NOTIFICATION_GUIDE.md)
- [TODO.md](./TODO.md)
