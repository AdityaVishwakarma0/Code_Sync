# Code Sync — Local Setup (npm)

A real-time collaborative code editor with user accounts, saved files, and an admin dashboard.
Two services: a React + Vite **client** and an Express + Socket.IO + MongoDB **server**.
This package uses plain **npm** — no pnpm or workspaces required.

## Prerequisites

- **Node.js 20 or later** (download from https://nodejs.org)
- **npm** (comes bundled with Node.js)
- **MongoDB** — either a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster or a local `mongod`

Verify your install:

```bash
node -v   # v20+ required
npm -v
```

## 1. Install dependencies

From the project root, run **one** command — it installs the root, the server, and the client:

```bash
npm run install:all
```

(Or run `npm install` separately in `./`, `./server`, and `./client` if you prefer.)

## 2. Configure environment variables

```bash
# Windows PowerShell
copy server\.env.example server\.env

# macOS / Linux
cp server/.env.example server/.env
```

Open `server/.env` and set:

- `MONGODB_URI` — your MongoDB connection string
  - Atlas: `mongodb+srv://<user>:<password>@<cluster>/codesync?retryWrites=true&w=majority`
  - Local: `mongodb://127.0.0.1:27017/codesync`
- `SESSION_SECRET` — any long random string (used to sign auth cookies)
- `ADMIN_USERNAME` / `ADMIN_PASSWORD` — optional, override the seeded admin
  (defaults: `admin` / `Admin@CodeSync2026`)
- `PORT` — server port (default `8080`; the client expects this)

> If you use MongoDB Atlas, allow your current IP under **Network Access** in the Atlas UI.

## 3. Start both server and client

From the project root:

```bash
npm run dev
```

That runs the server (port `8080`) and the client (port `5173`) together with color‑coded logs.
Open **http://localhost:5173** in your browser.

You can also run them separately in two terminals:

```bash
npm run dev:server
npm run dev:client
```

## 4. Sign in

- The seeded admin (created on first DB connect) can log in at `/login`:
  - Username: `admin`
  - Password: `Admin@CodeSync2026`
- Or visit `/signup` to create a regular account.

## App routes

- `/` — Landing page
- `/signup`, `/login` — Auth pages
- `/rooms` — Create or join a real-time editing room
- `/editor/:roomId` — The collaborative editor (live cursors, chat, drawing)
- `/files` — Your personal saved files (CRUD)
- `/files/:id` — Edit a saved file (auto-saves ~1 s after you stop typing)
- `/admin` — Admin dashboard (admin role only)

## How it works

- **Client** (`client/`) — React 18, Vite 5, Tailwind v3, CodeMirror, Socket.IO client.
  Vite dev server runs on `5173` and proxies `/api` (HTTP + WebSocket) to the server.
- **Server** (`server/`) — Express 4, Socket.IO, Mongoose, JWT auth via HTTP-only cookies.
  All HTTP routes are mounted under `/api`. Socket.IO uses path `/api/socket.io`.

## Project structure

```
code-sync-local/
├── package.json          # root: runs both apps with concurrently
├── README.md
├── server/               # Express + Socket.IO + Mongoose backend
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── src/
└── client/               # React + Vite frontend
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts    # proxies /api → http://localhost:8080
    ├── tailwind.config.ts
    ├── postcss.config.cjs
    ├── index.html
    ├── public/
    └── src/
```

## Building for production

```bash
npm run build              # builds the client to client/dist
cd server && npm start     # runs the server (serves API only)
```

For a single-origin deploy, you can serve `client/dist` from the server with any
static file middleware, or host the client separately and point it at the server
via the `VITE_API_TARGET` env var (used by the dev proxy).

## Troubleshooting

- **`MongoServerError: bad auth`** — wrong username/password in `MONGODB_URI`.
  If your password contains special characters, URL-encode them (e.g. `@` → `%40`,
  `#` → `%23`, `/` → `%2F`).
- **Atlas “could not connect to any servers”** — your IP isn't allow-listed in
  Atlas Network Access.
- **Port already in use** — change `PORT` in `server/.env`, and update the
  matching value in `client/vite.config.ts` (`apiTarget`) or set
  `VITE_API_TARGET=http://localhost:<your-port>` before running the client.
- **Login works but immediately logs you out** — make sure both apps run on
  `localhost` (not `127.0.0.1` mixed with `localhost`); cookies are scoped per host.
