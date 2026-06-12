'use client';

import { useState, FormEvent } from 'react';

/**
 * PaperInput — Main input component for entering arXiv paper IDs or URLs.
 *
 * Features:
 * - Validates arXiv ID format (regex: \d{4}\.\d{4,5})
 * - Auto-extracts ID from arXiv URLs
 * - Loading state with animated spinner
 * - Error state with helpful messages
 * - Keyboard submit (Enter key)
 *
 * Design: Glassmorphism card with gradient border on focus
 */

interface PaperInputProps {
  onSubmit: (query: string) => void;
  isLoading: boolean;
  error: string | null;
}

// Regex to validate arXiv IDs
const ARXIV_ID_REGEX = /\d{4}\.\d{4,5}(v\d+)?/;
const ARXIV_URL_REGEX = /arxiv\.org\/(abs|pdf)\/([\d.]+v?\d*)/i;

export default function PaperInput({ onSubmit, isLoading, error }: PaperInputProps) {
  const [query, setQuery] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const validateInput = (input: string): boolean => {
    const trimmed = input.trim();
    if (!trimmed) {
      setValidationError('Please enter an arXiv ID or URL');
      return false;
    }
    // Check if it's a valid arXiv ID or URL
    if (ARXIV_ID_REGEX.test(trimmed) || ARXIV_URL_REGEX.test(trimmed)) {
      setValidationError(null);
      return true;
    }
    setValidationError('Invalid format. Use an arXiv ID (e.g., 1706.03762) or URL');
    return false;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (validateInput(query)) {
      onSubmit(query.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="paper-input-form">
      <div className="input-container">
        {/* Search icon */}
        <svg
          className="input-icon"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>

        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setValidationError(null);
          }}
          placeholder="Enter arXiv ID (e.g., 1706.03762) or paste URL..."
          className="paper-input"
          disabled={isLoading}
          autoFocus
        />

        <button
          type="submit"
          className="submit-button"
          disabled={isLoading || !query.trim()}
        >
          {isLoading ? (
            <span className="spinner" />
          ) : (
            'Explain'
          )}
        </button>
      </div>

      {/* Error messages */}
      {(validationError || error) && (
        <p className="error-message">{validationError || error}</p>
      )}

      {/* Example IDs */}
      <div className="examples">
        <span className="examples-label">Try:</span>
        {['1706.03762', '2301.07041', '1810.04805'].map((id) => (
          <button
            key={id}
            type="button"
            className="example-chip"
            onClick={() => {
              setQuery(id);
              setValidationError(null);
            }}
          >
            {id}
          </button>
        ))}
      </div>
    </form>
  );
}
