import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test/test-utils';
import { EmployeeForm } from '../components/EmployeeForm';
import type { Country } from '../../../types';

const countries: Country[] = [
  { id: '1', country: 'India' },
  { id: '2', country: 'United States' },
];

describe('EmployeeForm', () => {
  it('shows validation errors and blocks submit when required fields are empty', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();

    renderWithProviders(
      <EmployeeForm countries={countries} onSubmit={onSubmit} onCancel={vi.fn()} />,
    );

    await user.click(screen.getByRole('button', { name: /save/i }));

    expect(await screen.findByText('Name is required.')).toBeInTheDocument();
    expect(screen.getByText('Email is required.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows an error for an invalid email format', async () => {
    const user = userEvent.setup();
    renderWithProviders(<EmployeeForm countries={countries} onSubmit={vi.fn()} onCancel={vi.fn()} />);

    const emailField = screen.getByLabelText('Email');
    await user.type(emailField, 'not-an-email');
    await user.tab();

    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument();
  });

  it('submits sanitized values when the form is valid', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();

    renderWithProviders(<EmployeeForm countries={countries} onSubmit={onSubmit} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText('Name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Email'), 'jane@example.com');
    await user.type(screen.getByLabelText('Mobile'), '9876543210');
    await user.click(screen.getByLabelText('Country'));
    await user.click(await screen.findByRole('option', { name: 'India' }));
    await user.type(screen.getByLabelText('State'), 'Maharashtra');
    await user.type(screen.getByLabelText('District'), 'Pune');

    await user.click(screen.getByRole('button', { name: /save/i }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        name: 'Jane Doe',
        email: 'jane@example.com',
        mobile: '9876543210',
        country: 'India',
        state: 'Maharashtra',
        district: 'Pune',
      }),
    );
  });

  it('pre-populates fields from initialValues when editing', () => {
    renderWithProviders(
      <EmployeeForm
        countries={countries}
        initialValues={{
          name: 'John Smith',
          email: 'john@example.com',
          mobile: '9998887776',
          country: 'United States',
          state: 'California',
          district: 'LA',
        }}
        submitLabel="Save Changes"
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByLabelText('Name')).toHaveValue('John Smith');
    expect(screen.getByLabelText('Email')).toHaveValue('john@example.com');
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeInTheDocument();
  });

  it('calls onCancel when the cancel button is clicked', async () => {
    const onCancel = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<EmployeeForm countries={countries} onSubmit={vi.fn()} onCancel={onCancel} />);

    await user.click(screen.getByRole('button', { name: /cancel/i }));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
