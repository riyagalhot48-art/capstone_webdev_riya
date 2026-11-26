# TiffinBox – Home Tiffin Service Manager

Home cooks manage tiffin customers, plans, paused days and daily delivery lists in one app.

**Stack:** Express, Mongoose, dotenv, bcrypt, jsonwebtoken (backend) · React, react-router-dom, Fetch API, Context API (frontend)

## Quick start on Windows (MongoDB Atlas)

1. In `backend\.env`, set `MONGO_URI` to your Atlas connection string. Replace `<db_password>` with the password for the Atlas database user. If it contains URI-reserved characters, URL-encode them.
2. In Atlas, allow this machine's IP address in Network Access.
3. Unzip this project and double-click **setup.bat** (installs packages and creates the admin account). If `backend\.env` does not exist, setup copies `backend\.env.example`; edit it with your password before setup reaches admin creation.
4. Double-click **start.bat**. The site opens at http://localhost:5173.

Admin login: `admin@tiffinbox.com` / `admin123`. The database name is `tiffinbox`.

Manual way: `cd backend && npm install && npm run seed && npm run dev`, then in a second terminal `cd frontend && npm install && npm run dev`.

---

## Run it (manual, any OS)

Needs Node 18+ and a reachable MongoDB instance. For Atlas, configure `MONGO_URI` in `backend/.env` as described above.

```bash
# 1. backend
cd backend
cp .env.example .env        # replace <db_password> and set secure JWT secrets
npm install
npm run seed                # creates admin: admin@tiffinbox.com / admin123
npm run dev                 # http://localhost:5000

# 2. frontend (new terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173  (proxies /api to :5000)
```

## Folder structure

```
backend/
  server.js  seed.js
  config/db.js
  models/        User, Plan, Subscription, DeliveryLog
  middleware/    auth.js  (authenticate + authorize RBAC)
  controllers/   auth, plan, subscription, delivery, bill, admin
  routes/        one file per resource
  utils/         dates (IST strings), tokens, asyncHandler
frontend/src/
  context/AuthContext.jsx   (login state + fetch wrapper with auto token refresh)
  components/               Navbar, ProtectedRoute, Notice
  pages/                    Login, Register, Customer/Cook/Admin dashboards
```

## API

| Method | Route | Role |
|---|---|---|
| POST | /api/auth/register, /login, /refresh | public |
| POST | /api/auth/logout, GET /api/auth/me | any logged in |
| GET | /api/plans (`?mine=1` for cook's own) | any logged in |
| POST/PUT | /api/plans, /api/plans/:id | cook |
| PUT | /api/plans/:id/menu | cook |
| POST | /api/subscriptions | customer |
| GET | /api/subscriptions/mine | customer |
| POST | /api/subscriptions/:id/pause, /resume, /cancel (body: `date`) | customer |
| GET | /api/deliveries?date=YYYY-MM-DD | cook |
| PATCH | /api/deliveries/:id/done, /undo | cook |
| GET | /api/bill?month=YYYY-MM | customer |
| GET | /api/bill/cook?month=YYYY-MM | cook |
| GET | /api/admin/users, /api/admin/reports?month= | admin |
| PATCH | /api/admin/users/:id/role | admin |

## The unique twist (explain this in your viva)

1. **Daily list excludes paused days and expired plans.** `deliveryController.dailyList` queries only subscriptions where
   `status = active`, `startDate <= date <= endDate` and `pausedDates` does not contain the date. It then upserts
   `DeliveryLog` rows. A unique index on `{subscription, date}` makes this safe to call repeatedly.
2. **Monthly bill from delivered meals only.** `billController.myBill` is an aggregation:
   `$match (status = delivered, month range)` → `$group` by subscription → `$lookup` subscriptions and plans → `$project`.
   Pending, paused and missed days are never billed.

## Design decisions

- Dates are `"YYYY-MM-DD"` strings in IST, which avoids timezone off-by-one bugs.
- Price and meals/day are copied onto the Subscription, so later plan edits never change old bills.
- Refresh tokens are stored hashed and rotated on every refresh. Logout invalidates them.
- Users can register only as customer or cook. Admins are created by the seed script or promoted by another admin.
- Passwords are hashed with bcrypt. RBAC is enforced by `authorize(...roles)` middleware on the routes.
