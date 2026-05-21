# CAS LMS — Mobile App

The mobile frontend for the CAS Learning Management System.
Built with **React Native + Expo + TypeScript**.

---

## Requirements

- Node.js 18+
- npm
- [Expo Go](https://expo.dev/go) app installed on your phone
- Phone and PC on the **same WiFi network**

---

## Setup

### 1. Install dependencies

```bash
cd cas-lms-mobile
npm install
```

### 2. Configure the API URL

Open **`src/services/api.ts`** and set `API_BASE_URL` to match your backend and device.

#### Finding your IP (physical phone on WiFi)

Your IP **changes when you connect to a different WiFi** (home, school, hotspot). Run this whenever mobile stops connecting:

```bash
ipconfig
```

Under **Wireless LAN adapter Wi-Fi** (or Ethernet), copy **IPv4 Address** — e.g. `192.168.1.4`, `10.0.0.15`.

Test on your phone’s browser: `http://YOUR_IP/cas-lms-backend/ping` (XAMPP) or `http://YOUR_IP:3001/users` (JSON Server).

#### What to put in `api.ts`

| How you run the app | XAMPP (PHP/MySQL) | JSON Server |
|---|---|---|
| **Phone on same WiFi** | `http://YOUR_IP/cas-lms-backend` | `http://YOUR_IP:3001` |
| **Android emulator** | `http://10.0.2.2/cas-lms-backend` | `http://10.0.2.2:3001` |
| **iOS simulator** | `http://localhost/cas-lms-backend` | `http://localhost:3001` |

Example (replace IP after every WiFi change):

```ts
export const API_BASE_URL = 'http://192.168.1.4/cas-lms-backend'
```

> The web app uses `cas-lms/.env` with `localhost` — only this mobile file needs your WiFi IP. See [`../README.md`](../README.md#where-to-change-the-ip-and-api-url).

### 3. Start the app

```bash
npm start
```

Scan the QR code with **Expo Go** on your phone.

---

## Demo Accounts

| Role    | Email               | Password     |
|---------|---------------------|--------------|
| Admin   | admin@cas.edu       | admin123     |
| Teacher | teacher@cas.edu     | teacher123   |
| Student | student@cas.edu     | student123   |

---

## Switching Databases

Change **both** `API_BASE_URL` and `loginUser` in `src/services/api.ts`. Full guide: [`../README.md`](../README.md#switching-database-xampp-mysql-vs-json-server).

### Option A — PHP/MySQL via XAMPP (recommended, synced with web app)

Both the web app and mobile app share one MySQL database.
Any change made on the mobile app is immediately visible on the web app and vice versa.

**Requirements:** XAMPP running with Apache + MySQL, and the database seeded.
See `cas-lms-backend/README.md` for full setup instructions.

In `src/services/api.ts`:
```ts
export const API_BASE_URL = 'http://192.168.1.4/cas-lms-backend'
// Replace 192.168.1.4 with your actual PC IP
```

Login function (already set for PHP backend — no changes needed):
```ts
export const loginUser = async (email: string, password: string) => {
  const res = await api.post('/auth/login', { email, password })
  return res.data
}
```

---

### Option B — JSON Server (simple, no XAMPP needed)

Uses the `db.json` file from the `cas-lms/` web app folder as the database.
JSON Server must be running on your PC.

> Data is **not synced** with the web app when using this option.
> Each app has its own separate copy of the data.

**Start JSON Server** from the `cas-lms/` folder on your PC:
```bash
npm run server
```

In `src/services/api.ts`, change the URL and login function:
```ts
// Step 1 — change the base URL
export const API_BASE_URL = 'http://192.168.1.4:3001'
// Replace 192.168.1.4 with your actual PC IP

// Step 2 — change the loginUser function
export const loginUser = async (email: string, password: string) => {
  const res = await api.get('/users', { params: { email } })
  const users = res.data
  if (users.length > 0 && users[0].password === password) {
    return users[0]
  }
  throw new Error('Invalid credentials')
}
```

> JSON Server binds to `0.0.0.0` so your phone can reach it over WiFi.

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo dev server |
| `npm run android` | Open on Android emulator |
| `npm run ios` | Open on iOS simulator |

---

## Project Structure

```
cas-lms-mobile/
├── App.tsx                        # Root — fonts, navigation, providers
├── index.ts                       # Expo entry point
├── src/
│   ├── components/
│   │   ├── ui.tsx                 # Shared UI components + font helpers
│   │   └── ScreenHeader.tsx
│   ├── context/
│   │   ├── AuthContext.tsx        # Login, logout, session (AsyncStorage)
│   │   ├── ThemeContext.tsx       # Light/dark mode + color tokens
│   │   └── NotificationContext.tsx
│   ├── navigation/
│   │   ├── AdminTabNavigator.tsx
│   │   ├── TeacherTabNavigator.tsx
│   │   └── StudentTabNavigator.tsx
│   ├── screens/
│   │   ├── LandingScreen.tsx      # Landing page (theme-aware)
│   │   ├── LoginScreen.tsx
│   │   ├── ForgotPasswordScreen.tsx
│   │   ├── TeamScreen.tsx
│   │   └── dashboard/
│   │       ├── AdminDashboardScreen.tsx
│   │       ├── TeacherDashboardScreen.tsx
│   │       ├── StudentDashboardScreen.tsx
│   │       ├── CoursesScreen.tsx
│   │       ├── StudentsScreen.tsx
│   │       ├── EnrollmentsScreen.tsx
│   │       ├── GradesScreen.tsx
│   │       ├── AssessmentsScreen.tsx
│   │       ├── MessagesScreen.tsx
│   │       ├── MyCoursesScreen.tsx
│   │       └── MoreScreen.tsx
│   └── services/
│       └── api.ts                 # All API calls + base URL config
├── assets/
└── package.json
```

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| React Native 0.83 | Mobile UI framework |
| Expo 55 | Build tooling + device APIs |
| TypeScript | Type safety |
| React Navigation | Screen navigation |
| Axios | HTTP requests |
| AsyncStorage | Persistent session + theme storage |
| Expo Google Fonts | Plus Jakarta Sans font |
| Ionicons | Icons |

---

## Troubleshooting

**"Cannot connect to server"**
- Make sure the backend (XAMPP or JSON Server) is running on your PC
- Confirm your phone and PC are on the same WiFi
- Run `ipconfig` again — **switching WiFi changes your IP**; update `API_BASE_URL` in `src/services/api.ts`
- Try opening `http://YOUR_IP/cas-lms-backend/ping` (XAMPP) or `http://YOUR_IP:3001/users` (JSON) in your phone's browser
- Allow Apache or Node through Windows Firewall if the browser test fails

**"Invalid email or password"**
- If using XAMPP: make sure the database is seeded (run `seed.sql` in phpMyAdmin)
- If using JSON Server: make sure `npm run server` is running in the `cas-lms/` folder
- Verify the `loginUser` function in `api.ts` matches the backend you're using (see above)

**QR code not scanning**
- Make sure Expo Go is installed on your phone
- Try running `npm start -- --tunnel` if on a restricted network
