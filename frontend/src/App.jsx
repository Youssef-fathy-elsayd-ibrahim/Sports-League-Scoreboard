import { useEffect, useMemo, useState } from 'react';
import './App.css';
import { api } from './services/api';

const defaultTeamForm = { name: '' };
const defaultMatchForm = {
  home_team_id: '',
  away_team_id: '',
  home_score: 0,
  away_score: 0,
};

function App() {
  const [teams, setTeams] = useState([]);
  const [matches, setMatches] = useState([]);
  const [standings, setStandings] = useState([]);
  const [teamForm, setTeamForm] = useState(defaultTeamForm);
  const [matchForm, setMatchForm] = useState(defaultMatchForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const refreshData = async () => {
    try {
      setLoading(true);
      const [teamData, matchData, standingsData] = await Promise.all([
        api.listTeams(),
        api.listMatches(),
        api.getStandings(),
      ]);
      setTeams(teamData);
      setMatches(matchData);
      setStandings(standingsData);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load league data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
    const syncListener = () => refreshData();
    window.addEventListener('storage', syncListener);
    return () => window.removeEventListener('storage', syncListener);
  }, []);

  const teamMap = useMemo(
    () => Object.fromEntries(teams.map((team) => [team.id, team.name])),
    [teams],
  );

  const handleAddTeam = async (event) => {
    event.preventDefault();
    if (!teamForm.name.trim()) return;

    try {
      const team = await api.createTeam(teamForm.name.trim());
      setTeams((current) => [...current, team]);
      setTeamForm(defaultTeamForm);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to add team');
    }
  };

  const handleAddMatch = async (event) => {
    event.preventDefault();
    if (!matchForm.home_team_id || !matchForm.away_team_id) {
      setError('Select both teams before saving a match');
      return;
    }

    if (Number(matchForm.home_team_id) === Number(matchForm.away_team_id)) {
      setError('A team cannot play itself');
      return;
    }

    try {
      const createdMatch = await api.createMatch({
        home_team_id: Number(matchForm.home_team_id),
        away_team_id: Number(matchForm.away_team_id),
        home_score: Number(matchForm.home_score),
        away_score: Number(matchForm.away_score),
      });
      setMatches((current) => [createdMatch, ...current]);
      setMatchForm(defaultMatchForm);
      await refreshData();
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to save match');
    }
  };

  const handleUpdateScore = async (matchId, newHomeScore, newAwayScore) => {
    try {
      const updated = await api.updateMatch(matchId, {
        home_score: Number(newHomeScore),
        away_score: Number(newAwayScore),
      });
      setMatches((current) =>
        current.map((match) => (match.id === matchId ? { ...match, ...updated } : match)),
      );
      await refreshData();
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to update score');
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">League operations</p>
          <h1>Sports League Scoreboard</h1>
        </div>
        <div className="status-pill">{loading ? 'Syncing data...' : 'Live standings'}</div>
      </header>

      {error && <div className="alert">{error}</div>}

      <main className="grid-layout">
        <section className="panel">
          <h2>Add team</h2>
          <form onSubmit={handleAddTeam} className="stack-form">
            <label>
              Team name
              <input
                value={teamForm.name}
                onChange={(event) => setTeamForm({ name: event.target.value })}
                placeholder="e.g. Team D"
              />
            </label>
            <button type="submit">Add team</button>
          </form>
        </section>

        <section className="panel">
          <h2>Record match</h2>
          <form onSubmit={handleAddMatch} className="stack-form">
            <div className="inline-fields">
              <label>
                Home team
                <select
                  value={matchForm.home_team_id}
                  onChange={(event) =>
                    setMatchForm((current) => ({ ...current, home_team_id: event.target.value }))
                  }
                >
                  <option value="">Select</option>
                  {teams.map((team) => (
                    <option key={team.id} value={team.id}>{team.name}</option>
                  ))}
                </select>
              </label>

              <label>
                Away team
                <select
                  value={matchForm.away_team_id}
                  onChange={(event) =>
                    setMatchForm((current) => ({ ...current, away_team_id: event.target.value }))
                  }
                >
                  <option value="">Select</option>
                  {teams.map((team) => (
                    <option key={team.id} value={team.id}>{team.name}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="inline-fields score-fields">
              <label>
                Home score
                <input
                  type="number"
                  min="0"
                  value={matchForm.home_score}
                  onChange={(event) =>
                    setMatchForm((current) => ({ ...current, home_score: Number(event.target.value) }))
                  }
                />
              </label>

              <label>
                Away score
                <input
                  type="number"
                  min="0"
                  value={matchForm.away_score}
                  onChange={(event) =>
                    setMatchForm((current) => ({ ...current, away_score: Number(event.target.value) }))
                  }
                />
              </label>
            </div>

            <button type="submit">Save match</button>
          </form>
        </section>

        <section className="panel wide-panel">
          <h2>Standings</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Team</th>
                  <th>P</th>
                  <th>W</th>
                  <th>D</th>
                  <th>L</th>
                  <th>GF</th>
                  <th>GA</th>
                  <th>GD</th>
                  <th>Pts</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((team, index) => (
                  <tr key={team.id}>
                    <td>{index + 1}</td>
                    <td>{team.name}</td>
                    <td>{team.played}</td>
                    <td>{team.wins}</td>
                    <td>{team.draws}</td>
                    <td>{team.losses}</td>
                    <td>{team.goals_for}</td>
                    <td>{team.goals_against}</td>
                    <td>{team.goal_difference}</td>
                    <td>{team.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel wide-panel">
          <h2>Recent matches</h2>
          <div className="match-list">
            {matches.map((match) => (
              <div key={match.id} className="match-card">
                <div className="match-header">
                  <span>{teamMap[match.home_team_id] || 'Unknown'}</span>
                  <strong>
                    {match.home_score} - {match.away_score}
                  </strong>
                  <span>{teamMap[match.away_team_id] || 'Unknown'}</span>
                </div>
                <div className="match-actions">
                  <input
                    type="number"
                    min="0"
                    defaultValue={match.home_score}
                    aria-label={`Home score for ${teamMap[match.home_team_id] || 'team'}`}
                    onBlur={(event) =>
                      handleUpdateScore(match.id, event.target.value, match.away_score)
                    }
                  />
                  <input
                    type="number"
                    min="0"
                    defaultValue={match.away_score}
                    aria-label={`Away score for ${teamMap[match.away_team_id] || 'team'}`}
                    onBlur={(event) =>
                      handleUpdateScore(match.id, match.home_score, event.target.value)
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
