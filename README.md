# ONBOARD

**A role-based employee management system: attendance, leave, payroll, and performance in one place.**

ONBOARD has three kinds of users, and each sees a different app:

- **Admins** manage people: roles, teams, salaries, and leave quotas.
- **Managers** run a team: mark attendance, approve leave, give bonuses, and pay salaries.
- **Employees** see their own attendance, leave, salary, and feedback.

**Live demo:** https://onboard-pink.vercel.app
**API health check:** https://onboard-api-oahr.onrender.com/api/health

> The backend runs on a free hosting plan and sleeps when idle. If the first load takes up to a minute, that is the server waking up.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | `ADMIN_DEMO_EMAIL` | `ADMIN_DEMO_PASSWORD` |
| Manager | `manager@demo.com` | `Demo@1234` |
| Employee | `employee@demo.com` | `Demo@1234` |

You can also use **Sign in with Google** (the app is in Google's testing mode, so only approved test users can use it). Payments run in Razorpay **test mode**, so no real money moves. Use test card `4111 1111 1111 1111`, any future expiry, and any CVV.



## Features

### Everyone
- Register and log in with email and password, or with Google
- Role-based dashboards with live numbers
- Light and dark theme, saved between visits
- Responsive layout for phones and desktops
- Safe sessions: the login token lives in an `httpOnly` cookie, so page scripts can't read it

### Employee
- View attendance by month, with present, absent, and leave counts
- Request leave and track its status (pending, approved, rejected)
- See a yearly leave balance, and a warning before requesting too many days
- View salary for any month: base, bonuses, advances, payments, and the amount still due
- View performance ratings and remarks from the manager

### Manager
- See the team, and each member's attendance history
- Mark attendance for any day (present, absent, leave). Marking a day again updates it
- Approve or reject leave requests from their own team
- Request their own leave, which an admin approves
- Give bonuses, record advances, and pay salaries (Razorpay test mode, or record an offline payment)
- Rate team members, once per person per month

### Admin
- See every user, with search, a role filter, and pages
- Change roles, assign employees to managers, set salaries, and set leave quotas
- Approve or reject managers' leave requests
- Dashboard totals: users, managers, employees, pending requests

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Redux Toolkit, React Router, Tailwind CSS v4, Vite |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose (MongoDB Atlas) |
| Auth | JWT in an `httpOnly` cookie, bcrypt password hashing, Google sign-in |
| Payments | Razorpay (test mode) |
| Security | Helmet, rate limiting, input validation, CORS with credentials |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

## How it works

```
Browser ──► Vercel (React app)
               │   requests to /api/* are forwarded by a rewrite
               ▼
           Render (Express API) ──► MongoDB Atlas
               │
               └──► Razorpay, Google (verification)
```

The browser only ever talks to the Vercel address. Vercel forwards `/api/*` requests to the backend, so the login cookie belongs to one domain and works in browsers that block third-party cookies.

### Frontend structure

The code is organised by feature, and each feature repeats the same layers:

```
client/src/features/<feature>/
├── services/   API calls (axios), nothing else
├── state/      Redux slice and async thunks
├── hooks/      the only thing pages use to reach the store
├── components/ pieces used by that feature
└── pages/      the screens
```

Page → hook → thunk → service → API → slice → page. Pages never touch Redux or axios directly.

## Design decisions

These are the choices that matter most. Each one fixes a real problem.

**1. The server decides who can do what.** Every route checks the login cookie and the role. Hiding a button on screen is only for convenience, and the API refuses the request anyway. A manager can only touch their own team's data, and that check happens on the server for attendance, leave, bonuses, advances, payments, and ratings.

**2. Roles can't be chosen.** Registration ignores any role in the request, so everyone starts as an employee. Only an admin can change roles.

**3. Money is calculated, not stored.** The amount due is worked out from salary, bonuses, advances, and payments each time. A stored number could drift out of sync, and a calculated one can't.

**4. Salary is frozen per month.** The first time a month is viewed, that month's base salary is saved. Raising someone's salary later doesn't change past months.

**5. Payments are verified on the server.** The browser only claims "payment succeeded". The server recomputes the signature with its secret key and only then marks the payment as paid. A payment above the amount due is refused. The amount is checked again at verification, because another payment could have happened meanwhile.

**6. Leave is checked twice.** A request is checked for overlaps and balance when it's created, and again when it's approved, because quotas and other requests can change in between.

**7. Lists are paginated on the server.** The API returns one page and the totals, so lists stay fast with large amounts of data. Search text is cleaned and escaped before it reaches the database. Replies to old requests are ignored, so a slow answer can't overwrite a newer one.

**8. Errors are handled calmly.** A 401 means "not logged in". A network error means "can't reach the server" and does not log anyone out. Every page has loading, error, empty, and data states.

## Running it locally

**You need:** Node.js (LTS), and a free MongoDB Atlas cluster.

```bash
git clone https://github.com/AbhishekNSingh/ONBOARD.git
cd ONBOARD
```

### 1. Backend

```bash
cd BACKEND
npm install
```

Create `BACKEND/.env` (copy `.env.example`):

```
PORT=3000
NODE_ENV=development
MONGO_URI=your_atlas_connection_string
JWT_SECRET=a_long_random_string
CLIENT_URL=http://localhost:5173
GOOGLE_CLIENT_ID=your_google_client_id
RAZORPAY_KEY_ID=your_razorpay_test_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_secret
```

Create the first admin (the password is read from the environment, never stored in the code):

```bash
# macOS / Linux
ADMIN_EMAIL=admin@company.com ADMIN_PASSWORD=admin123 node seedAdmin.js

# Windows PowerShell
$env:ADMIN_EMAIL="admin@company.com"; $env:ADMIN_PASSWORD="admin123"; node seedAdmin.js
```

Start the server:

```bash
npm run dev
```

### 2. Frontend

```bash
cd ../client
npm install
```

Create `client/.env` (copy `.env.example`):

```
VITE_API_URL=http://localhost:3000/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

```bash
npm run dev
```

Open http://localhost:5173.

### Optional keys
- **Google sign-in:** create an OAuth client in Google Cloud and add `http://localhost:5173` as an authorized JavaScript origin.
- **Payments:** create a Razorpay account, switch it to test mode, and copy the test keys.

## API overview

All routes start with `/api`. Everything except register, login, Google login, and health requires a login.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `/auth/login`, `/auth/google`, `/auth/logout`, `GET /auth/me` |
| Users (admin) | `GET /users`, `GET /users/managers`, `PATCH /users/:id/role`, `/manager`, `/salary`, `/leave-quota` |
| Attendance | `GET /attendance/team`, `/day`, `/my`, `/employee/:id`, `POST /attendance/mark` |
| Leave | `POST /leaves`, `GET /leaves/my`, `/pending`, `/balance`, `/taken`, `PATCH /leaves/:id/decision` |
| Bonus and advance | `POST /bonuses`, `/advances`, `GET /bonuses/my`, `/advances/my` |
| Salary | `GET /salaries/my`, `/salaries/employee/:id` |
| Payments | `POST /payments`, `/payments/order`, `/verify`, `/cancel`, `GET /payments/my`, `/employee/:id` |
| Performance | `POST /performances`, `GET /performances/my` |
| Dashboards | `GET /dashboard/employee`, `/manager`, `/admin` |
| Health | `GET /health` |

## Deployment

| Part | Service | Notes |
|---|---|---|
| Frontend | Vercel | Root directory `client`. A `vercel.json` forwards `/api/*` to the backend and serves `index.html` for every other path |
| Backend | Render | Root directory `BACKEND`, start command `npm start`, health check path `/api/health` |
| Database | MongoDB Atlas | A separate database for the live site |
| Keep-awake | UptimeRobot | Pings the health route so the free server doesn't sleep |

## Known limits

- The free backend sleeps when idle, so the first request after a quiet period can be slow.
- Payments use Razorpay **Checkout** in test mode. Real salary payouts would use RazorpayX Payouts and need a business account.
- Leave days are counted as calendar days. Weekends and public holidays count.
- Two approvals or payments sent at the exact same moment could both pass a check. Fixing it needs database transactions.
- Accounts are not email-verified, and there is no password reset yet.
- Google sign-in links to an existing account by email. That is only safe once emails are verified.

## Future improvements

- Automated tests and a CI pipeline
- Audit log of every role, salary, and payment change
- In-app and email notifications
- Payslip PDF and CSV export
- Dashboard charts
- Profile page, password reset, and email verification
- Holiday calendar, leave types, and carry-over of unused days

## Author

**Abhishek N Singh**: [GitHub](https://github.com/AbhishekNSingh)