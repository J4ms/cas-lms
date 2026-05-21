# CAS LMS — Web App

The browser-based frontend for the CAS Learning Management System.
Built with **React + TypeScript + Vite + Tailwind CSS**.

---

## Requirements

- Node.js 18+
- npm

---

## Setup

### 1. Install dependencies

```bash
cd cas-lms
npm install
```

### 2. Configure the API

Copy the example env file:
```bash
copy .env.example .env
```

Edit `.env` → `VITE_API_BASE` to point to your backend (see [Switching Databases](#switching-databases) below).

> **WiFi note:** The web app runs in your PC browser, so use `http://localhost/...` for the API. You normally **do not** change `.env` when switching WiFi — only the **mobile** app needs a new IP. See the root [`README.md`](../README.md#finding-your-ip-address) for the full IP guide.

### 3. Start the web app

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Demo Accounts

| Role    | Email               | Password     |
|---------|---------------------|--------------|
| Admin   | admin@cas.edu       | admin123     |
| Teacher | teacher@cas.edu     | teacher123   |
| Student | student@cas.edu     | student123   |

---

## Network and IP (web)

| Setting | File | Typical value |
|---|---|---|
| API URL | `.env` → `VITE_API_BASE` | `http://localhost/cas-lms-backend` (XAMPP) or `http://localhost:3001` (JSON) |
| Fallback if no `.env` | `src/services/api.ts` line 3 | Same URLs as above |

After editing `.env`, **restart** `npm run dev` so Vite picks up the change.

---

## Switching Databases

Use **one** backend at a time. Full comparison and mobile steps: [`../README.md`](../README.md#switching-database-xampp-mysql-vs-json-server).

### Option A — PHP/MySQL via XAMPP (recommended, synced with mobile)

Both the web app and mobile app share one MySQL database.
Any change made on the web app is immediately visible on the mobile app and vice versa.

**Requirements:** XAMPP running with Apache + MySQL, and the database seeded.
See `cas-lms-backend/README.md` for full setup instructions.

Set in `.env`:
```env
VITE_API_BASE=http://localhost/cas-lms-backend
```

Start the web app:
```bash
npm run dev
```

---

### Option B — JSON Server (simple, no XAMPP needed)

Uses the local `db.json` file as the database.
No MySQL or XAMPP required — good for quick development or demos.

> Data is **not synced** with the mobile app when using this option.
> Each app has its own separate copy of the data.

Set in `.env`:
```env
VITE_API_BASE=http://localhost:3001
```

Also update `src/services/api.ts` — change the `loginUser` function to:
```ts
export const loginUser = async (email: string, password: string) => {
  const res = await api.get('/users', { params: { email } })
  const users = res.data
  if (users.length > 0 && users[0].password === password) {
    return users[0]
  }
  throw new Error('Invalid credentials')
}
```

Start both JSON Server and Vite together:
```bash
npm run dev:all
```

Or start them separately:
```bash
# Terminal 1 — API server
npm run server

# Terminal 2 — Web app
npm run dev
```

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run server` | Start JSON Server on port 3001 |
| `npm run dev:all` | Start both JSON Server + Vite together |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |

---

## Project Structure

```
cas-lms/
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   ├── context/
│   │   ├── AuthContext.tsx       # Login, logout, session
│   │   ├── ThemeContext.tsx      # Light/dark mode
│   │   └── NotificationContext.tsx
│   ├── components/
│   │   └── NotificationsPanel.tsx
│   ├── layouts/
│   │   └── DashboardLayout.tsx
│   ├── pages/
│   │   ├── LandingPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── ForgotPasswordPage.tsx
│   │   ├── TeamPage.tsx
│   │   └── dashboard/
│   │       ├── AdminDashboard.tsx
│   │       ├── TeacherDashboard.tsx
│   │       ├── StudentDashboard.tsx
│   │       ├── CoursesPage.tsx
│   │       ├── StudentsPage.tsx
│   │       ├── EnrollmentsPage.tsx
│   │       ├── GradesPage.tsx
│   │       ├── AssessmentsPage.tsx
│   │       ├── MessagesPage.tsx
│   │       ├── CalendarPage.tsx
│   │       ├── InstructorsPage.tsx
│   │       ├── MyCoursesPage.tsx
│   │       └── SettingsPage.tsx
│   └── services/
│       └── api.ts                # All API calls
├── public/
├── db.json                       # JSON Server database (Option B)
├── .env                          # API base URL (gitignored)
├── .env.example                  # Template for .env
├── tailwind.config.js
├── vite.config.ts
└── package.json
```

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| React 18 | UI framework |
| TypeScript | Type safety |
| Vite | Build tool + dev server |
| Tailwind CSS | Styling |
| React Router | Client-side routing |
| Axios | HTTP requests |
| Framer Motion | Animations |
| Lucide React | Icons |
| Plus Jakarta Sans | Font |
