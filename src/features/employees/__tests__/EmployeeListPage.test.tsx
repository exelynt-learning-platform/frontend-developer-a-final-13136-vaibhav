import { describe, expect, it, vi, beforeEach } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test/test-utils';
import { EmployeeListPage } from '../containers/EmployeeListPage';
import { employeeApi } from '../employeeApi';
import { countryApi } from '../../countries/countryApi';
import type { Employee } from '../../../types';

vi.mock('../employeeApi');
vi.mock('../../countries/countryApi');

const employees: Employee[] = [
  {
    id: '1',
    name: 'Jane Doe',
    email: 'jane@example.com',
    mobile: '9876543210',
    country: 'India',
    state: 'Maharashtra',
    district: 'Pune',
  },
];

describe('EmployeeListPage (smart container integration)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(countryApi.getAll).mockResolvedValue([{ id: '1', country: 'India' }]);
  });

  it('shows a loading state, then renders the fetched employees', async () => {
    vi.mocked(employeeApi.getAll).mockResolvedValueOnce(employees);

    renderWithProviders(<EmployeeListPage />);

    expect(screen.getByText(/loading employees/i)).toBeInTheDocument();
    expect(await screen.findByText('Jane Doe')).toBeInTheDocument();
  });

  it('shows an empty state when there are no employees', async () => {
    vi.mocked(employeeApi.getAll).mockResolvedValueOnce([]);

    renderWithProviders(<EmployeeListPage />);

    expect(await screen.findByText('No employees yet')).toBeInTheDocument();
  });

  it('shows an error state with retry when the list fails to load', async () => {
    vi.mocked(employeeApi.getAll).mockRejectedValueOnce(new Error('Server error'));

    renderWithProviders(<EmployeeListPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Server error');
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('shows a clear "not found" message when searching for a missing ID', async () => {
    vi.mocked(employeeApi.getAll).mockResolvedValueOnce(employees);
    vi.mocked(employeeApi.getById).mockRejectedValueOnce(new Error('Request failed with status 404'));
    const user = userEvent.setup({ pointerEventsCheck: 0 });

    renderWithProviders(<EmployeeListPage />);
    await screen.findByText('Jane Doe');

    await user.type(screen.getByLabelText(/search employee by id/i), '999');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText(/no employee found for id "999"/i)).toBeInTheDocument();
  });

  it('opens a delete confirmation dialog and removes the employee on confirm', async () => {
    vi.mocked(employeeApi.getAll).mockResolvedValueOnce(employees);
    vi.mocked(employeeApi.remove).mockResolvedValueOnce('1');
    const user = userEvent.setup();

    renderWithProviders(<EmployeeListPage />);
    await screen.findByText('Jane Doe');

    await user.click(screen.getByLabelText('Delete Jane Doe'));

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/are you sure you want to delete "jane doe"/i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(employeeApi.remove).toHaveBeenCalledWith('1'));
    await waitFor(() => expect(screen.queryByText('Jane Doe')).not.toBeInTheDocument());
  });

  it('opens the add-employee dialog and creates a new employee', async () => {
    vi.mocked(employeeApi.getAll).mockResolvedValueOnce([]);
    const created: Employee = {
      id: '2',
      name: 'New Person',
      email: 'new@example.com',
      mobile: '9111111111',
      country: 'India',
      state: 'Maharashtra',
      district: 'Pune',
    };
    vi.mocked(employeeApi.create).mockResolvedValueOnce(created);
    const user = userEvent.setup();

    renderWithProviders(<EmployeeListPage />);
    await screen.findByText('No employees yet');

    await user.click(screen.getAllByRole('button', { name: /add employee/i })[0]);

    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Name'), 'New Person');
    await user.type(within(dialog).getByLabelText('Email'), 'new@example.com');
    await user.type(within(dialog).getByLabelText('Mobile'), '9111111111');
    await user.click(within(dialog).getByLabelText('Country'));
    await user.click(await screen.findByRole('option', { name: 'India' }));
    await user.type(within(dialog).getByLabelText('State'), 'Maharashtra');
    await user.type(within(dialog).getByLabelText('District'), 'Pune');
    await user.click(within(dialog).getByRole('button', { name: /add employee/i }));

    await waitFor(() => expect(employeeApi.create).toHaveBeenCalled());
    expect(await screen.findByText('New Person')).toBeInTheDocument();
  });
});
