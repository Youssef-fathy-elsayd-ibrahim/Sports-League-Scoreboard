const API_BASE = 'http://localhost:8000';
const STORAGE_KEY = 'sports-league-scoreboard-local';

const seedData = {
  teams: [
    { id: 1, name: 'Team A' },
    { id: 2, name: 'Team B' },
    { id: 3, name: 'Team C' },
  ],
  matches: [
    { id: 1, home_team_id: 1, away_team_id: 2, home_score: 2, away_score: 1, played_at: new Date().toISOString() },
    { id: 2, home_team_id: 3, away_team_id: 1, home_score: 1, away_score: 1, played_at: new Date().toISOString() },
  ],
  standings: [
    { id: 1, name: 'Team A', played: 2, wins: 1, draws: 1, losses: 0, goals_for: 3, goals_against: 2, goal_difference: 1, points: 4 },
    { id: 2, name: 'Team B', played: 1, wins: 0, draws: 0, losses: 1, goals_for: 1, goals_against: 2, goal_difference: -1, points: 0 },
    { id: 3, name: 'Team C', played: 1, wins: 0, draws: 1, losses: 0, goals_for: 1, goals_against: 1, goal_difference: 0, points: 1 },
  ],
};

const readLocalState = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return seedData;
    }
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seedData));
  return seedData;
};

const writeLocalState = (state) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: JSON.stringify(state) }));
};

const handleResponse = async (response) => {
  if (!response.ok) {
    const contentType = response.headers.get('content-type') || '';
    const errorMessage = contentType.includes('application/json')
      ? (await response.json()).detail || 'Request failed'
      : 'Request failed';
    throw new Error(errorMessage);
  }
  return response.json();
};

export const api = {
  async listTeams() {
    try {
      const response = await fetch(`${API_BASE}/teams`);
      return await handleResponse(response);
    } catch {
      return readLocalState().teams;
    }
  },

  async createTeam(name) {
    try {
      const response = await fetch(`${API_BASE}/teams`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const team = await handleResponse(response);
      return team;
    } catch {
      const state = readLocalState();
      const nextId = Math.max(0, ...state.teams.map((team) => team.id)) + 1;
      const team = { id: nextId, name };
      state.teams.push(team);
      writeLocalState(state);
      return team;
    }
  },

  async listMatches() {
    try {
      const response = await fetch(`${API_BASE}/matches`);
      return await handleResponse(response);
    } catch {
      return readLocalState().matches;
    }
  },

  async createMatch(match) {
    try {
      const response = await fetch(`${API_BASE}/matches`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(match),
      });
      return await handleResponse(response);
    } catch {
      const state = readLocalState();
      const nextId = Math.max(0, ...state.matches.map((item) => item.id)) + 1;
      const next = {
        id: nextId,
        home_team_id: match.home_team_id,
        away_team_id: match.away_team_id,
        home_score: match.home_score,
        away_score: match.away_score,
        played_at: new Date().toISOString(),
      };
      state.matches.unshift(next);
      writeLocalState(state);
      return next;
    }
  },

  async updateMatch(matchId, updates) {
    try {
      const response = await fetch(`${API_BASE}/matches/${matchId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      return await handleResponse(response);
    } catch {
      const state = readLocalState();
      const index = state.matches.findIndex((match) => match.id === matchId);
      if (index === -1) {
        throw new Error('Match not found');
      }
      state.matches[index] = {
        ...state.matches[index],
        ...updates,
      };
      writeLocalState(state);
      return state.matches[index];
    }
  },

  async getStandings() {
    try {
      const response = await fetch(`${API_BASE}/standings`);
      return await handleResponse(response);
    } catch {
      const { standings } = readLocalState();
      return standings;
    }
  },
};
