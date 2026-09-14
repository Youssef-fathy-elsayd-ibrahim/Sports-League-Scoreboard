import os

os.environ['DATABASE_URL'] = 'sqlite://'

from fastapi.testclient import TestClient

from app.database import Base, SessionLocal, engine
from app.main import app
from app.models import Match, Team

Base.metadata.create_all(bind=engine)
client = TestClient(app)


def reset_db():
    with SessionLocal() as session:
        session.query(Match).delete()
        session.query(Team).delete()
        session.commit()


def test_healthcheck():
    reset_db()
    response = client.get('/health')
    assert response.status_code == 200
    assert response.json()['status'] == 'ok'


def test_create_and_list_teams():
    reset_db()
    response = client.post('/teams', json={'name': 'Team A'})
    assert response.status_code == 201
    data = response.json()
    assert data['name'] == 'Team A'
    assert 'id' in data

    list_response = client.get('/teams')
    assert list_response.status_code == 200
    names = [team['name'] for team in list_response.json()]
    assert 'Team A' in names


def test_create_match_and_standings():
    reset_db()
    team1 = client.post('/teams', json={'name': 'Team B'}).json()
    team2 = client.post('/teams', json={'name': 'Team C'}).json()

    response = client.post('/matches', json={
        'home_team_id': team1['id'],
        'away_team_id': team2['id'],
        'home_score': 2,
        'away_score': 1,
    })
    assert response.status_code == 201
    match = response.json()
    assert match['home_score'] == 2
    assert match['away_score'] == 1

    standings = client.get('/standings')
    assert standings.status_code == 200
    rows = standings.json()
    assert rows[0]['name'] in {'Team B', 'Team C'}
    assert rows[0]['points'] >= 0


def test_update_match_score():
    reset_db()
    team1 = client.post('/teams', json={'name': 'Team X'}).json()
    team2 = client.post('/teams', json={'name': 'Team Y'}).json()
    match = client.post('/matches', json={
        'home_team_id': team1['id'],
        'away_team_id': team2['id'],
        'home_score': 1,
        'away_score': 0,
    }).json()

    response = client.patch(f"/matches/{match['id']}", json={'home_score': 3, 'away_score': 3})
    assert response.status_code == 200
    payload = response.json()
    assert payload['home_score'] == 3
    assert payload['away_score'] == 3
