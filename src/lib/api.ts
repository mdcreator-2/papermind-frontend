/**
 * PaperMind API Client
 *
 * Handles all communication with the FastAPI backend.
 * Base URL defaults to http://localhost:8000 for development.
 */
import type {
  PaperFetchRequest,
  PaperFetchResponse,
  ExplainRequest,
  ExplainResponse,
} from '@/types/paper';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

/**
 * Custom error class for API errors with status codes.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public detail?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Generic fetch wrapper with error handling.
 */
async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        errorData.detail || `API error: ${response.status}`,
        response.status,
        errorData.detail,
      );
    }

    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      'Failed to connect to PaperMind API. Is the backend running?',
      0,
      'Network error',
    );
  }
}

/**
 * Fetch a paper from arXiv by ID or URL.
 * Calls: POST /api/papers/fetch
 */
export async function fetchPaper(query: string): Promise<PaperFetchResponse> {
  return apiFetch<PaperFetchResponse>('/api/papers/fetch', {
    method: 'POST',
    body: JSON.stringify({ query } satisfies PaperFetchRequest),
  });
}

/**
 * Generate an AI explanation of a paper.
 * Calls: POST /api/papers/explain
 */
export async function explainPaper(
  paperText: string,
  title: string,
  abstract: string,
  level: 'eli5' | 'undergraduate' | 'graduate' = 'undergraduate',
): Promise<ExplainResponse> {
  return apiFetch<ExplainResponse>('/api/papers/explain', {
    method: 'POST',
    body: JSON.stringify({
      paper_text: paperText,
      title,
      abstract,
      level,
    } satisfies ExplainRequest),
  });
}

/**
 * Health check — verify backend is running.
 * Calls: GET /api/health
 */
export async function healthCheck(): Promise<{ status: string; version: string }> {
  return apiFetch('/api/health');
}
