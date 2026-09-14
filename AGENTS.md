# AGENTS.md

## Project context
This repository contains a full-stack sports league scoreboard application with:
- frontend in `frontend/`
- backend in `backend/`
- specification and project planning under `_docs/`

## Working conventions
- Keep the front end and backend modular.
- Prefer clear, well-named components and service modules.
- Centralize all API calls in a dedicated frontend service layer.
- Use TDD for backend endpoints and business logic.
- Keep documentation up to date when architecture changes.

## Build and validation
- Frontend: run the app with the Vite development server and verify build output.
- Backend: use `uv` and `pytest` for dependency management and testing.
- Ensure all requested features are validated before completion.

## Important notes
- Do not overshoot beyond the v1 requirements unless asked.
- Keep the app simple, local-first, and easy to run.
- Document trade-offs in the README.
