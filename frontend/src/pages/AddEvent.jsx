import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import EventForm from '../components/EventForm.jsx';
import { eventsApi } from '../services/api';

const AddEvent = () => {
  const { teamName } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (formData) => {
    try {
      setIsLoading(true);
      setError(null);
      await eventsApi.create(teamName, formData);
      navigate(`/${teamName}`);
    } catch (err) {
      console.error('Error creating event:', err);
      setError('Failed to create event. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(`/${teamName}`);
  };

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '1rem' }}>
        <div className="page-header__text">
          <button
            type="button"
            className="btn btn-outline btn-compact mb-4"
            onClick={() => navigate(`/${teamName}`)}
          >
            ← Back
          </button>
          <h1 className="page-title">Add event</h1>
          <p className="page-subtitle text-muted">
            New counter for the <span className="inline-code">{teamName}</span> team.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert-banner mb-4" role="alert">
          <p className="alert-banner__text">{error}</p>
        </div>
      )}

      <EventForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isLoading={isLoading}
        teamName={teamName}
      />
    </div>
  );
};

export default AddEvent;
