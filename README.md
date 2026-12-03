# NoteSpace

NoteSpace is a responsive web application for managing text-based notes. It was developed for the Intern Full Stack Web Developer Pre-Task to demonstrate CRUD operations, JavaScript fundamentals, REST API integration and database persistence.

The interface uses a light, warm-white and amber design inspired by the clean workspace layouts of Linear and Notion.

**Live demo:** Pending deployment. Replace this line with the actual public HTTPS URL before submission.

> Demo workspace: There is no authentication. Anyone who accesses the deployed application can view, edit and delete shared notes. Use sample data only; do not enter confidential information.

## Features

- Create notes with a title and plain-text content.
- View, edit and delete notes with a confirmation dialog.
- Search by title or content, sort notes and filter pinned or recent notes.
- Pin/unpin and duplicate notes; switch between grid and list views.
- Responsive desktop and mobile layouts, loading and empty states, error feedback and success notifications.
- Keyboard shortcut: Ctrl+K (Windows/Linux) or Cmd+K (macOS) to focus search.
- SQLite file-based storage and a multi-stage Docker build.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | Vue 3, JavaScript (ES6+), Vite |
| Styling | Tailwind CSS v4, Lucide Vue |
| Typography | Geist Sans, JetBrains Mono |
| Backend | Node.js, Express |
| Database | SQLite via `node:sqlite` |
| API integration | Fetch API, async/await |
| Backend testing | Node.js Test Runner, Supertest |
| Development launcher | Concurrently, Nodemon |
| Containerization | Docker |
| Intended deployment | Railway (persistent volume) |

## Project Structure

```text
NoteSpace/
├── frontend/
│   ├── src/
│   │   ├── assets/tailwind.css
│   │   ├── components/
│   │   │   ├── NoteCard.vue
│   │   │   ├── NoteEditor.vue
│   │   │   └── DeleteDialog.vue
│   │   ├── services/notesApi.js
│   │   ├── App.vue
│   │   └── main.js
│   ├── vite.config.js
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── app.js
│   │   ├── database.js
│   │   └── server.js
│   ├── test/notes.test.js
│   ├── data/notes.db          # Generated at runtime
│   └── package.json
├── Dockerfile
├── .dockerignore
├── .gitignore
├── package.json
└── README.md
```

## Local Development

### Prerequisites

- Node.js 24 LTS, version 24.12.0 or later in the 24.x series recommended (satisfies the supplied frontend engine requirement and supports `node:sqlite`).
- npm, Git (for cloning), and a web browser.
- Docker Desktop is optional for local development, but required to run the Docker instructions on Windows.

### Installation

Clone the repository or open the existing NoteSpace project. From the project root, install the dependencies:

```powershell
npm install
npm --prefix frontend install
npm --prefix backend install
```

If the committed lockfiles are in sync, `npm ci` can be used in each directory instead for reproducible installs.

### Start the application

From the project root:

```powershell
npm run dev
```

| Service | URL |
| --- | --- |
| Frontend | http://localhost:5173 |
| Backend | http://localhost:3000 |
| Health check | http://localhost:3000/api/health |
| Notes API | http://localhost:3000/api/notes |

Alternatively, use two terminals:

```powershell
npm --prefix frontend run dev
```

```powershell
npm --prefix backend run dev
```

Vite proxies `/api` requests to Express during development. Press Ctrl+C to stop the development servers.

### Environment variables

The default values are sufficient for local development. Optionally create `backend/.env`:

```dotenv
PORT=3000
DB_PATH=./data/notes.db
FRONTEND_ORIGIN=http://localhost:5173
```

| Variable | Description |
| --- | --- |
| `PORT` | Express listening port (default 3000). |
| `DB_PATH` | SQLite file location. Relative paths resolve from the backend process's working directory. |
| `FRONTEND_ORIGIN` | Allowed CORS origin for cross-origin development requests. |
| `NODE_ENV` | Set to `production` when serving the compiled Vue frontend via Express. |

Do not commit local environment files or database files.

## Database

SQLite creates the `notes` table automatically if it does not exist. No separate database server is required. A compatible existing table without `is_pinned` receives that column without deleting records.

| Column | Type | Description |
| --- | --- | --- |
| `id` | INTEGER | Primary key, auto-increment |
| `title` | TEXT | Required note title |
| `content` | TEXT | Required note content |
| `created_at` | TEXT | Creation timestamp, defaults to current timestamp |
| `updated_at` | TEXT | Last modification timestamp |
| `is_pinned` | INTEGER | Pin status, defaults to 0 |

During local development, `backend/data/notes.db` stores notes across restarts. Run the backend through its npm scripts to keep the working directory consistent. Docker uses a separate named volume, and cloud deployment requires a writable persistent volume. The Docker database does not automatically contain the local development records.

## REST API

Base URL: `http://localhost:3000` (local API or Docker).

| Method | Endpoint | Description | Success status |
| --- | --- | --- | --- |
| GET | `/api/health` | Check API and database connection | 200 |
| GET | `/api/notes` | Retrieve all notes | 200 |
| GET | `/api/notes/:id` | Retrieve a note | 200 |
| POST | `/api/notes` | Create a note | 201 |
| PUT | `/api/notes/:id` | Update a note, including pin status | 200 |
| DELETE | `/api/notes/:id` | Delete a note | 204 |

Example create/update request (`Content-Type: application/json`):

```json
{
  "title": "Project ideas",
  "content": "Plan the NoteSpace demonstration.",
  "is_pinned": 0
}
```

Title and content are required for both create and update. Pin status is optional (0/1 or boolean). The backend validates IDs, non-empty titles (up to 120 characters after trimming), non-empty content (up to 20,000 characters), and pin status. Invalid requests return 400; missing notes return 404; oversized JSON requests return 413.

The implementation uses parameterized SQL queries, server-side validation, a 256 KB JSON body limit and CORS configuration. These are basic protections, not authentication. Helmet, rate limiting and additional database constraint migrations are outside the current scope.

## Docker (Optional Bonus)

The supplied multi-stage Dockerfile builds the Vue frontend, installs production backend dependencies and serves both the frontend and API through Express on port 3000. The runtime uses the non-root `node` user. `.dockerignore` excludes dependencies, build output, environment files and local database files.

### Build and run

Start Docker Desktop and verify the engine is running:

```powershell
docker info
```

Run the following commands from the NoteSpace project root. Stop any local server occupying port 3000 first.

```powershell
docker build -t notespace:latest .
docker volume create notespace-data
docker run -d --name notespace -p 3000:3000 -v notespace-data:/app/backend/data notespace:latest
```

Open http://localhost:3000. There is no need to run `npm run dev` when using Docker.

| Command | Purpose |
| --- | --- |
| `docker build -t notespace:latest .` | Build and tag the production image using the Dockerfile in the current directory. |
| `docker volume create notespace-data` | Create independent persistent storage for the SQLite database. |
| `docker run -d ...` | Start the container in the background, publish port 3000 and mount the volume. |
| `docker ps` | List running containers. |
| `docker logs notespace` | Display application logs. |
| `docker ps -a` | Inspect running and stopped containers when troubleshooting. |

Check the container and health endpoint:

```powershell
docker ps
docker logs notespace
Invoke-RestMethod http://localhost:3000/api/health
```

### Stop, restart or rebuild

```powershell
docker stop notespace
docker start notespace
```

After changing the source code, rebuild the image and replace the container:

```powershell
docker build -t notespace:latest .
docker stop notespace
docker rm notespace
docker run -d --name notespace -p 3000:3000 -v notespace-data:/app/backend/data notespace:latest
```

The named volume is reused and should preserve existing container notes. Do not remove `notespace-data` or prune volumes containing data you need. If a container named `notespace` already exists, start it or remove it before issuing another `docker run` with the same name.

If the Docker build fails at `npm ci`, check that both frontend and backend have synchronized `package-lock.json` files. If the Docker API is unavailable, start Docker Desktop and retry `docker info` before building.

## Testing

From the project root:

```powershell
npm --prefix backend test
npm --prefix frontend run build
```

The included backend integration test uses an isolated in-memory SQLite database, so it does not modify development notes. It covers the health endpoint, CRUD, validation, pinning and missing or invalid IDs.

Manual verification checklist (mark only after testing):

- [ ] Create, view, update and delete a note; verify canceling deletion keeps the note.
- [ ] Reject blank titles and content; verify API error feedback.
- [ ] Test search, sorting, pinning, duplication and grid/list switching.
- [ ] Verify desktop and mobile layout, loading and empty states.
- [ ] Refresh and restart the local backend; confirm notes remain.
- [ ] Create a Docker note and rebuild the container with the same volume; confirm the note remains.
- [ ] Verify the deployed HTTPS URL, CRUD and persistence after redeploying.

**Verification results:** Record actual build, automated test and manual test results before submission. No successful local Docker run or live deployment has been established in this document.

## Deployment (Railway)

The intended deployment uses a single service for the compiled frontend and Express API, based on the existing Dockerfile.

1. Push the source code, Dockerfile and both application lockfiles to a GitHub repository. Ensure `.env`, local database files, dependencies and installer backups are ignored.
2. Create a Railway project and deploy the GitHub repository using its root directory.
3. Configure the service with `NODE_ENV=production`, `PORT=3000` (or the port supplied by the platform), and `DB_PATH=/app/backend/data/notes.db`.
4. Attach a persistent volume at `/app/backend/data`. Confirm the runtime user can write to the mount before testing the API. Keep a single service replica for this SQLite setup.
5. Enable public networking and generate a public HTTPS domain pointing to the application port.
6. Verify the website and `/api/health`, perform CRUD, then redeploy and verify that the sample notes remain.
7. Update the live demo link at the top of this README and submit the actual URL through the assessment link.

Hosting costs and interface options depend on the provider's current plan. Deployment and volume configuration must be verified on the actual service.

## Development Process

AI was used to explore UI design, generate implementation code and troubleshoot the setup. The following examples describe actual prompts and suggested outputs from development. Verification items are explicitly marked as pending where no result has been provided.

### Example 1 — UI design and framework selection

- **Prompt:** “Redesign the ‘NoteSpace’ application UI across all views ... using a Linear-inspired, High-Craft Dark Utilitarian aesthetic.” Follow-up: “can you use white color framework”.
- **AI output:** A light utilitarian dashboard proposal using white surfaces, amber accents, thin borders, a compact sidebar, responsive note cards and create/edit/delete dialogs.
- **Modification / verification:** I requested the change from dark to light surfaces and selected the Tailwind CSS approach after comparing it with the framework options in the assessment. Desktop/mobile browser verification remains to be recorded.
- **Reason:** A consistent light theme and custom styling make the interface readable and distinctive without relying on heavy decorative effects.

### Example 2 — Frontend and backend implementation

- **Prompt:** “where is the UI faster build and backend too”.
- **AI output:** Vue components, Tailwind styles, Fetch API service, Express CRUD routes, SQLite initialization, an integration test and a Dockerfile.
- **Modification / verification:** I checked the frontend, backend and root `package.json` configurations and identified incorrect launcher scripts in the backend package. The scripts were corrected in the suggested configuration. Record the actual applied changes and the results of `npm --prefix backend test` and `npm --prefix frontend run build` here before submission.
- **Reason:** Separating the package scripts and testing the API independently makes it easier to isolate configuration errors and understand the application flow.

### Example 3 — Docker and persistence

- **Prompt:** “these command write for what and preapre the readme md to me”.
- **AI output:** An explanation of Docker images, containers, port mappings and named volumes, together with the Docker build/run instructions.
- **Modification / verification:** I checked the supplied Dockerfile and `.dockerignore` during development and ran `docker info`. The output showed an installed client but an unavailable engine at that point. The successful engine check, Docker build and volume persistence test still need to be recorded if not completed since then.
- **Reason:** Keeping database storage separate from the replaceable container avoids losing notes during image rebuilds and makes the application easier to run on another machine.

Before submitting, review these examples in your own words and replace pending verification details with the actual commands, results and changes you personally made. Do not claim tests or deployment succeeded until verified.

## Scope and Limitations

NoteSpace is a single shared demonstration workspace. User accounts, login, ownership permissions, rich-text editing and file uploads are not part of the stated pre-task requirements. The focus is reliable text-note CRUD, a responsive interface, clear documentation and a working deployment.
