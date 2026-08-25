import { Dialog, DialogContent, DialogTitle } from '@mui/material';
import type { Country, EmployeeFormValues } from '../../../types';
import { EmployeeForm } from './EmployeeForm';

interface EmployeeFormDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialValues?: EmployeeFormValues;
  countries: Country[];
  submitting?: boolean;
  submitError?: string | null;
  onSubmit: (values: EmployeeFormValues) => void;
  onClose: () => void;
}

/** Presentational dialog shell that hosts the EmployeeForm for both add & edit flows. */
export function EmployeeFormDialog({
  open,
  mode,
  initialValues,
  countries,
  submitting,
  submitError,
  onSubmit,
  onClose,
}: EmployeeFormDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{mode === 'create' ? 'Add Employee' : 'Edit Employee'}</DialogTitle>
      <DialogContent>
        <EmployeeForm
          initialValues={initialValues}
          countries={countries}
          submitLabel={mode === 'create' ? 'Add Employee' : 'Save Changes'}
          submitting={submitting}
          submitError={submitError}
          onSubmit={onSubmit}
          onCancel={onClose}
        />
      </DialogContent>
    </Dialog>
  );
}
