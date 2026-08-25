import { describe, expect, it, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { employeeApi } from '../employeeApi';
import employeeReducer, {
  clearSearch,
  createEmployee,
  deleteEmployee,
  fetchEmployees,
  searchEmployeeById,
  updateEmployee,
} from '../employeeSlice';
import type { Employee } from '../../../types';

vi.mock('../employeeApi');

function buildStore() {
  return configureStore({ reducer: { employees: employeeReducer } });
}

const employee: Employee = {
  id: '1',
  name: 'Jane Doe',
  email: 'jane@example.com',
  mobile: '9876543210',
  country: 'India',
  state: 'Maharashtra',
  district: 'Pune',
};

describe('employeeSlice', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('has the expected initial state', () => {
    const state = employeeReducer(undefined, { type: '@@INIT' });
    expect(state.items).toEqual([]);
    expect(state.listStatus).toBe('idle');
  });

  describe('fetchEmployees', () => {
    it('sets listStatus to loading then succeeded, storing the results', async () => {
      vi.mocked(employeeApi.getAll).mockResolvedValueOnce([employee]);
      const store = buildStore();

      const promise = store.dispatch(fetchEmployees());
      expect(store.getState().employees.listStatus).toBe('loading');

      await promise;

      const state = store.getState().employees;
      expect(state.listStatus).toBe('succeeded');
      expect(state.items).toEqual([employee]);
    });

    it('sets listStatus to failed with an error message on failure', async () => {
      vi.mocked(employeeApi.getAll).mockRejectedValueOnce(new Error('Network down'));
      const store = buildStore();

      await store.dispatch(fetchEmployees());

      const state = store.getState().employees;
      expect(state.listStatus).toBe('failed');
      expect(state.listError).toBe('Network down');
    });
  });

  describe('searchEmployeeById', () => {
    it('stores the found employee on success', async () => {
      vi.mocked(employeeApi.getById).mockResolvedValueOnce(employee);
      const store = buildStore();

      await store.dispatch(searchEmployeeById('1'));

      const state = store.getState().employees;
      expect(state.searchStatus).toBe('succeeded');
      expect(state.searchResult).toEqual(employee);
    });

    it('records a failure and clears the result when the employee is not found', async () => {
      vi.mocked(employeeApi.getById).mockRejectedValueOnce(new Error('Request failed with status 404'));
      const store = buildStore();

      await store.dispatch(searchEmployeeById('does-not-exist'));

      const state = store.getState().employees;
      expect(state.searchStatus).toBe('failed');
      expect(state.searchResult).toBeNull();
      expect(state.lastSearchedId).toBe('does-not-exist');
    });

    it('clearSearch resets the search slice back to idle', () => {
      const store = buildStore();
      store.dispatch(clearSearch());
      const state = store.getState().employees;
      expect(state.searchStatus).toBe('idle');
      expect(state.searchResult).toBeNull();
    });
  });

  describe('createEmployee', () => {
    it('prepends the newly created employee to items', async () => {
      vi.mocked(employeeApi.create).mockResolvedValueOnce(employee);
      const store = buildStore();

      await store.dispatch(
        createEmployee({
          name: employee.name,
          email: employee.email,
          mobile: employee.mobile,
          country: employee.country,
          state: employee.state,
          district: employee.district,
        }),
      );

      const state = store.getState().employees;
      expect(state.mutationStatus).toBe('succeeded');
      expect(state.items[0]).toEqual(employee);
    });
  });

  describe('updateEmployee', () => {
    it('replaces the matching employee in items', async () => {
      const updated = { ...employee, name: 'Jane Updated' };
      vi.mocked(employeeApi.update).mockResolvedValueOnce(updated);

      const store = configureStore({
        reducer: { employees: employeeReducer },
        preloadedState: {
          employees: {
            items: [employee],
            listStatus: 'succeeded' as const,
            listError: null,
            searchResult: null,
            searchStatus: 'idle' as const,
            searchError: null,
            lastSearchedId: null,
            mutationStatus: 'idle' as const,
            mutationError: null,
          },
        },
      });

      await store.dispatch(updateEmployee({ id: '1', payload: updated }));

      const state = store.getState().employees;
      expect(state.items[0].name).toBe('Jane Updated');
    });
  });

  describe('deleteEmployee', () => {
    it('removes the deleted employee from items', async () => {
      vi.mocked(employeeApi.remove).mockResolvedValueOnce('1');

      const store = configureStore({
        reducer: { employees: employeeReducer },
        preloadedState: {
          employees: {
            items: [employee],
            listStatus: 'succeeded' as const,
            listError: null,
            searchResult: null,
            searchStatus: 'idle' as const,
            searchError: null,
            lastSearchedId: null,
            mutationStatus: 'idle' as const,
            mutationError: null,
          },
        },
      });

      await store.dispatch(deleteEmployee('1'));

      const state = store.getState().employees;
      expect(state.items).toEqual([]);
    });
  });
});
