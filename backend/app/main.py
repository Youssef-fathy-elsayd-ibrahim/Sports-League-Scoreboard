from __future__ import annotations

from datetime import datetime, timezone

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import SessionLocal, init_db
from app.models import Match, Team

init_db()

app = FastAPI(title='Sports League Scoreboard API')
app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://localhost:5173', 'http://127.0.0.1:5173'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


class TeamCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=80)


class MatchCreateRequest(BaseModel):
    home_team_id: int
    away_team_id: int
    home_score: int = Field(default=0, ge=0)
    away_score: int = Field(default=0, ge=0)


class MatchUpdateRequest(BaseModel):
    home_score: int | None = Field(default=None, ge=0)
    away_score: int | None = Field(default=None, ge=0)


class TeamResponse(BaseModel):
    id: int
    name: str


class MatchResponse(BaseModel):
    id: int
    home_team_id: int
    away_team_id: int
    home_score: int
    away_score: int
    played_at: datetime


class StandingsResponse(BaseModel):
    id: int
    name: str
    played: int
    wins: int
    draws: int
    losses: int
    goals_for: int
    goals_against: int
    goal_difference: int
    points: int


def get_db() -> Session:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.get('/health')
def healthcheck() -> dict[str, str]:
    return {'status': 'ok'}


@app.get('/teams', response_model=list[TeamResponse])
def list_teams(db: Session = Depends(get_db)) -> list[Team]:
    return db.scalars(select(Team).order_by(Team.name)).all()


@app.post('/teams', status_code=status.HTTP_201_CREATED, response_model=TeamResponse)
def create_team(payload: TeamCreateRequest, db: Session = Depends(get_db)) -> Team:
    normalized_name = payload.name.strip()
    exists = db.scalar(select(Team).where(Team.name == normalized_name))
    if exists:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail='Team name already exists')

    team = Team(name=normalized_name)
    db.add(team)
    db.commit()
    db.refresh(team)
    return team


@app.post('/matches', status_code=status.HTTP_201_CREATED, response_model=MatchResponse)
def create_match(payload: MatchCreateRequest, db: Session = Depends(get_db)) -> Match:
    if payload.home_team_id == payload.away_team_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='A team cannot play itself')

    home = db.get(Team, payload.home_team_id)
    away = db.get(Team, payload.away_team_id)
    if home is None or away is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='One or both teams were not found')

    match = Match(
        home_team_id=payload.home_team_id,
        away_team_id=payload.away_team_id,
        home_score=payload.home_score,
        away_score=payload.away_score,
        played_at=datetime.now(timezone.utc),
    )
    db.add(match)
    db.commit()
    db.refresh(match)
    return match


@app.get('/matches', response_model=list[MatchResponse])
def list_matches(db: Session = Depends(get_db)) -> list[Match]:
    return db.scalars(select(Match).order_by(Match.played_at.desc())).all()


@app.patch('/matches/{match_id}', response_model=MatchResponse)
def update_match(match_id: int, payload: MatchUpdateRequest, db: Session = Depends(get_db)) -> Match:
    match = db.get(Match, match_id)
    if match is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Match not found')

    if payload.home_score is not None:
        match.home_score = payload.home_score
    if payload.away_score is not None:
        match.away_score = payload.away_score

    db.commit()
    db.refresh(match)
    return match


@app.get('/standings', response_model=list[StandingsResponse])
def get_standings(db: Session = Depends(get_db)) -> list[dict]:
    teams = db.scalars(select(Team).order_by(Team.name)).all()
    standings_map = {
        team.id: {
            'id': team.id,
            'name': team.name,
            'played': 0,
            'wins': 0,
            'draws': 0,
            'losses': 0,
            'goals_for': 0,
            'goals_against': 0,
            'goal_difference': 0,
            'points': 0,
        }
        for team in teams
    }

    matches = db.scalars(select(Match)).all()
    for match in matches:
        home = standings_map[match.home_team_id]
        away = standings_map[match.away_team_id]

        home['played'] += 1
        away['played'] += 1
        home['goals_for'] += match.home_score
        home['goals_against'] += match.away_score
        away['goals_for'] += match.away_score
        away['goals_against'] += match.home_score

        if match.home_score > match.away_score:
            home['wins'] += 1
            home['points'] += 3
            away['losses'] += 1
        elif match.away_score > match.home_score:
            away['wins'] += 1
            away['points'] += 3
            home['losses'] += 1
        else:
            home['draws'] += 1
            away['draws'] += 1
            home['points'] += 1
            away['points'] += 1

    for stats in standings_map.values():
        stats['goal_difference'] = stats['goals_for'] - stats['goals_against']

    ranked = sorted(
        standings_map.values(),
        key=lambda row: (-row['points'], -row['goal_difference'], -row['goals_for'], row['name']),
    )
    return ranked
