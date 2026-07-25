# LeadFlow CRM

A lead management application: a public capture form feeds into an authenticated
app with role-based access (admin / member), a lead pipeline, notes, an activity
trail, and a documented JSON API.

## Stack

- **Backend:** Node.js (22.13+), Express, SQLite via Node's built-in `node:sqlite`
  module (no native compilation / build tools required), JWT auth, bcrypt password
  hashing, express-rate-limit on the public endpoint.
- **Frontend:** React + Vite, React Router, plain `fetch` (no extra state library).
- **Tests:** Jest + Supertest, covering auth rules and core lead flows.

## Architecture

```
leadflow-crm/
├── backend/
│   ├── server.js            # entry point
│   ├── src/
│   │   ├── app.js           # express app (importable for tests)
│   │   ├── db/db.js         # SQLite schema + connection
│   │   ├── db/seed.js       # creates a default admin + member
│   │   ├── middleware/auth.js
│   │   └── routes/{auth,leads}.js
│   └── tests/leads.test.js
└── frontend/
    └── src/
        ├── App.jsx           # routes + sidebar shell
        ├── api.js            # fetch wrapper
        ├── context/AuthContext.jsx
        └── pages/{Login,PublicCapture,LeadsList,LeadDetail,Users}.jsx
```

**Data model:** `users` → `leads` (assigned_to) → `notes` / `activity` (one row
per note or per state change, so the trail is fully reconstructable).

**Permissions (enforced server-side, not just hidden in the UI):**
- Public: can only hit `POST /api/leads/public` (rate-limited).
- Member: can view all leads, but can only edit / add notes on leads **assigned
  to them**, and cannot reassign leads or delete them.
- Admin: full access — reassign, delete, manage users.

## Running locally

Requires Node.js 18+.

```bash
# Backend
cd backend
cp .env.example .env      # edit JWT_SECRET before any real deployment
npm install
npm run seed               # creates admin@leadflow.test / Admin@12345
                            # and member@leadflow.test / Member@12345
npm run dev                 # http://localhost:4000

# Frontend (separate terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173 (proxies /api to :4000)
```

Visit `http://localhost:5173/` for the public capture form, or `/login` to sign in.

## Running tests

```bash
cd backend
npm test
```

Covers: login success/failure, blocking unauthenticated requests, blocking
non-admins from admin routes, the public-capture → assign → status-change →
note → activity-trail flow, permission checks (member can't reassign or touch
another member's lead), pagination/filtering, and delete restricted to admin.

## API summary

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/leads/public` | none (rate-limited) | Public lead capture |
| POST | `/api/auth/login` | none | Returns JWT |
| GET | `/api/auth/me` | any | Current user |
| POST | `/api/auth/users` | admin | Create a team member |
| GET | `/api/auth/users` | admin | List team members |
| GET | `/api/leads?status=&assigned_to=&q=&page=&limit=` | any | Paginated, filtered list |
| GET | `/api/leads/:id` | any | Lead + notes + activity |
| POST | `/api/leads` | any | Manual lead creation |
| PATCH | `/api/leads/:id` | any (ownership enforced) | Update status/assignment/fields |
| POST | `/api/leads/:id/notes` | any (ownership enforced) | Add a note |
| DELETE | `/api/leads/:id` | admin | Delete a lead |

All list/detail responses use consistent JSON shapes (`{ data, pagination }`
or `{ lead, notes, activity }`) and proper status codes (400/401/403/404/500).

## Deploying (this was built without live internet access, so deploy it yourself)

**Backend — Render (free tier):**
1. Push this repo to GitHub.
2. New → Web Service → point at `/backend`.
3. Build command: `npm install`. Start command: `node server.js`.
4. Add env vars: `JWT_SECRET` (long random string), `DB_PATH=./data/leadflow.sqlite`.
5. Add a **persistent disk** mounted at `/opt/render/project/src/data` (SQLite needs
   a writable, persistent filesystem — Render's default filesystem is ephemeral).
6. After first deploy, run `npm run seed` once via the Render shell.

**Frontend — Vercel/Netlify:**
1. Point build at `/frontend`, build command `npm run build`, output `dist`.
2. Set the API base URL: either add a rewrite/proxy to your backend URL, or edit
   `frontend/src/api.js`'s `BASE` constant to your backend's full URL before building.

**Note:** if you're using this for the Digital Heroes task kit, remember it asks
for a visible footer credit line linking to digitalheroesco.com on the live
deployment, plus the live URL and repo link in your submission.
