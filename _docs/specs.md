# Sports League Scoreboard

## 1. Product summary
The Sports League Scoreboard is a lightweight league-management application for tracking teams, recording matches, and computing live standings. It supports a local demo use case and a lightweight multi-role admin/viewer workflow.

## 2. Suggested app name
**Sports League Scoreboard**

## 3. Problem to solve
League organizers need a fast way to:
- add and manage teams,
- log match results,
- update scores as games change,
- review standings in real time,
- support shared usage across browser tabs or sessions.

## 4. Target users
- League admin / organizer
- Viewer / audience with read-only access
- Local demo or personal competition use

## 5. Core user stories
### Admin
- As an admin, I can add a team so that it appears in the league.
- As an admin, I can create a match between two teams.
- As an admin, I can update scorelines and match details.
- As an admin, I can delete or correct invalid data.
- As an admin, I can review standings by points, goals scored, goal difference, and recent form.

### Viewer
- As a viewer, I can browse the current standings.
- As a viewer, I can see recent matches and leaderboard status.
- As a viewer, I can refresh the page without losing data.

## 6. Functional requirements
### Team management
- Add new teams with a unique name.
- Update team display names.
- Remove teams only when there are no active match records tied to them.
- Prevent duplicate team names.

### Match management
- Record a match with home team, away team, score, and timestamp.
- Support score updates after a result changes.
- Support deleting a match if needed.
- Prevent matches where the same team plays itself.

### Standings
- Rank teams by points.
- Tie-breakers: points, goal difference, goals scored, then name.
- Show wins, draws, losses, goals for, goals against, and played.

### Shared synchronization
- Data updates should sync across browser tabs/windows for the same user session.
- Data should persist after refresh using a local database.

### Roles and access
- Admin role can create/edit/delete data.
- Viewer role can view league data.
- If no auth is configured, the app runs in a local single-user mode with admin privileges.

## 7. Non-functional requirements
- Fast response times for common actions.
- Small footprint and easy local deployment.
- Clear validation and user-friendly error messages.
- Backend API should be documented with OpenAPI.
- Frontend should use centralized API calls and mocked data during prototyping.

## 8. Data model
### Team
- id: integer
- name: string
- created_at: datetime

### Match
- id: integer
- home_team_id: integer
- away_team_id: integer
- home_score: integer
- away_score: integer
- played_at: datetime

### User (optional for role support)
- id: integer
- username: string
- role: admin | viewer
- password_hash: string

## 9. Business metrics and data quality
### Business metrics
- Number of teams in the league
- Number of matches recorded
- Average matches per team
- Current standings update latency
- Match completion rate
- Duplicate or invalid team submissions prevented

### Data quality checks
- Duplicate team names rejected
- Team names trimmed and validated
- Valid score values only (non-negative integers)
- Home and away team cannot be identical
- Match timestamps normalized to UTC
- Standings recalculated consistently after every match update

## 10. Technical architecture
The app uses a microservices-inspired modular architecture with clear separation between:
- frontend presentation layer,
- API backend,
- business logic / service layer,
- persistence layer,
- data synchronization layer.

This is intentionally lightweight rather than a full distributed microservice implementation. It keeps deployment simple while preserving modular boundaries.

## 11. Acceptance criteria
- Users can add teams and record matches.
- League rankings update immediately after a result is submitted.
- Data persists after refresh.
- Frontend and backend communicate over REST APIs.
- SQLAlchemy + SQLite stores the final application state.
- Tests cover key domain behavior.

## 12. Risks and assumptions
- Local deployment is the primary target in v1.
- Authentication is lightweight and optional in the first phase.
- Browser tab syncing is implemented using storage events and refresh-safe state rehydration.
- The app is optimized for score-tracking rather than broadcast-heavy analytics.

## 13. Open questions
- Should the app be single-user or multi-user?
- Is viewer access required for demo purposes?
- Should match data be editable after creation?
- Do you want a public leaderboard view in v1?

## 14. Proposed scope for v1
- Add teams
- Add matches
- Update scores
- View leaderboard
- Persist data locally
- Basic role separation
- Browser tab sync

## 15. Suggested milestone split
- M1: product spec and architecture
- M2: frontend prototype with mocked API
- M3: FastAPI backend with tests
- M4: real DB + data persistence
- M5: frontend/backend integration and validation

## 16. Definition of done
The project is done when:
- the app runs locally,
- the frontend works with real backend responses,
- rankings calculate correctly,
- data persists in SQLite,
- the required docs and repo files are committed and ready to push.
