# CAS LMS — PHP/MySQL Backend

The shared backend for both the **web app** (`cas-lms`) and **mobile app** (`cas-lms-mobile`).
Both apps connect to this same backend so all data stays in sync.

```
Web App  ──┐
           ├──► PHP Backend (XAMPP) ──► MySQL (cas_lms)
Mobile App─┘
```

---

## Requirements

- [XAMPP](https://www.apachefriends.org/) with **Apache** and **MySQL**
- PHP 8.0+
- The `cas-lms-backend` folder placed inside `C:\xampp\htdocs\`

---

## Setup

### 1. Copy backend to htdocs

Copy the entire `cas-lms-backend` folder into XAMPP's web root:

```
C:\xampp\htdocs\cas-lms-backend
```

### 2. Start XAMPP

Open the XAMPP Control Panel and click **Start** for both:
- **Apache**
- **MySQL**

### 3. Create and seed the database

Open phpMyAdmin in your browser:
```
http://localhost/phpmyadmin
```

- Click **New** → name it `cas_lms` → click **Create**
- Select the `cas_lms` database → go to the **SQL** tab
- Paste the contents of `db/schema.sql` → click **Go**
- Go to the **SQL** tab again → paste `db/seed.sql` → click **Go**

> The seed script uses `DELETE` before inserting, so it's safe to run multiple times.

> **Assessments show "0 questions"?** Run `db/patch_assessment_questions.sql` in phpMyAdmin (or re-run full `seed.sql`) — older MySQL seeds had empty quiz questions.

### 4. Verify the setup

Open your browser and visit:
```
http://localhost/cas-lms-backend/ping
```

You should see:
```json
{ "status": "ok", "db": "cas_lms", "usersTable": true, "userCount": 11 }
```

---

## Connecting the Apps

See also: [`../README.md`](../README.md) (master guide for IP, WiFi, and JSON vs XAMPP).

### Where each app points

| App | Config file | XAMPP URL | Notes |
|---|---|---|---|
| Web | `cas-lms/.env` → `VITE_API_BASE` | `http://localhost/cas-lms-backend` | Use `localhost` on the same PC |
| Mobile | `cas-lms-mobile/src/services/api.ts` → `API_BASE_URL` | `http://YOUR_IP/cas-lms-backend` | Update IP when WiFi changes |

### Web App

`cas-lms/.env`:

```env
VITE_API_BASE=http://localhost/cas-lms-backend
```

Restart `npm run dev` after editing `.env`.

### Mobile App

1. Run `ipconfig` → **IPv4 Address** under Wi-Fi (e.g. `192.168.1.4`)
2. Edit `cas-lms-mobile/src/services/api.ts`:

```ts
export const API_BASE_URL = 'http://YOUR_IP_HERE/cas-lms-backend'
```

3. Phone and PC on the **same WiFi**
4. Test: `http://YOUR_IP/cas-lms-backend/ping` in the phone browser

**Emulators:** Android → `http://10.0.2.2/cas-lms-backend` · iOS simulator → `http://localhost/cas-lms-backend`

---

## MySQL database settings

Connection is in **`config/db.php`** (used by all PHP routes):

```php
define('DB_HOST', 'localhost');   // XAMPP MySQL on same machine
define('DB_USER', 'root');        // XAMPP default username
define('DB_PASS', '');            // XAMPP default: empty password
define('DB_NAME', 'cas_lms');     // database name in phpMyAdmin
```

Change these only if you use a non-default XAMPP/MySQL setup. Then re-run `db/schema.sql` and `db/seed.sql` in phpMyAdmin if you create a new database.

---

## Switching Between Databases

This project supports two database backends. You can switch at any time.

### Option A — PHP/MySQL via XAMPP (recommended, shared sync)

Both web and mobile apps share one MySQL database. Changes on one app appear on the other instantly.

**Web app** — set in `cas-lms/.env`:
```env
VITE_API_BASE=http://localhost/cas-lms-backend
```

**Mobile app** — set in `cas-lms-mobile/src/services/api.ts`:
```ts
export const API_BASE_URL = 'http://192.168.1.4/cas-lms-backend'
// Use 'http://10.0.2.2/cas-lms-backend' for Android emulator
```

**Login function** (already set when using PHP backend):
```ts
export const loginUser = async (email: string, password: string) => {
  const res = await api.post('/auth/login', { email, password })
  return res.data
}
```

**Requirements:** XAMPP running, database seeded.

---

### Option B — JSON Server (simple, no XAMPP needed)

Uses the `db.json` flat file in the `cas-lms/` folder as the database.
Good for quick local development when XAMPP isn't available.
Web and mobile apps each have their own copy of the data — **not synced**.

**Web app** — set in `cas-lms/.env`:
```env
VITE_API_BASE=http://localhost:3001
```

**Mobile app** — set in `cas-lms-mobile/src/services/api.ts`:
```ts
export const API_BASE_URL = 'http://192.168.1.4:3001'
// Use 'http://10.0.2.2:3001' for Android emulator
```

**Login function** (must change to this when using JSON Server):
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

**Start JSON Server** from the `cas-lms/` folder:
```bash
npm run server
# or run both json-server + Vite together:
npm run dev:all
```

> JSON Server runs on port `3001`. Make sure it's running before logging in.

---

## Demo Accounts

| Role    | Email               | Password     |
|---------|---------------------|--------------|
| Admin   | admin@cas.edu       | admin123     |
| Teacher | teacher@cas.edu     | teacher123   |
| Student | student@cas.edu     | student123   |

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Login with email + password |
| GET | `/ping` | Check server + DB status |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users` | List all users |
| GET | `/users?role=student` | Filter by role |
| GET | `/users?email=x@x.com` | Filter by email |
| GET | `/users/:id` | Get single user |
| POST | `/users` | Create user |
| PATCH | `/users/:id` | Update user |
| DELETE | `/users/:id` | Delete user |

### Courses
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/courses` | List all courses |
| GET | `/courses?joinCode=WEB-2026A` | Find by join code |
| GET | `/courses/:id` | Get single course |
| POST | `/courses` | Create course |
| PATCH | `/courses/:id` | Update course |
| DELETE | `/courses/:id` | Delete course |

### Enrollments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/enrollments` | List all enrollments |
| GET | `/enrollments?studentId=3` | Filter by student |
| GET | `/enrollments?courseId=1` | Filter by course |
| POST | `/enrollments` | Create enrollment |
| PATCH | `/enrollments/:id` | Update enrollment |
| DELETE | `/enrollments/:id` | Delete enrollment |

### Lessons
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/lessons?courseId=1` | Lessons for a course |
| POST | `/lessons` | Create lesson |
| PATCH | `/lessons/:id` | Update lesson |
| DELETE | `/lessons/:id` | Delete lesson |

### Assessments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/assessments?courseId=1` | Assessments for a course |
| POST | `/assessments` | Create assessment |
| PATCH | `/assessments/:id` | Update assessment |
| DELETE | `/assessments/:id` | Delete assessment |

### Assessment Submissions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/assessmentSubmissions?studentId=3` | Submissions by student |
| GET | `/assessmentSubmissions?assessmentId=1` | Submissions for assessment |
| POST | `/assessmentSubmissions` | Submit assessment |
| PATCH | `/assessmentSubmissions/:id` | Update submission |

### Grades
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/grades?studentId=3` | Grades for a student |
| GET | `/grades?courseId=1` | Grades for a course |
| POST | `/grades` | Create grade |
| PATCH | `/grades/:id` | Update grade |
| DELETE | `/grades/:id` | Delete grade |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/messages` | All messages |
| GET | `/messages?senderId=2` | Messages sent by user |
| GET | `/messages?receiverId=3` | Messages received by user |
| POST | `/messages` | Send message |
| PATCH | `/messages/:id` | Mark as read |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/notifications?userId=1` | All notifications for user |
| GET | `/notifications?userId=1&read=0` | Unread notifications |
| POST | `/notifications` | Create notification |
| PATCH | `/notifications/:id` | Mark as read |

### Announcements & Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/announcements` | All announcements |
| POST | `/announcements` | Create announcement |
| GET | `/events` | All events |
| POST | `/events` | Create event |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/attendance` | All attendance records |
| GET | `/attendance?date=2026-05-13` | Attendance by date |
| GET | `/attendance?role=student` | Attendance by role |
| PATCH | `/attendance/:id` | Update status/time/name/role/date |

---

## Project Structure

```
cas-lms-backend/
├── index.php              # Entry point — routes all requests
├── .htaccess              # URL rewriting (all requests → index.php)
├── config/
│   ├── cors.php           # CORS headers for Expo/React Native
│   ├── db.php             # MySQL connection
│   └── helpers.php        # respond(), toCamel(), getBody(), etc.
├── routes/
│   ├── auth.php
│   ├── users.php
│   ├── courses.php
│   ├── enrollments.php
│   ├── lessons.php
│   ├── assessments.php
│   ├── assessment_submissions.php
│   ├── grades.php
│   ├── messages.php
│   ├── notifications.php
│   ├── announcements.php
│   └── events.php
└── db/
    ├── schema.sql         # Creates all tables
    └── seed.sql           # Inserts demo data
```
