# DevDesk

A project and issue management app for individual developers. It keeps projects, tasks, bugs and progress in one place.

**Live demo:** https://devdesk-mern-k11q.vercel.app

The API runs on a free Render service, so the first request after idle time can be slow.

## Features

- Registration, login and logout with hashed passwords
- Projects with description, deadline, status and progress
- Tasks with priority, status and due date
- Task search, filtering and sorting
- Dashboard with totals, charts, project progress and recent activity
- Profile page to change your name and password
- Each user can access only their own data

## Technologies

React, Vite, Tailwind CSS, React Router, Axios, Recharts, React Hot Toast, Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Zod, Node test runner and Supertest.

## Architecture

```mermaid
flowchart LR
  A[React client] -->|/api requests with cookie| B[Express routes]
  B --> C[Auth and Zod validation]
  C --> D[Controllers]
  D --> E[(MongoDB Atlas)]
```

- The JWT is stored in an HTTP-only cookie. A proxy keeps the API on the frontend’s origin.
- Ownership is checked inside database queries.
- Deleting a project removes its tasks in a transaction.

## Setup

You need Node.js 22 or later and a MongoDB Atlas cluster (transactions require a replica set).

```bash
git clone https://github.com/Rushika080/devdesk-mern.git
cd devdesk-mern
```

### Backend

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

| Variable | Purpose |
|---|---|
| `MONGO_URI` | Application database |
| `MONGO_URI_TEST` | Test database. The name must end in `_test` and it is wiped by tests |
| `JWT_SECRET` | Random string of at least 32 characters |
| `PORT` | API port, default 5000 |
| `NODE_ENV` | `development` locally, `production` when deployed |

### Frontend

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173.

## API

All routes start with `/api`. All except register, login and logout require login.

| Method | Route |
|---|---|
| POST | `/auth/register`, `/auth/login`, `/auth/logout` |
| GET, PATCH | `/users/me` |
| PATCH | `/users/me/password` |
| GET, POST | `/projects`, `/tasks` |
| GET, PATCH, DELETE | `/projects/:id`, `/tasks/:id` |
| GET | `/dashboard/stats` |

`GET /tasks` accepts `project`, `search`, `status`, `priority` and `sort` (`newest`, `priority`, `status`, `dueDate`).

Responses are `{ "success": true, "data": ... }` or `{ "success": false, "error": "..." }`.

## Testing

```bash
cd server
npm test
```

The API tests cover authentication, invalid input, project and task operations, filtering, unauthorized access and dashboard statistics.

Latest run: 15 of 15 tests passed on commit `1b24032` (26 December 2026).

## Screenshots

![Dashboard](docs/screenshots/dashboard.png)
![Projects](docs/screenshots/projects.png)
![Tasks](docs/screenshots/tasks.png)

## AI development experience

Claude (outside Code0) helped plan the architecture and wrote most of the initial backend, frontend and tests.

I used the Code0 VS Code extension for the tasks below. Details are in [docs/ai-log.md](docs/ai-log.md).

1. Profile page and account update APIs.
2. Read-only security review of the authentication flow.
3. Fix for bcrypt’s 72-byte password limit, found by that review.

## Known limitations

- No team collaboration or task assignment
- No rate limiting on login or registration
- Registration reveals whether an email already has an account
- No password reset
- A wrong current password on the profile page returns 401 instead of 400
- No confirm field for a new password
- A copied token stays valid for up to one day after logout or a password change
- No automated frontend tests
- No pagination
- The frontend bundle is not split
