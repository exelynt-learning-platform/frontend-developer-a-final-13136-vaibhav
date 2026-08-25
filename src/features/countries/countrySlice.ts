import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { countryApi } from './countryApi';
import { getErrorMessage } from '../../services/httpClient';
import type { Country, RequestStatus } from '../../types';

interface CountryState {
  items: Country[];
  status: RequestStatus;
  error: string | null;
}

const initialState: CountryState = {
  items: [],
  status: 'idle',
  error: null,
};

export const fetchCountries = createAsyncThunk<Country[]>(
  'countries/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await countryApi.getAll();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const countrySlice = createSlice({
  name: 'countries',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCountries.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCountries.fulfilled, (state, action: PayloadAction<Country[]>) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchCountries.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) ?? 'Failed to load countries.';
      });
  },
});

export default countrySlice.reducer;
