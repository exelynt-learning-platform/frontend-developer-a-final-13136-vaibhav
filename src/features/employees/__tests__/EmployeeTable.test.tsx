import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test/test-utils';
import { EmployeeTable } from '../components/EmployeeTable';
import type { Employee } from '../../../types';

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
  {
    id: '2',
    name: 'John Smith',
    email: 'john@example.com',
    mobile: '9998887776',
    country: 'United States',
    state: 'California',
    district: 'LA',
  },
];

describe('EmployeeTable', () => {
  it('renders a row per employee with Name, Email, Mobile and Country', () => {
    renderWithProviders(<EmployeeTable employees={employees} onEdit={vi.fn()} onDelete={vi.fn()} />);

    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
    expect(screen.getByText('9876543210')).toBeInTheDocument();
    expect(screen.getByText('India')).toBeInTheDocument();
    expect(screen.getByText('John Smith')).toBeInTheDocument();
  });

  it('invokes onEdit with the correct employee', async () => {
    const onEdit = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<EmployeeTable employees={employees} onEdit={onEdit} onDelete={vi.fn()} />);

    await user.click(screen.getByLabelText('Edit Jane Doe'));

    expect(onEdit).toHaveBeenCalledWith(employees[0]);
  });

  it('invokes onDelete with the correct employee', async () => {
    const onDelete = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<EmployeeTable employees={employees} onEdit={vi.fn()} onDelete={onDelete} />);

    await user.click(screen.getByLabelText('Delete John Smith'));

    expect(onDelete).toHaveBeenCalledWith(employees[1]);
  });

  it('renders an empty table body when given no employees', () => {
    renderWithProviders(<EmployeeTable employees={[]} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.queryByRole('row', { name: /jane doe/i })).not.toBeInTheDocument();
  });
});
