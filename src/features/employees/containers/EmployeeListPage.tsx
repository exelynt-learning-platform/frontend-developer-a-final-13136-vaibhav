import { useEffect, useMemo, useState } from 'react';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { fetchCountries } from '../../countries/countrySlice';
import {
  clearMutationError,
  clearSearch,
  createEmployee,
  deleteEmployee,
  fetchEmployees,
  searchEmployeeById,
  updateEmployee,
} from '../employeeSlice';
import { EmployeeTable } from '../components/EmployeeTable';
import { EmployeeFormDialog } from '../components/EmployeeFormDialog';
import { SearchById } from '../components/SearchById';
import { LoadingState } from '../../../components/common/LoadingState';
import { ErrorState } from '../../../components/common/ErrorState';
import { EmptyState } from '../../../components/common/EmptyState';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import type { Employee, EmployeeFormValues, Country } from '../../../types';

/**
 * Smart (container) component: owns all business logic — dispatching thunks,
 * reading state from the store, and deciding what the dumb components below
 * should render. No presentational/markup-heavy JSX lives here beyond
 * simple layout composition.
 */
export function EmployeeListPage() {
  const dispatch = useAppDispatch();

  const {
    items,
    listStatus,
    listError,
    searchResult,
    searchStatus,
    searchError,
    lastSearchedId,
    mutationStatus,
    mutationError,
  } = useAppSelector((state) => state.employees);
  const { items: countries } = useAppSelector((state) => state.countries);

  const [dialogState, setDialogState] = useState<
    | { mode: 'create' }
    | { mode: 'edit'; employee: Employee }
    | null
  >(null);
  const [pendingDelete, setPendingDelete] = useState<Employee | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    dispatch(fetchEmployees());
    dispatch(fetchCountries());
  }, [dispatch]);

  const displayedEmployees = useMemo(() => {
    if (!isSearching) return items;
    return searchResult ? [searchResult] : [];
  }, [isSearching, items, searchResult]);

  const uniqueSortedCountries = useMemo(() => {
    const map = new Map<string, Country>();
    for (const c of countries) {
      if (c && c.country && !map.has(c.country)) {
        map.set(c.country, c);
      }
    }
    return Array.from(map.values()).sort((a, b) => a.country.localeCompare(b.country));
  }, [countries]);

  const handleSearch = (id: string) => {
    setIsSearching(true);
    dispatch(searchEmployeeById(id));
  };

  const handleClearSearch = () => {
    setIsSearching(false);
    dispatch(clearSearch());
  };

  const handleOpenCreate = () => setDialogState({ mode: 'create' });
  const handleOpenEdit = (employee: Employee) => setDialogState({ mode: 'edit', employee });
  const handleCloseDialog = () => {
    setDialogState(null);
    dispatch(clearMutationError());
  };

  const handleSubmitForm = async (values: EmployeeFormValues) => {
    if (dialogState?.mode === 'edit') {
      const result = await dispatch(
        updateEmployee({ id: dialogState.employee.id, payload: values }),
      );
      if (updateEmployee.fulfilled.match(result)) {
        setDialogState(null);
      }
    } else {
      const result = await dispatch(createEmployee(values));
      if (createEmployee.fulfilled.match(result)) {
        setDialogState(null);
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const result = await dispatch(deleteEmployee(pendingDelete.id));
    if (deleteEmployee.fulfilled.match(result)) {
      setPendingDelete(null);
    }
  };

  const renderContent = () => {
    if (isSearching) {
      if (searchStatus === 'loading') {
        return <LoadingState label="Searching…" />;
      }
      if (searchStatus === 'failed') {
        return (
          <EmptyState
            title={`No employee found for ID "${lastSearchedId}"`}
            description={searchError ?? 'Please check the ID and try again.'}
          />
        );
      }
      if (searchResult) {
        return (
          <EmployeeTable
            employees={displayedEmployees}
            onEdit={handleOpenEdit}
            onDelete={setPendingDelete}
          />
        );
      }
      return null;
    }

    if (listStatus === 'loading') {
      return <LoadingState label="Loading employees…" />;
    }
    if (listStatus === 'failed') {
      return (
        <ErrorState message={listError ?? 'Failed to load employees.'} onRetry={() => dispatch(fetchEmployees())} />
      );
    }
    if (listStatus === 'succeeded' && items.length === 0) {
      return (
        <EmptyState
          title="No employees yet"
          description="Get started by adding your first employee."
          action={
            <Button startIcon={<AddIcon />} onClick={handleOpenCreate} variant="contained" sx={{ mt: 1 }}>
              Add Employee
            </Button>
          }
        />
      );
    }
    return <EmployeeTable employees={displayedEmployees} onEdit={handleOpenEdit} onDelete={setPendingDelete} />;
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3} flexWrap="wrap" gap={2}>
        <Typography variant="h4">Employee Management</Typography>
        <Button startIcon={<AddIcon />} variant="contained" onClick={handleOpenCreate}>
          Add Employee
        </Button>
      </Stack>

      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <SearchById onSearch={handleSearch} onClear={handleClearSearch} disabled={searchStatus === 'loading'} />
      </Paper>

      {renderContent()}

      <EmployeeFormDialog
        open={dialogState !== null}
        mode={dialogState?.mode ?? 'create'}
        initialValues={dialogState?.mode === 'edit' ? toFormValues(dialogState.employee) : undefined}
        countries={uniqueSortedCountries}
        submitting={mutationStatus === 'loading'}
        submitError={mutationError}
        onSubmit={handleSubmitForm}
        onClose={handleCloseDialog}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete employee"
        message={
          pendingDelete
            ? `Are you sure you want to delete "${pendingDelete.name}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        loading={mutationStatus === 'loading'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </Box>
  );
}

function toFormValues(employee: Employee): EmployeeFormValues {
  return {
    name: employee.name,
    email: employee.email,
    mobile: employee.mobile,
    country: employee.country,
    state: employee.state,
    district: employee.district,
  };
}
