import React, { useState, useEffect } from 'react';
import { eventsApi } from '../services/api';
import { createEventBodySchema } from '../contracts/index.js';
import './EventForm.css';

const EventForm = ({ onSubmit, onCancel, isLoading, initialData = {}, teamName }) => {
  const [formData, setFormData] = useState({
    name: initialData.name || '',
    category: null,
  });
  const [availableCategories, setAvailableCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [fieldError, setFieldError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      if (!teamName) return;

      try {
        const response = await eventsApi.getCategories(teamName);
        setAvailableCategories(response.data);
      } catch (error) {
        console.error('Error fetching categories:', error);
        setAvailableCategories([]);
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, [teamName]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFieldError(null);
    setFormData((prev) => ({
      ...prev,
      [name]: value === '' ? null : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsed = createEventBodySchema.safeParse(formData);
    if (!parsed.success) {
      const msg = parsed.error.errors[0]?.message || 'Please fix the highlighted fields.';
      setFieldError(msg);
      return;
    }
    setFieldError(null);
    onSubmit(parsed.data);
  };

  return (
    <div className="event-form-container">
      <form className="event-form" onSubmit={handleSubmit} noValidate>
        <h2 className="form-title">
          {initialData._id ? 'Edit event' : 'Add new event'}
        </h2>

        {fieldError && (
          <div id="form-error" className="form-banner" role="alert">
            {fieldError}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="name" className="form-label">
            Event name <span aria-hidden="true">*</span>
            <span className="sr-only">(required)</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="form-input"
            placeholder="e.g. Last deployment, standup, release"
            disabled={isLoading}
            aria-invalid={fieldError ? 'true' : 'false'}
            aria-describedby={fieldError ? 'form-error' : undefined}
            autoComplete="off"
          />
        </div>

        {!loadingCategories && availableCategories.length > 0 && (
          <div className="form-group">
            <label htmlFor="category" className="form-label">
              Category <span className="text-muted">(optional)</span>
            </label>
            <select
              id="category"
              name="category"
              value={formData.category || ''}
              onChange={handleChange}
              className="form-select"
              disabled={isLoading}
            >
              <option value="">No category</option>
              {availableCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-outline btn-compact"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary btn-compact"
            disabled={isLoading || !formData.name.trim()}
          >
            {isLoading ? (
              <>
                <span className="spinner spinner--inline" aria-hidden="true" />
                <span>Saving…</span>
              </>
            ) : (
              <span>{initialData._id ? 'Update event' : 'Create event'}</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EventForm;
