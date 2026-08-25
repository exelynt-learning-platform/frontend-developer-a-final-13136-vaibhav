import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material';
import { theme } from '../../../theme/theme';
import { LoadingState } from '../LoadingState';
import { ErrorState } from '../ErrorState';
import { EmptyState } from '../EmptyState';
import { ConfirmDialog } from '../ConfirmDialog';

function withTheme(ui: React.ReactElement) {
  return <ThemeProvider theme={theme}>{ui}</ThemeProvider>;
}

describe('LoadingState', () => {
  it('renders the provided label', () => {
    render(withTheme(<LoadingState label="Fetching employees…" />));
    expect(screen.getByText('Fetching employees…')).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});

describe('ErrorState', () => {
  it('renders the error message and calls onRetry when clicked', async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();
    render(withTheme(<ErrorState message="Failed to load" onRetry={onRetry} />));

    expect(screen.getByRole('alert')).toHaveTextContent('Failed to load');
    await user.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('does not render a retry button when onRetry is not provided', () => {
    render(withTheme(<ErrorState message="Failed to load" />));
    expect(screen.queryByRole('button', { name: /retry/i })).not.toBeInTheDocument();
  });
});

describe('EmptyState', () => {
  it('renders title and description', () => {
    render(withTheme(<EmptyState title="No employees yet" description="Add one to get started." />));
    expect(screen.getByText('No employees yet')).toBeInTheDocument();
    expect(screen.getByText('Add one to get started.')).toBeInTheDocument();
  });
});

describe('ConfirmDialog', () => {
  it('calls onConfirm and onCancel appropriately', async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const user = userEvent.setup();

    render(
      withTheme(
        <ConfirmDialog
          open
          title="Delete employee"
          message="Are you sure?"
          onConfirm={onConfirm}
          onCancel={onCancel}
        />,
      ),
    );

    expect(screen.getByText('Delete employee')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('does not render dialog content when closed', () => {
    render(
      withTheme(
        <ConfirmDialog open={false} title="Delete employee" message="Are you sure?" onConfirm={vi.fn()} onCancel={vi.fn()} />,
      ),
    );
    expect(screen.queryByText('Delete employee')).not.toBeInTheDocument();
  });
});
