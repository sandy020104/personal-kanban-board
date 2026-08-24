# Personal Kanban Board

A fast, minimalist, single-user Kanban board that runs entirely on your machine. All data is saved to a local JSON file — nothing leaves your computer.

## Features

- Three default columns (To Do, In Progress, Done) — add, rename, or delete columns freely
- Task cards with a title, a markdown description, a color-coded priority (High/Medium/Low), and an optional due date
- Full drag-and-drop: move cards between columns or reorder them within a column
- Auto-save to a local JSON file — nothing is lost when you close the app
- A toggleable analytics panel: tasks completed this week and a breakdown of tasks by priority

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Client | Vite + React 18 + TypeScript + Tailwind CSS v4 | Fast dev server, minimal build config, no runtime bloat |
| Server | Node + Express (TypeScript) | Tiny, testable API surface; also serves the built client in production |
| Shared | A small `shared` workspace of types + a zod schema | One source of truth for the `Board` shape on both sides of the API |
| Persistence | A JSON file (`server/data/board.json`) with atomic writes | Avoids native-module build issues (e.g. `better-sqlite3` on Windows); atomic temp-file-then-rename writes plus a `.bak` copy protect against corruption |
| Drag & drop | `@dnd-kit` | Actively maintained and safe under React 18 StrictMode (unlike `react-beautiful-dnd`) |
| State | Zustand | Store actions are pure reducers over the board object — no I/O inside them, which is what makes the core state transitions directly unit-testable |

## Architecture

```
Personal Kanban Board/
├── shared/    @kanban/shared — Board/Column/Task types + zod validation schema
├── server/    @kanban/server — Express API + JSON file storage
└── client/    @kanban/client — React app (UI, Zustand store, drag-and-drop)
```

**Data flow**: the client holds the board in a Zustand store. Every store action (`addTask`, `moveTask`, `deleteColumn`, ...) is a pure function that returns a new `board` object — no network calls happen inside them. A separate module, `client/src/lib/persistence.ts`, subscribes to the store and debounce-saves (~400ms) the whole board to `PUT /api/board`, with an immediate flush on tab close/hide so the last edit is never lost. On load, the client calls `GET /api/board`.

**Server**: `server/src/app.ts` exports an Express app factory (no bound port), which makes it directly testable with `supertest`. The only two meaningful routes are `GET /api/board` and `PUT /api/board` — the whole board is read/written as one JSON document, validated against the shared zod schema on write. If the file is missing or corrupt, the server transparently falls back to a fresh default board instead of crashing.

**"Completed this week"**: rather than depending on hardcoded column names, any column can be flagged `isDoneColumn` in its settings (the default "Done" column has this on by default). Moving a task into such a column stamps `completedAt`; moving it back out clears it. This means renaming or adding custom "done" columns doesn't break the analytics.

### File layout

```
shared/src/
  types.ts       Board / Column / Task / BoardSettings types, createDefaultBoard()
  schema.ts      zod schema mirroring types.ts, used to validate PUT /api/board bodies

server/src/
  app.ts               Express app factory (routes + static client in prod)
  index.ts             binds the port and starts the server
  routes/board.ts       GET/PUT /api/board
  routes/health.ts      GET /api/health
  storage/jsonStorage.ts  atomic read/write of server/data/board.json, with .bak backup

client/src/
  store/boardStore.ts   Zustand store — all board mutations as pure actions
  lib/api.ts             fetch wrappers for GET/PUT /api/board
  lib/persistence.ts     debounced auto-save + flush-on-close
  lib/stats.ts            analytics calculations (completed this week, priority breakdown)
  components/board/       Board, Column, Card, AddColumnButton (drag-and-drop lives here)
  components/modal/       TaskModal (create/edit), ColumnSettingsModal, ConfirmDialog
  components/analytics/   AnalyticsPanel and its stat tiles
  components/common/      PriorityTag, MarkdownRenderer, Button, IconButton
```

## Running locally

Requires Node.js 18+.

```bash
npm install
npm run dev
```

This starts the Express API on `http://localhost:3001` and the Vite dev server on `http://localhost:5173` (which proxies `/api/*` to Express). Open `http://localhost:5173`.

For day-to-day use once you're happy with it, you don't need two dev processes — build it once and run a single server:

```bash
npm run start
```

This builds the client and server, then starts one Express process on `http://localhost:3001` that serves both the UI and the API.

## Testing

```bash
npm run test
```

Runs the unit test suites for `server` (storage atomic-write/corruption-recovery, API routes via `supertest`) and `client` (Zustand store transitions — add/edit/delete/move task, add/rename/delete column, column deletion strategies — and the analytics calculations).

## Data location

Board data lives in `server/data/board.json`, created automatically on first run. It's gitignored by default since it's local, per-user data. Delete it (or move it aside) if you ever want to reset to a fresh board.
