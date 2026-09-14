const API_BASE = 'http://localhost:8000';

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
    const response = await fetch(`${API_BASE}/teams`);
    return handleResponse(response);
  },

  async createTeam(name) {
    const response = await fetch(`${API_BASE}/teams`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    return handleResponse(response);
  },

  async listMatches() {
    const response = await fetch(`${API_BASE}/matches`);
    return handleResponse(response);
  },

  async createMatch(match) {
    const response = await fetch(`${API_BASE}/matches`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(match),
    });
    return handleResponse(response);
  },

  async updateMatch(matchId, updates) {
    const response = await fetch(`${API_BASE}/matches/${matchId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return handleResponse(response);
  },

  async getStandings() {
    const response = await fetch(`${API_BASE}/standings`);
    return handleResponse(response);
  },
};
