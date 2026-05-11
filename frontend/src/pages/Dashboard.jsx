import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import EventCard from '../components/EventCard.jsx';
import { eventsApi } from '../services/api';

const Dashboard = () => {
  const { teamName } = useParams();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingIds, setUpdatingIds] = useState(() => new Set());

  const fetchEvents = useCallback(
    async (options = {}) => {
      const { silent } = options;
      try {
        if (!silent) {
          setIsLoading(true);
        }
        const response = await eventsApi.getByTeam(teamName);
        setEvents(response.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching events:', err);
        setError('Failed to load events. Please try again.');
      } finally {
        if (!silent) {
          setIsLoading(false);
        }
      }
    },
    [teamName]
  );

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const setUpdating = (eventId, on) => {
    setUpdatingIds((prev) => {
      const next = new Set(prev);
      if (on) {
        next.add(eventId);
      } else {
        next.delete(eventId);
      }
      return next;
    });
  };

  const handleMarkHappened = async (eventId) => {
    setError(null);
    setUpdating(eventId, true);
    try {
      const { data } = await eventsApi.update(teamName, eventId);
      setEvents((prev) =>
        prev.map((e) => (String(e._id) === String(eventId) ? { ...e, ...data } : e))
      );
    } catch (err) {
      console.error('Error marking event as happened:', err);
      setError('Failed to update event. Please try again.');
    } finally {
      setUpdating(eventId, false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center" aria-busy="true" aria-live="polite">
        <div className="spinner" style={{ margin: '2rem auto' }}></div>
        <p className="text-muted">Loading events...</p>
      </div>
    );
  }

  return (
    <div>
      {error && (
        <div
          className="alert-banner"
          role="alert"
          aria-live="assertive"
        >
          <p className="alert-banner__text">{error}</p>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => fetchEvents({ silent: true })}
          >
            Retry
          </button>
        </div>
      )}

      <div
        className="page-header dashboard-header"
        tabIndex={-1}
      >
        <div className="page-header__text">
          <h1 className="page-title">
            {teamName.charAt(0).toUpperCase() + teamName.slice(1)} team
          </h1>
          <p className="page-subtitle text-muted">
            Track milestones and log when something happens again.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-compact"
          onClick={() => navigate(`/${teamName}/add-event`)}
        >
          Add event
        </button>
      </div>

      {events.length === 0 ? (
        <div className="text-center">
          <div className="card card-compact" style={{ maxWidth: '28rem', margin: '0 auto' }}>
            <div className="empty-emoji" aria-hidden="true">
              📅
            </div>
            <h2 className="section-title">No events yet</h2>
            <p className="text-muted mb-4">
              Add your first event to start counting days since it last happened.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-compact"
              onClick={() => navigate(`/${teamName}/add-event`)}
            >
              Add your first event
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`event-grid ${events.length === 1 ? 'event-grid--single' : ''}`}
          id="event-list"
        >
          {events.map((event) => (
            <EventCard
              key={event._id}
              event={event}
              onMarkHappened={handleMarkHappened}
              isUpdating={updatingIds.has(event._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
