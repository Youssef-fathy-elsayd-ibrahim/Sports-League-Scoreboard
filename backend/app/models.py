from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Team(Base):
    __tablename__ = 'teams'

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(80), unique=True, nullable=False)
    home_matches: Mapped[list['Match']] = relationship(
        foreign_keys='Match.home_team_id', back_populates='home_team'
    )
    away_matches: Mapped[list['Match']] = relationship(
        foreign_keys='Match.away_team_id', back_populates='away_team'
    )


class Match(Base):
    __tablename__ = 'matches'

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    home_team_id: Mapped[int] = mapped_column(ForeignKey('teams.id'), nullable=False)
    away_team_id: Mapped[int] = mapped_column(ForeignKey('teams.id'), nullable=False)
    home_score: Mapped[int] = mapped_column(Integer, default=0)
    away_score: Mapped[int] = mapped_column(Integer, default=0)
    played_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    home_team: Mapped['Team'] = relationship(foreign_keys=[home_team_id], back_populates='home_matches')
    away_team: Mapped['Team'] = relationship(foreign_keys=[away_team_id], back_populates='away_matches')
