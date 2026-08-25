# Employee Management Application

A responsive Employee Management web app built with **React + TypeScript**, following a **Smart / Dumb (container / presentational)** component architecture, **Redux Toolkit** for state management, and **Material UI (MUI)** for the UI layer.

It lets you view, search (by ID), add, edit, and delete employees, with proper loading, error, empty, and validation states.

---

## Tech Stack

| Concern              | Choice                                   |
|-----------------------|-------------------------------------------|
| Framework             | React 19 + TypeScript, bundled with Vite  |
| State management      | Redux Toolkit (`createSlice`, `createAsyncThunk`) |
| UI library             | Material UI (MUI) v6                     |
| HTTP client            | Axios                                    |
| Testing                 | Vitest + React Testing Library + `@testing-library/user-event` |

---

## Project Structure

```
src/
  app/                        # Redux store + typed hooks
    store.ts
    hooks.ts
  components/common/          # Reusable, presentational-only UI (dumb) components
    LoadingState.tsx
    ErrorState.tsx
    EmptyState.tsx
    ConfirmDialog.tsx
  features/
    employees/
      employeeApi.ts          # REST calls for /employee (pure, framework-agnostic)
      employeeSlice.ts        # Redux slice: state + async thunks (create/read/update/delete)
      validation.ts           # Pure form-validation logic (unit-testable in isolation)
      components/             # Dumb components (props in, callbacks out)
        EmployeeForm.tsx
        EmployeeFormDialog.tsx
        EmployeeTable.tsx
        SearchById.tsx
      containers/
        EmployeeListPage.tsx  # Smart component: wires Redux state/actions to the UI
      __tests__/
    countries/
      countryApi.ts
      countrySlice.ts
      __tests__/
  services/
    httpClient.ts             # Shared Axios instance + error normalization
  theme/
    theme.ts                  # Central MUI theme
  types/
    index.ts                  # Shared TypeScript types
  test/
    setup.ts                  # Vitest + jest-dom setup
    test-utils.tsx            # renderWithProviders helper (Redux + MUI theme wrapper)
```

**Why this structure?**
- **Smart vs Dumb**: `EmployeeListPage` (smart) is the only place that talks to Redux. Everything under `components/` (both common and feature-level) is purely presentational — it receives data and callbacks via props and has no knowledge of Redux or HTTP.
- **Feature-based folders**: employees and countries are self-contained feature slices (API + state + UI + tests), so related code stays together.
- **Pure logic extracted**: validation and API calls are plain functions with no React/Redux dependency, so they're trivial to unit test in isolation from the UI.

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### 1. Install dependencies
```bash
npm install
```

### 2. Configure the API (optional)
The app defaults to the provided MockAPI project. To point it elsewhere, copy `.env.example` to `.env` and edit the URL:
```bash
cp .env.example .env
```
```
VITE_API_BASE_URL=https://669b3f09276e45187d34eb4e.mockapi.io/api/v1
```

### 3. Run the app in development mode
```bash
npm run dev
```
Open the URL Vite prints (typically `http://localhost:5173`).

### 4. Run unit tests
```bash
npm test              # run once
npm run test:watch    # watch mode
npm run test:coverage # with coverage report
```

### 5. Build for production
```bash
npm run build
npm run preview   # serve the production build locally
```

---

## API Details

The app is configured to use the provided MockAPI project by default:

| Purpose            | Method | Endpoint                |
|---------------------|--------|---------------------------|
| List countries       | GET    | `/country`                |
| List employees        | GET    | `/employee`                |
| Get employee by ID     | GET    | `/employee/:id`             |
| Create employee        | POST   | `/employee`                |
| Update employee         | PUT    | `/employee/:id`             |
| Delete employee          | DELETE | `/employee/:id`             |

All calls go through `src/services/httpClient.ts` (a shared Axios instance), and errors are normalized into user-friendly messages via `getErrorMessage()`.

---

## Features Implemented

- **Employee list** with Name, Email, Mobile, Country columns.
- **Search by ID** with a clear "No employee found" message when the ID doesn't exist.
- **Add / Edit / Delete** employees, with the UI and Redux state updated immediately after each operation.
- **Delete confirmation dialog** before any delete is executed.
- **Pre-populated edit form** using the selected employee's existing data.
- **Employee form** with Name, Email, Mobile, Country (dropdown, sourced from the countries API), State, and District.
- **Validation**: required fields, email format, mobile format/length, and name/state/district length limits, with inline field-level error messages.
- **Loading, error, and empty states** for both the employee list and the search-by-id flow, including a "Retry" action on failed loads.

---

## Assumptions

1. **State & District** are plain free-text fields. The brief listed them as required form fields but no API was provided for states/districts (only for countries), so they are validated (required, max length) as simple text input rather than a cascading dropdown.
2. **Country** is a single-select dropdown populated from `GET /country`, storing the country's `name` on the employee record (matching the shape returned by the employee list, which contains a plain `country` string rather than a country ID).
3. **Mobile number** validation accepts 7–15 digits (no spaces/symbols) to reasonably cover different countries' phone number lengths, since no specific format was specified for this mock API's data.
4. Deleting or updating an employee that no longer exists on the mock server (e.g., because MockAPI's data resets periodically) will surface as an inline error via the "Retry"/form-error states rather than crashing the app.

---

## Testing Approach

Unit tests are colocated with the code they test, under `__tests__/` folders, and cover:
- **Validation logic** — every required-field, format, and length rule (`validation.test.ts`).
- **API/service layer** — each `employeeApi` method with axios mocked (`employeeApi.test.ts`).
- **Redux state management** — every thunk's pending/fulfilled/rejected transitions, using a real store with the API layer mocked (`employeeSlice.test.ts`, `countrySlice.test.ts`).
- **Presentational components** — `EmployeeForm` (validation + submit + pre-population), `EmployeeTable` (rendering + edit/delete callbacks), and shared components (`LoadingState`, `ErrorState`, `EmptyState`, `ConfirmDialog`).
- **Smart container integration** — `EmployeeListPage.test.tsx` mounts the real container with a real Redux store and mocked API layer, covering the loading → success/empty/error states, search-by-id not-found messaging, delete confirmation flow, and the add-employee flow end-to-end.

---

## Git Workflow Used

Commits are organized by logical unit of work (project scaffold → services/API layer → Redux state → shared UI → feature components → smart container → tests → docs) rather than one large commit, so the history documents how the app was built.
