import type { PropsWithChildren, ReactElement } from 'react';
import { render } from '@testing-library/react';
import type { RenderOptions } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { ThemeProvider } from '@mui/material';
import employeeReducer from '../features/employees/employeeSlice';
import countryReducer from '../features/countries/countrySlice';
import { theme } from '../theme/theme';
import type { RootState } from '../app/store';

/**
 * Builds a fresh Redux store for a single test, optionally pre-seeded with
 * partial state. Using a real store (instead of a mocked one) exercises the
 * actual reducers/thunks, giving higher-fidelity coverage of state changes.
 */
export function createTestStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: {
      employees: employeeReducer,
      countries: countryReducer,
    },
    preloadedState: preloadedState as RootState | undefined,
  });
}

interface WrapperOptions extends Omit<RenderOptions, 'wrapper'> {
  preloadedState?: Partial<RootState>;
  store?: ReturnType<typeof createTestStore>;
}

export function renderWithProviders(
  ui: ReactElement,
  { preloadedState, store = createTestStore(preloadedState), ...renderOptions }: WrapperOptions = {},
) {
  function Wrapper({ children }: PropsWithChildren) {
    return (
      <Provider store={store}>
        <ThemeProvider theme={theme}>{children}</ThemeProvider>
      </Provider>
    );
  }

  return { store, ...render(ui, { wrapper: Wrapper, ...renderOptions }) };
}

export * from '@testing-library/react';
