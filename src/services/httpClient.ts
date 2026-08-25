import axios from 'axios';

/**
 * Base URL for the mock API. Configurable via .env so the app can point at
 * the provided MockAPI project, a local json-server, or any REST-compatible
 * mock backend without touching code.
 *
 * See .env.example for details.
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ??
  'https://669b3f09276e45187d34eb4e.mockapi.io/api/v1';

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Normalizes any error thrown by axios (network error, timeout, non-2xx
 * response) into a single, user-friendly message so slices/components never
 * need to know about axios internals.
 */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      return (
        (error.response.data as { message?: string } | undefined)?.message ??
        `Request failed with status ${error.response.status}`
      );
    }
    if (error.request) {
      return 'Unable to reach the server. Please check your connection and try again.';
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Something went wrong. Please try again.';
}
