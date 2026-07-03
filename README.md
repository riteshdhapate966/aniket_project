# 💪 AI Fitness Planner (MERN + Gemini)

A secure, full-stack web app that generates **personalized fitness plans** using Google's
Gemini AI, based on each user's fitness profile and goals. Authenticated users can generate,
view, and delete their own plans.

Built with **MongoDB · Express · React · Node.js** and the free **Google Gemini** API.

---

## ✨ Features

- **JWT Authentication** — register, login, logout, protected routes
- **Fitness Profile form** — name, age, gender, height, weight, goal, activity level, workout days/week
- **AI plan generation** (Gemini) producing:
  - Personalized workout plan
  - Basic diet suggestions
  - Daily calorie recommendation
  - 7-day weekly schedule
  - Fitness tips
  - Weekly motivation message
- **Plan history** — view, open, and delete your own saved plans (user-scoped)
- **Regenerate** a plan at any time
- **Responsive, clean UI** (React + Vite)
- Input validation, error handling, password hashing (bcrypt), and basic rate limiting

---

## 🏗️ Project Structure

```
aniket_task_project/
├── server/                 # Express REST API
│   ├── src/
│   │   ├── config/db.js
│   │   ├── models/         # User, FitnessPlan (Mongoose)
│   │   ├── middleware/      # auth (JWT), error handler
│   │   ├── controllers/    # auth, plan
│   │   ├── routes/         # /api/auth, /api/plans
│   │   ├── services/       # aiService.js (Gemini)
│   │   ├── utils/          # validation, asyncHandler, seed
│   │   ├── app.js
│   │   └── server.js
│   └── .env.example
└── client/                 # React (Vite) frontend
    ├── src/
    │   ├── api/client.js
    │   ├── context/AuthContext.jsx
    │   ├── components/      # Navbar, ProtectedRoute, PlanView
    │   └── pages/          # Login, Register, Dashboard, History, PlanDetail
    └── .env.example
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ (tested on v24)
- **MongoDB** — local instance **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- A free **Gemini API key** — get one at <https://aistudio.google.com/app/apikey>

### 1. Backend

```bash
cd server
cp .env.example .env          # then edit .env (see below)
npm install
npm run seed                  # optional: creates a demo user + sample plan
npm run dev                   # starts on http://localhost:5000
```

Configure `server/.env`:

| Variable          | Description                                              |
| ----------------- | -------------------------------------------------------- |
| `PORT`            | API port (default `5000`)                                |
| `MONGODB_URI`     | Mongo connection string (local or Atlas)                 |
| `JWT_SECRET`      | Long random string for signing tokens                    |
| `JWT_EXPIRES_IN`  | Token lifetime (default `7d`)                            |
| `GEMINI_API_KEY`  | Your Google Gemini API key                               |
| `GEMINI_MODEL`    | Model name (default `gemini-2.5-flash`)                  |
| `CLIENT_URL`      | Allowed frontend origin(s), comma-separated              |

### 2. Frontend

```bash
cd client
cp .env.example .env          # VITE_API_URL defaults to http://localhost:5000/api
npm install
npm run dev                   # starts on http://localhost:5173
```

Open <http://localhost:5173>.

---

## 🔑 Sample / Demo Data

Running `npm run seed` in `server/` creates:

- **Email:** `demo@fitness.app`
- **Password:** `password123`
- One pre-generated sample fitness plan

You can log in with these credentials immediately after seeding.

> Note: generating a **new** plan requires a valid `GEMINI_API_KEY`. The seeded sample plan
> is static and works without any AI calls, so you can explore the history/detail views offline.

---

## 📡 API Reference

Base URL: `http://localhost:5000/api`

### Auth

| Method | Endpoint         | Auth | Body                          | Description              |
| ------ | ---------------- | ---- | ----------------------------- | ------------------------ |
| POST   | `/auth/register` | —    | `{ name, email, password }`   | Create account + token   |
| POST   | `/auth/login`    | —    | `{ email, password }`         | Login + token            |
| POST   | `/auth/logout`   | —    | —                             | Logout (client discards) |
| GET    | `/auth/me`       | ✅   | —                             | Current user             |

### Plans (all require `Authorization: Bearer <token>`)

| Method | Endpoint          | Body            | Description                        |
| ------ | ----------------- | --------------- | ---------------------------------- |
| POST   | `/plans/generate` | fitness profile | Generate + save a new AI plan      |
| GET    | `/plans`          | —               | List the current user's plans      |
| GET    | `/plans/:id`      | —               | Get one plan (owner only)          |
| DELETE | `/plans/:id`      | —               | Delete a plan (owner only)         |

Health check: `GET /api/health`.

---

## 🔒 Security Notes

- Passwords are hashed with **bcrypt** and never returned in responses.
- All plan routes are protected by JWT middleware; users can only access **their own** plans
  (queries are always scoped by `user: req.user._id`).
- Basic **rate limiting** is applied to `/api`.
- Input is validated on the server before hitting the database or the AI.

---

## 🧰 Tech Stack

**Frontend:** React 18, React Router, Axios, Vite
**Backend:** Node.js, Express, Mongoose, JWT, bcryptjs, express-rate-limit
**Database:** MongoDB
**AI:** Google Gemini via `@google/genai` (structured JSON output)

---

## 📦 Deployment Tips

- **Backend** → Render / Railway / Fly.io. Set all `server/.env` variables in the host's dashboard
  and point `MONGODB_URI` at MongoDB Atlas.
- **Frontend** → Vercel / Netlify. Set `VITE_API_URL` to your deployed backend URL (`.../api`),
  and add the frontend URL to the backend's `CLIENT_URL`.
