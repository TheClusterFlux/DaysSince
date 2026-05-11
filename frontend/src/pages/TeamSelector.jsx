import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { teamsApi } from '../services/api';
import { teamNameParamSchema } from '../contracts/index.js';

const TeamSelector = () => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newTeamName, setNewTeamName] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formError, setFormError] = useState(null);

  const fetchTeams = async () => {
    try {
      setIsLoading(true);
      const response = await teamsApi.getAll();
      setTeams(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching teams:', err);
      setError('Failed to load teams. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    const slug = newTeamName.trim().toLowerCase();
    const parsed = teamNameParamSchema.safeParse(slug);
    if (!parsed.success) {
      const msg = parsed.error.errors[0]?.message || 'Use only letters, numbers, and hyphens.';
      setFormError(msg);
      return;
    }

    setFormError(null);

    try {
      const teamData = {
        displayName:
          slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' ') + ' team',
        description: `Days since tracking for ${slug}`,
        categories: ['deployment', 'meeting', 'release'],
      };

      await teamsApi.createOrUpdate(slug, teamData);
      navigate(`/${slug}`);
    } catch (err) {
      console.error('Error creating team:', err);
      setError('Failed to create team. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="text-center" aria-busy="true" aria-live="polite">
        <div className="spinner" style={{ margin: '2rem auto' }}></div>
        <p className="text-muted">Loading teams…</p>
      </div>
    );
  }

  return (
    <div className="home-page">
      <header className="home-hero text-center">
        <h1 className="hero-title">Days Since</h1>
        <p className="hero-subtitle text-muted">
          Track how long it has been since important team events.
        </p>
      </header>

      {error && (
        <div className="alert-banner" style={{ maxWidth: '28rem', margin: '0 auto 0.75rem' }} role="alert">
          <p className="alert-banner__text">{error}</p>
          <button type="button" className="btn btn-outline btn-sm" onClick={fetchTeams}>
            Retry
          </button>
        </div>
      )}

      <section
        className="card card-compact home-card"
        aria-labelledby="team-picker-heading"
      >
        <h2 id="team-picker-heading" className="section-title" style={{ marginBottom: '0.75rem' }}>
          Choose a team
        </h2>

        {teams.length === 0 ? (
          <p className="text-muted" style={{ marginBottom: '0.75rem' }}>
            No teams yet. Create one below to get started.
          </p>
        ) : (
          <ul className="team-list" role="list">
            {teams.map((team) => (
              <li key={team.name} className="team-list__item">
                <button
                  type="button"
                  className="team-tile"
                  onClick={() => navigate(`/${team.name}`)}
                >
                  <span className="team-tile__name">{team.displayName}</span>
                  {team.description && (
                    <span className="team-tile__desc text-muted">{team.description}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}

        {!showCreateForm ? (
          <button
            type="button"
            className="btn btn-primary btn-compact"
            style={{ marginTop: '0.25rem' }}
            onClick={() => {
              setShowCreateForm(true);
              setFormError(null);
            }}
          >
            Create new team
          </button>
        ) : (
          <form onSubmit={handleCreateTeam} className="create-team-form">
            {formError && (
              <div id="team-form-error" className="form-banner" role="alert">
                {formError}
              </div>
            )}
            <div className="form-group" style={{ marginBottom: '0.65rem' }}>
              <label htmlFor="teamName" className="form-label">
                Team URL slug
              </label>
              <input
                type="text"
                id="teamName"
                value={newTeamName}
                onChange={(e) => {
                  setNewTeamName(e.target.value);
                  setFormError(null);
                }}
                className="form-input"
                placeholder="e.g. dxl, umoja, frontend"
                autoComplete="off"
                aria-invalid={formError ? 'true' : 'false'}
                aria-describedby={formError ? 'team-form-error' : 'team-slug-hint'}
              />
              <p id="team-slug-hint" className="text-muted" style={{ fontSize: '0.8125rem', marginTop: '0.35rem' }}>
                Lowercase letters, numbers, and hyphens only. This is the first segment of your team URL (for example{' '}
                <span className="inline-code">/dxl</span>).
              </p>
            </div>

            <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline btn-compact"
                onClick={() => {
                  setShowCreateForm(false);
                  setNewTeamName('');
                  setFormError(null);
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary btn-compact"
                disabled={!newTeamName.trim()}
              >
                Create team
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};

export default TeamSelector;
