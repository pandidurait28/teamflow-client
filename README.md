# TeamFlow

A project management app for small teams: workspaces, Kanban boards, sprints, a backlog and role-based access control. This repository is the React frontend. The REST API lives in [teamflow-api](https://github.com/pandidurait28/teamflow-api).

**Live demo:** _add your deployed URL here_

![Sprint board](docs/screenshots/board.png)

## Screenshots

| Dashboard | Backlog and sprints |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Backlog](docs/screenshots/backlog.png) |
| **Ticket details** | **Custom roles and permissions** |
| ![Ticket details](docs/screenshots/task-detail.png) | ![Roles](docs/screenshots/roles.png) |
| **Dark mode** | **Sign in** |
| ![Dark mode](docs/screenshots/board-dark.png) | ![Sign in](docs/screenshots/login.jpg) |

## Features

- **Accounts:** sign up with email verification, sign in, password reset. Short-lived access tokens with a rotating refresh token kept in an httpOnly cookie.
- **Workspaces:** create several, switch between them, invite teammates by email and accept invites from an inbox.
- **Roles and permissions:** Admin, Manager and Member to start with, plus custom roles built from a catalog of permissions. The UI hides what the current user can't do.
- **Projects and boards:** each project gets a ticket key (`CP-12`), board columns you can edit and reorder, and labels.
- **Tickets:** epics, stories, tasks and bugs, with priority, due date, story points, assignee and a full change history.
- **Drag and drop** across board columns and between sprints and the backlog, with optimistic updates that roll back on failure. Keyboard dragging works too.
- **Sprints:** plan, start and complete them. Unfinished tickets move to the next sprint or back to the backlog.
- **Collaboration:** threaded comments with `@mentions`, checklists, link and file attachments (Cloudinary), and in-app notifications.
- **Dashboard and My tasks** across every project in the workspace, plus a `Ctrl+K` command menu and `C` to create a ticket from anywhere.
- Light, dark and system themes, responsive layout, accessible dialogs and menus.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | React 19, TypeScript, Vite |
| Routing | React Router (lazy-loaded pages) |
| Server state | TanStack Query |
| Client state | Redux Toolkit (auth session) |
| Forms | React Hook Form + Zod |
| UI | Tailwind CSS v4, Radix UI primitives, lucide icons, sonner |
| Drag and drop | dnd-kit |
| HTTP | Axios with a silent token refresh interceptor |

## Getting started

You need Node.js 20.19 or newer, and the [API](https://github.com/pandidurait28/teamflow-api) running locally.

```bash
git clone https://github.com/pandidurait28/teamflow-client.git
cd teamflow-client
npm install
cp .env.example .env
npm run dev
```

The app runs at http://localhost:5173.

### Environment variables

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Base URL of the API, including `/api` | `http://localhost:4000/api` |

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

## Project structure

```
src/
  api/          Axios instance, auth header and token refresh
  app/          Redux store and the auth provider
  components/   Shared UI: primitives (ui/), form fields, app layout
  features/     One folder per domain: auth, workspace, project, task,
                sprint, comment, checklist, attachment, notification,
                overview, rbac. Each holds its API calls, query hooks,
                types and components.
  layouts/      Workspace and project shells
  pages/        Route screens
  routers/      Route table and route guards
  lib/          Small helpers (formatting, dates, errors)
```

## Deployment

The app is a static site, so any static host works. With [Vercel](https://vercel.com):

1. Import this repository.
2. Framework preset: **Vite**. Build command `npm run build`, output directory `dist`.
3. Add the environment variable `VITE_API_BASE_URL`, set to your deployed API, for example `https://teamflow-api.onrender.com/api`.
4. Deploy. `vercel.json` rewrites every path to `index.html`, so deep links such as `/w/acme/projects/...` work on refresh.

Then set the API's `CORS_ORIGIN` and `FRONTEND_URL` to the Vercel URL. Because the frontend and the API are on different domains, the API also needs `COOKIE_SECURE=true` and `COOKIE_SAME_SITE=none` so the refresh cookie is sent. The [API README](https://github.com/pandidurait28/teamflow-api#deployment) covers that side.

## License

[MIT](LICENSE)
