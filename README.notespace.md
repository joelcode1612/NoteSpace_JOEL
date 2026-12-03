# NoteSpace

A responsive text-note management application built with Vue 3, Tailwind CSS, Express and SQLite. The design uses warm-white surfaces, amber accents, Geist Sans, JetBrains Mono and thin borders. Linear and Notion are conceptual design references; no Figma deliverable is required.

## Run locally

Prerequisite: Node.js satisfying the frontend's engines field (Node 24.12+ recommended). From the existing project root, install dependencies in the root, frontend and backend if not already installed, then run `npm run dev`. Visit http://localhost:5173. The API listens on port 3000; Vite proxies `/api` to it. SQLite opens `backend/data/notes.db` by default. Set `DB_PATH` and `PORT` in `backend/.env` if needed.

## API

| Method | Path | Result |
|---|---|---|
| GET | /api/health | Health check |
| GET | /api/notes | List notes |
| GET | /api/notes/:id | Read a note |
| POST | /api/notes | Create (201) |
| PUT | /api/notes/:id | Update (200) |
| DELETE | /api/notes/:id | Delete (204) |

Create/update JSON: `{ "title": "Example", "content": "Text", "is_pinned": 0 }`. Title and content are required. Pin status is optional. Invalid input returns 400; missing notes return 404. SQL parameters are bound. Existing compatible databases gain an `is_pinned` column without deleting notes.

## Test

Run `npm test` at the root for the backend integration test (in-memory database), and `npm run build` for frontend compilation. Manually verify create, edit, delete/cancel, refresh persistence, search, pin, duplicate, mobile viewport and network error state. Record actual results here after testing.

## Deployment

The included Dockerfile builds Vue and serves the production assets and API from Express. Build with `docker build -t notespace .` then `docker run --rm -p 3000:3000 -v notespace-data:/app/backend/data notespace`. Open http://localhost:3000. For Railway, deploy the repository with its Dockerfile, attach a persistent volume, and configure `DB_PATH` to a writable path inside that volume. Check the health endpoint and verify persistence across a redeploy. The live URL must be supplied after actual deployment. The demo is a shared single workspace without authentication; do not store private information in a public deployment.

## Development Process

The assessment asks for 2–3 genuine examples of AI use. Complete the verification/modification fields below with your own actual work before submission; these are not claims of completed testing.

### 1. UI design
- Prompt: “Redesign the NoteSpace application UI ... using a Linear-inspired, High-Craft Dark Utilitarian aesthetic” followed by “can you use white color framework”.
- AI output: a white/amber design with a collapsible sidebar, note cards, dialogs, mobile layout and design tokens.
- My modifications and verification: [Record the changes you personally made and actual viewport checks.]
- Why: [Explain why your decisions improve usability.]

### 2. Implementation
- Prompt: “where is the UI faster build and backend too”.
- AI output: Vue components, Tailwind styling, an Express CRUD API, SQLite schema migration, a test and Dockerfile.
- My modifications and verification: [Record the actual API test output and any corrections you made.]
- Why: [Explain why your validation, architecture or implementation changes were necessary.]
