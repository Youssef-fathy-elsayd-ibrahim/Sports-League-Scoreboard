# Sports League Scoreboard

A full-stack, AI-assisted league management application for tracking teams, recording match results, and publishing live standings.

## Quick start for new users

### 1. Clone the project
```bash
git clone https://github.com/Youssef-fathy-elsayd-ibrahim/Sports-League-Scoreboard.git
cd Sports-League-Scoreboard
```

### 2. Start the full app with one click (Windows)
From the project root, run:
```powershell
.\run_app.bat
```

This starts both the FastAPI backend and the React frontend in separate terminals.

### 3. Start manually if needed
#### Backend
```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

#### Frontend
Open a second terminal and run:
```powershell
cd frontend
npm install
npm run dev -- --host 0.0.0.0
```

### 4. Open the app
Open this in your browser:
```text
http://localhost:5173/
```

If port 5173 is already in use, Vite will choose another port and print it in the terminal. Use that URL instead.

### 5. Optional: run tests
```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -q
```

---

## 1. Project overview
This project is designed for local-first sports leagues and small competition organizers who need a simple way to:
- manage team rosters,
- record match scores,
- review real-time standings,
- persist league data across refreshes,
- support multi-tab synchronization in the browser.

## 2. Decision summary and trade-offs
### Why this architecture?
The project follows a modular microservices-inspired design instead of a single monolith because it keeps the layers independent:
- Frontend manages user interaction and rendering.
- Backend exposes structured REST APIs.
- Persistence is isolated behind a repository/service layer.
- Data sync is handled as a lightweight, browser-based concern.

### Trade-offs
- We chose SQLite over PostgreSQL for v1 to keep setup simple and local-friendly.
- We separated logic into service/repository layers so that the database can later be replaced without changing the API contract.
- The app is intentionally lightweight rather than fully distributed, which keeps it easier to run, test, and demo.

## 3. Business impact summary
The Sports League Scoreboard reduces the manual effort involved in maintaining league results and makes score tracking easier for organizers and spectators.

### Business value
- Less time spent updating standings manually.
- Fewer calculation errors in points, goal difference, and rankings.
- Better transparency for players, admins, and fans.
- Easier to run local tournaments or recurring mini-leagues.

### Expected outcomes
- Faster result entry after each match.
- Higher confidence in published standings.
- Lower operational overhead for competition management.
- Clean foundation for future features such as automated notifications and public leaderboards.

## 4. Architecture overview
The system is split into four main layers:
1. Frontend UI for league management.
2. FastAPI backend for API orchestration.
3. Service/repository layer for business rules and persistence abstraction.
4. SQLite database for durable state.

```mermaid
flowchart LR
    A[Browser / Frontend] --> B[Frontend API Client]
    B --> C[FastAPI Backend]
    C --> D[Service Layer]
    D --> E[SQLAlchemy Repository]
    E --> F[(SQLite Database)]
    A --> G[localStorage / BroadcastChannel Sync]
```

## 5. Microservices-inspired modular design
Even though this is not a fully distributed microservice deployment, the codebase is organized to follow a service-oriented separation of concerns.

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend API
    participant S as Services
    participant DB as SQLite

    U->>F: Add team / record score
    F->>B: POST /teams or /matches
    B->>S: Validate and process request
    S->>DB: Save or update records
    DB-->>S: Persisted result
    S-->>B: Response payload
    B-->>F: Updated standings
    F-->>U: Refresh UI
```

## 6. Data quality and business metrics
### Data quality requirements
- Prevent duplicate team names.
- Reject invalid scores or impossible match setups.
- Ensure home and away teams are different.
- Normalize timestamps and maintain consistent standings.
- Recalculate rankings from the authoritative stored match data.

### Business metrics to track
- total teams,
- total matches,
- matches per team,
- standings update latency,
- invalid entry rate,
- data quality failure count,
- most active league period.

## 7. Project structure
```text
Sports-League-Scoreboard/
├── _docs/
│   ├── specs.md
│   ├── plan.md
│   └── Backlog.md
├── backend/
│   ├── app/
│   ├── tests/
│   ├── .venv/
│   ├── pyproject.toml
│   └── README.md
├── frontend/
│   ├── src/
│   ├── package.json
│   └── node_modules/
├── README.md
├── AGENTS.md
├── .gitignore
├── run_app.bat
├── run_app.ps1
└── .github/ (optional for workflows)
```

## 8. Functional scope for v1
- Add teams
- Record match results
- Update scores
- Calculate rankings
- View recent matches
- Synchronize across browser tabs/windows
- Persist data after refresh
- Support admin/viewer roles in basic form

## 9. Technical stack
### Frontend
- Node.js
- React + Vite
- Centralized API client
- Live backend integration for team and standings updates

### Backend
- Python 3.11
- FastAPI
- uv for package and environment management
- pytest for tests

### Data layer
- SQLAlchemy ORM
- SQLite database
- Service layer abstraction for database-agnostic logic

## 10. Local run summary
1. Open the project root in a terminal.
2. Start the app with `run_app.bat` for the easiest Windows launch.
3. Or start the backend and frontend manually using the commands above.
4. Use the app to add teams and record scores.
5. Confirm standings update and data persists in SQLite.
6. If the frontend port changes, use the Vite-reported port from the terminal.

## 11. Known constraints
- This is a local-first project intended for easy setup and fast iteration.
- The initial version prioritizes correctness and usability over large-scale distributed deployment.
- Security and authentication are intentionally lightweight for the first release.

## 12. Next evolution ideas
- public leaderboard view,
- CSV import/export,
- analytics dashboard,
- notifications,
- advanced role management,
- cloud deployment configuration.
