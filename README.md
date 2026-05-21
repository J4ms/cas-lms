# CAS Learning Management System

A full-stack Learning Management System with a **web app**, **mobile app**, and shared **PHP/MySQL backend** (or optional JSON Server for local-only development).

---

## Projects

| Project | Description | Path |
|---|---|---|
| `cas-lms` | Web app (React + TypeScript + Vite + Tailwind) | `c:\app-dev\cas-lms` |
| `cas-lms-mobile` | Mobile app (React Native + Expo) | `c:\app-dev\cas-lms-mobile` |
| `cas-lms-backend` | API (PHP + MySQL via XAMPP) | `c:\app-dev\cas-lms-backend` |

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [XAMPP](https://www.apachefriends.org/) (Apache + MySQL) — **recommended** for web + mobile sync
- [Expo Go](https://expo.dev/go) on your phone (for mobile testing)

---

## Quick start (XAMPP — recommended)

### 1. Backend

1. Copy `cas-lms-backend` to `C:\xampp\htdocs\cas-lms-backend`  
   After pulling code updates, run:
   ```powershell
   powershell -ExecutionPolicy Bypass -File c:\app-dev\scripts\sync-backend-to-xampp.ps1
   ```
   (Avatar upload returns **Not found** if `htdocs` is an old copy without `routes/upload.php`.)
2. Start **Apache** and **MySQL** in XAMPP Control Panel
3. Create database `cas_lms` in phpMyAdmin and run `db/schema.sql` then `db/seed.sql`
4. Verify: open `http://localhost/cas-lms-backend/ping` — you should see `"status": "ok"`

See **`cas-lms-backend/README.md`** for full backend setup.

### 2. Web

```bash
cd c:\app-dev\cas-lms
npm install
copy .env.example .env
```

Edit `.env`:

```env
VITE_API_BASE=http://localhost/cas-lms-backend
```

```bash
npm run dev
```

Open `http://localhost:5173`

### 3. Mobile (same WiFi as your PC)

```bash
cd c:\app-dev\cas-lms-mobile
npm install
```

Find your PC IP (see [Finding your IP](#finding-your-ip-address)), then edit **`cas-lms-mobile/src/services/api.ts`**:

```ts
export const API_BASE_URL = 'http://YOUR_IP_HERE/cas-lms-backend'
```

```bash
npm start
```

Scan the QR code with Expo Go.

---

## Finding your IP address

Your PC gets a **new local IP** when you connect to a **different WiFi network** (home, school, hotspot, etc.). The mobile app will stop connecting until you update the IP.

### Windows

1. Open **Command Prompt** or **PowerShell**
2. Run:

```bash
ipconfig
```

3. Find the adapter you are using:
   - **WiFi:** `Wireless LAN adapter Wi-Fi`
   - **Ethernet:** `Ethernet adapter`
4. Note the **IPv4 Address** (example: `192.168.1.4`, `10.0.0.15`, `192.168.43.1`)

> Ignore `127.0.0.1` — that is only your own machine, not reachable from your phone.

### Test that the backend is reachable

On your **phone’s browser** (same WiFi as the PC), open:

| Backend | URL to test |
|---|---|
| XAMPP (PHP) | `http://YOUR_IP/cas-lms-backend/ping` |
| JSON Server | `http://YOUR_IP:3001/users` |

If you see JSON, the IP and firewall are fine. If it times out, check WiFi, IP, and Windows Firewall (allow Apache or Node).

---

## Where to change the IP and API URL

| App | File | What to edit | When |
|---|---|---|---|
| **Web** | `cas-lms/.env` | `VITE_API_BASE=...` | Every backend or URL change |
| **Web** (fallback) | `cas-lms/src/services/api.ts` | Line 3 default if `.env` is missing | Only if you delete `.env` |
| **Mobile** | `cas-lms-mobile/src/services/api.ts` | `API_BASE_URL` | **Every time WiFi changes** (physical device) |
| **MySQL** | `cas-lms-backend/config/db.php` | `DB_HOST`, `DB_USER`, `DB_PASS`, `DB_NAME` | Custom XAMPP/MySQL credentials |

### Web — same PC as XAMPP

The browser runs on the same machine as XAMPP, so use **`localhost`** (not your WiFi IP):

```env
VITE_API_BASE=http://localhost/cas-lms-backend
```

You usually **do not** need to change the web `.env` when switching WiFi — only the mobile `api.ts` IP.

### Mobile — physical phone on WiFi

Use your PC’s **current IPv4** from `ipconfig`:

```ts
// XAMPP
export const API_BASE_URL = 'http://192.168.1.4/cas-lms-backend'

// JSON Server
export const API_BASE_URL = 'http://192.168.1.4:3001'
```

Replace `192.168.1.4` with your actual IP.

### Mobile — emulators (IP is fixed, not your WiFi IP)

| Environment | XAMPP URL | JSON Server URL |
|---|---|---|
| Android emulator | `http://10.0.2.2/cas-lms-backend` | `http://10.0.2.2:3001` |
| iOS simulator | `http://localhost/cas-lms-backend` | `http://localhost:3001` |

---

## Switching database: XAMPP (MySQL) vs JSON Server

You can use either backend. **Only XAMPP keeps web and mobile in sync** on the same data.

| | **Option A — XAMPP + MySQL** | **Option B — JSON Server** |
|---|---|---|
| **Best for** | Real development, web + mobile together | Quick demo without XAMPP |
| **Data storage** | MySQL database `cas_lms` | File `cas-lms/db.json` |
| **Web + mobile sync** | Yes — same API and DB | No — separate data per app |
| **Web `.env`** | `VITE_API_BASE=http://localhost/cas-lms-backend` | `VITE_API_BASE=http://localhost:3001` |
| **Mobile `api.ts` URL** | `http://YOUR_IP/cas-lms-backend` | `http://YOUR_IP:3001` |
| **Mobile login** | `POST /auth/login` (default in repo) | `GET /users?email=...` (see below) |
| **Start API** | XAMPP: Apache + MySQL | `cd cas-lms` → `npm run server` |

### Option A — XAMPP + MySQL (recommended)

**Backend**

1. `cas-lms-backend` in `C:\xampp\htdocs\cas-lms-backend`
2. Apache + MySQL running
3. Database `cas_lms` created and seeded (`schema.sql`, `seed.sql`)

**Web** — `cas-lms/.env`:

```env
VITE_API_BASE=http://localhost/cas-lms-backend
```

**Mobile** — `cas-lms-mobile/src/services/api.ts`:

```ts
export const API_BASE_URL = 'http://YOUR_IP/cas-lms-backend'

export const loginUser = async (email: string, password: string) => {
  const res = await api.post('/auth/login', { email, password })
  return res.data
}
```

**MySQL settings** (if XAMPP defaults differ) — edit `cas-lms-backend/config/db.php`:

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');        // empty on default XAMPP
define('DB_NAME', 'cas_lms');
```

---

### Option B — JSON Server (no XAMPP)

**Start JSON Server** (from `cas-lms`):

```bash
cd c:\app-dev\cas-lms
npm run server
# or web + API together:
npm run dev:all
```

Runs on port **3001** with host `0.0.0.0` so your phone can connect over WiFi.

**Web** — `cas-lms/.env`:

```env
VITE_API_BASE=http://localhost:3001
```

**Web login** — in `cas-lms/src/services/api.ts`, use JSON-style login if not already:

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

**Mobile** — `cas-lms-mobile/src/services/api.ts`:

```ts
export const API_BASE_URL = 'http://YOUR_IP:3001'

export const loginUser = async (email: string, password: string) => {
  const res = await api.get('/users', { params: { email } })
  const users = res.data
  if (users.length > 0 && users[0].password === password) {
    return users[0]
  }
  throw new Error('Invalid credentials')
}
```

**Data file:** edit `cas-lms/db.json` directly or via the running JSON Server API.

---

## Running everything together

Open **3 terminals** (XAMPP mode):

```bash
# XAMPP: Apache + MySQL started in Control Panel (no terminal needed for API)

# Terminal 1 — Web
cd c:\app-dev\cas-lms
npm run dev

# Terminal 2 — Mobile
cd c:\app-dev\cas-lms-mobile
npm start
```

JSON Server mode — add a terminal for the API:

```bash
cd c:\app-dev\cas-lms
npm run server
```

---

## Demo login credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@cas.edu | admin123 |
| Teacher | teacher@cas.edu | teacher123 |
| Student | student@cas.edu | student123 |

---

## Per-project documentation

| README | Contents |
|---|---|
| [`cas-lms/README.md`](cas-lms/README.md) | Web setup, `.env`, scripts, JSON vs XAMPP |
| [`cas-lms-mobile/README.md`](cas-lms-mobile/README.md) | Mobile setup, IP per device, troubleshooting |
| [`cas-lms-backend/README.md`](cas-lms-backend/README.md) | XAMPP, phpMyAdmin, API endpoints, `db.php` |

---

## Troubleshooting

**Mobile: "Cannot connect to server"**

1. Backend running? (XAMPP Apache or `npm run server`)
2. Phone and PC on the **same WiFi**?
3. Run `ipconfig` again — IP may have changed after switching network
4. Update `cas-lms-mobile/src/services/api.ts` → `API_BASE_URL`
5. Test `http://YOUR_IP/cas-lms-backend/ping` in the phone browser

**Web: API errors / login fails**

1. Check `cas-lms/.env` → `VITE_API_BASE` matches your backend (XAMPP vs `:3001`)
2. Restart Vite after changing `.env`: stop `npm run dev` and start again
3. XAMPP: visit `http://localhost/cas-lms-backend/ping`
4. JSON: visit `http://localhost:3001/users`

**Switched WiFi and only mobile broke**

Expected. Update **only** `API_BASE_URL` in `cas-lms-mobile/src/services/api.ts` with the new IPv4 from `ipconfig`. Web `.env` can stay as `localhost` if you use XAMPP on the same PC.

**Login works on web but not mobile (or reverse)**

You are probably mixing backends — one app on XAMPP and one on JSON Server, or the mobile `loginUser` function does not match the backend. Use the [switching table](#switching-database-xampp-mysql-vs-json-server) for both apps.

---

## Development team

| Name | Role |
|---|---|
| Chua, James Bernard A. | Project Leader |
| Urgelles, Angelo B. | System Analyst, QA |
| Victorio, Kevin Lance C. | Developer, Idea Maker |
| Cabugao, Renz Carl P. | System Analyst |
