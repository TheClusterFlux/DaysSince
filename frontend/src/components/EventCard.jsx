import React from 'react';
import './EventCard.css';

const EventCard = ({ event, onMarkHappened, isUpdating }) => {
  const getDaysSinceColor = (days) => {
    if (days === 0) return 'success';
    if (days <= 3) return 'warning';
    if (days <= 7) return 'info';
    return 'danger';
  };

  const daysSinceColor = getDaysSinceColor(event.daysSince);
  const markLabel = `Record that ${event.name} happened again`;

  return (
    <article className="event-card" aria-labelledby={`event-title-${event._id}`}>
      <div className="event-header">
        <div className="event-title">
          <h3 className="event-name" id={`event-title-${event._id}`}>
            {event.name}
          </h3>
          {event.category && (
            <span className={`event-category category-${event.category}`}>
              {event.category}
            </span>
          )}
        </div>
        <div className="event-actions">
          <button
            type="button"
            className="btn btn-success btn-sm btn-compact"
            onClick={() => onMarkHappened(event._id)}
            disabled={isUpdating}
            aria-busy={isUpdating}
            aria-label={markLabel}
          >
            {isUpdating ? 'Saving…' : 'Mark happened'}
          </button>
        </div>
      </div>

      <div className="event-stats" role="group" aria-label="Event statistics">
        <div className={`stat-card stat-${daysSinceColor}`}>
          <div className="stat-value">{event.daysSince}</div>
          <div className="stat-label">Days since</div>
        </div>

        <div className="stat-card stat-info">
          <div className="stat-value">{event.averageDays}</div>
          <div className="stat-label">Avg gap</div>
        </div>

        <div className="stat-card stat-neutral">
          <div className="stat-value">{event.timestamps.length}</div>
          <div className="stat-label">Count</div>
        </div>
      </div>

      <div className="event-details">
        <p className="text-muted event-details__line">
          <strong className="event-details__label">Last occurrence</strong>
          <span className="event-details__value">{event.lastOccurrence}</span>
        </p>
      </div>
    </article>
  );
};

export default EventCard;
