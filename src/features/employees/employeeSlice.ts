import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { employeeApi } from './employeeApi';
import { getErrorMessage } from '../../services/httpClient';
import type { Employee, EmployeeFormValues, RequestStatus } from '../../types';

interface EmployeeState {
  /** All employees loaded from the list endpoint. */
  items: Employee[];
  listStatus: RequestStatus;
  listError: string | null;

  /** Result of an ID lookup performed via the "search by ID" feature. */
  searchResult: Employee | null;
  searchStatus: RequestStatus;
  searchError: string | null;
  /** The id that was searched for; kept to render "not found" messaging. */
  lastSearchedId: string | null;

  /** Status for create/update/delete mutations (drives dialogs/spinners). */
  mutationStatus: RequestStatus;
  mutationError: string | null;
}

const initialState: EmployeeState = {
  items: [],
  listStatus: 'idle',
  listError: null,

  searchResult: null,
  searchStatus: 'idle',
  searchError: null,
  lastSearchedId: null,

  mutationStatus: 'idle',
  mutationError: null,
};

export const fetchEmployees = createAsyncThunk<Employee[]>(
  'employees/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await employeeApi.getAll();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const searchEmployeeById = createAsyncThunk<Employee, string>(
  'employees/searchById',
  async (id, { rejectWithValue }) => {
    try {
      return await employeeApi.getById(id);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const createEmployee = createAsyncThunk<Employee, EmployeeFormValues>(
  'employees/create',
  async (payload, { rejectWithValue }) => {
    try {
      return await employeeApi.create(payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const updateEmployee = createAsyncThunk<
  Employee,
  { id: string; payload: EmployeeFormValues }
>('employees/update', async ({ id, payload }, { rejectWithValue }) => {
  try {
    return await employeeApi.update(id, payload);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const deleteEmployee = createAsyncThunk<string, string>(
  'employees/delete',
  async (id, { rejectWithValue }) => {
    try {
      return await employeeApi.remove(id);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const employeeSlice = createSlice({
  name: 'employees',
  initialState,
  reducers: {
    clearSearch(state) {
      state.searchResult = null;
      state.searchStatus = 'idle';
      state.searchError = null;
      state.lastSearchedId = null;
    },
    clearMutationError(state) {
      state.mutationError = null;
      state.mutationStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      // fetch all
      .addCase(fetchEmployees.pending, (state) => {
        state.listStatus = 'loading';
        state.listError = null;
      })
      .addCase(fetchEmployees.fulfilled, (state, action: PayloadAction<Employee[]>) => {
        state.listStatus = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.listStatus = 'failed';
        state.listError = (action.payload as string) ?? 'Failed to load employees.';
      })

      // search by id
      .addCase(searchEmployeeById.pending, (state, action) => {
        state.searchStatus = 'loading';
        state.searchError = null;
        state.searchResult = null;
        state.lastSearchedId = action.meta.arg;
      })
      .addCase(searchEmployeeById.fulfilled, (state, action: PayloadAction<Employee>) => {
        state.searchStatus = 'succeeded';
        state.searchResult = action.payload;
      })
      .addCase(searchEmployeeById.rejected, (state, action) => {
        state.searchStatus = 'failed';
        state.searchResult = null;
        state.searchError = (action.payload as string) ?? 'Employee not found.';
      })

      // create
      .addCase(createEmployee.pending, (state) => {
        state.mutationStatus = 'loading';
        state.mutationError = null;
      })
      .addCase(createEmployee.fulfilled, (state, action: PayloadAction<Employee>) => {
        state.mutationStatus = 'succeeded';
        state.items.unshift(action.payload);
      })
      .addCase(createEmployee.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.mutationError = (action.payload as string) ?? 'Failed to create employee.';
      })

      // update
      .addCase(updateEmployee.pending, (state) => {
        state.mutationStatus = 'loading';
        state.mutationError = null;
      })
      .addCase(updateEmployee.fulfilled, (state, action: PayloadAction<Employee>) => {
        state.mutationStatus = 'succeeded';
        const index = state.items.findIndex((emp) => emp.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.searchResult?.id === action.payload.id) {
          state.searchResult = action.payload;
        }
      })
      .addCase(updateEmployee.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.mutationError = (action.payload as string) ?? 'Failed to update employee.';
      })

      // delete
      .addCase(deleteEmployee.pending, (state) => {
        state.mutationStatus = 'loading';
        state.mutationError = null;
      })
      .addCase(deleteEmployee.fulfilled, (state, action: PayloadAction<string>) => {
        state.mutationStatus = 'succeeded';
        state.items = state.items.filter((emp) => emp.id !== action.payload);
        if (state.searchResult?.id === action.payload) {
          state.searchResult = null;
        }
      })
      .addCase(deleteEmployee.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.mutationError = (action.payload as string) ?? 'Failed to delete employee.';
      });
  },
});

export const { clearSearch, clearMutationError } = employeeSlice.actions;
export default employeeSlice.reducer;
