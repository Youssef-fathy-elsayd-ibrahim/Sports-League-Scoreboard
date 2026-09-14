# Project plan

## Phase 1: Requirements and repository setup
- finalize product requirements and acceptance criteria,
- create the repo structure,
- document technical decisions,
- prepare AGENTS.md, README.md, and backlog.

## Phase 2: Frontend prototype
- create a React frontend in `frontend/`,
- centralize API access in a single service module,
- mock responses for teams/matches/standings,
- add interactive UI for managing league data.

## Phase 3: Backend tests and API design
- define endpoints for teams, matches, standings, and health checks,
- write tests that describe expected behavior,
- implement FastAPI routes,
- validate with pytest.

## Phase 4: Real persistence
- replace mock storage with SQLAlchemy model layer,
- map team and match entities to SQLite,
- ensure standings are derived consistently,
- keep DB implementation abstracted behind service functions.

## Phase 5: Integration and validation
- connect the frontend to the backend,
- verify request/response flow,
- run the test suite,
- build the frontend bundle,
- document local deployment steps.

## Risks and mitigations
- Risk: API contract drift between frontend and backend
  - Mitigation: define a clear contract and validate with tests
- Risk: data inconsistency across standings recalculations
  - Mitigation: compute standings from source data in one service layer
- Risk: user confusion over roles and permissions
  - Mitigation: UI and backend enforce simple admin/viewer rules

## Milestones
1. Spec + repo
2. Frontend mock prototype
3. Backend + tests
4. Database integration
5. Final verification and handoff
