import { describe, expect, it, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { countryApi } from '../countryApi';
import countryReducer, { fetchCountries } from '../countrySlice';

vi.mock('../countryApi');

describe('countrySlice', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('starts in idle state', () => {
    const state = countryReducer(undefined, { type: '@@INIT' });
    expect(state.status).toBe('idle');
    expect(state.items).toEqual([]);
  });

  it('stores countries on successful fetch', async () => {
    vi.mocked(countryApi.getAll).mockResolvedValueOnce([
      { id: '1', country: 'India' },
      { id: '2', country: 'United States' },
    ]);
    const store = configureStore({ reducer: { countries: countryReducer } });

    await store.dispatch(fetchCountries());

    const state = store.getState().countries;
    expect(state.status).toBe('succeeded');
    expect(state.items).toHaveLength(2);
  });

  it('records an error message when the fetch fails', async () => {
    vi.mocked(countryApi.getAll).mockRejectedValueOnce(new Error('Server unavailable'));
    const store = configureStore({ reducer: { countries: countryReducer } });

    await store.dispatch(fetchCountries());

    const state = store.getState().countries;
    expect(state.status).toBe('failed');
    expect(state.error).toBe('Server unavailable');
  });
});
