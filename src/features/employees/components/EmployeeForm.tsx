import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import type { Country, EmployeeFormValues } from '../../../types';
import { emptyEmployeeForm, isFormValid, validateEmployeeForm } from '../validation';
import type { EmployeeFormErrors } from '../validation';

interface EmployeeFormProps {
  /** When provided, the form is pre-populated for editing. */
  initialValues?: EmployeeFormValues;
  countries: Country[];
  submitLabel?: string;
  submitting?: boolean;
  submitError?: string | null;
  onSubmit: (values: EmployeeFormValues) => void;
  onCancel: () => void;
}

/**
 * Purely presentational (dumb) form component: it owns only local UI state
 * (field values + validation errors) and delegates all business logic
 * (API calls, state updates) to its parent via props.
 */
export function EmployeeForm({
  initialValues,
  countries,
  submitLabel = 'Save',
  submitting = false,
  submitError,
  onSubmit,
  onCancel,
}: EmployeeFormProps) {
  const [values, setValues] = useState<EmployeeFormValues>(initialValues ?? emptyEmployeeForm);
  const [errors, setErrors] = useState<EmployeeFormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof EmployeeFormValues, boolean>>>({});

  useEffect(() => {
    setValues(initialValues ?? emptyEmployeeForm);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  const handleChange =
    (field: keyof EmployeeFormValues) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const next = { ...values, [field]: event.target.value };
      setValues(next);
      if (touched[field]) {
        setErrors(validateEmployeeForm(next));
      }
    };

  const handleBlur = (field: keyof EmployeeFormValues) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validateEmployeeForm(values));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validationErrors = validateEmployeeForm(values);
    setErrors(validationErrors);
    setTouched({
      name: true,
      email: true,
      mobile: true,
      country: true,
      state: true,
      district: true,
    });
    if (isFormValid(validationErrors)) {
      onSubmit(values);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate data-testid="employee-form">
      <Stack spacing={2}>
        {submitError && <Alert severity="error">{submitError}</Alert>}

        <Box
          display="grid"
          gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }}
          gap={2}
        >
          <TextField
            label="Name"
            fullWidth
            required
            value={values.name}
            onChange={handleChange('name')}
            onBlur={handleBlur('name')}
            error={Boolean(touched.name && errors.name)}
            helperText={touched.name && errors.name}
            slotProps={{ htmlInput: { 'aria-label': 'Name' } }}
          />
          <TextField
            label="Email"
            type="email"
            fullWidth
            required
            value={values.email}
            onChange={handleChange('email')}
            onBlur={handleBlur('email')}
            error={Boolean(touched.email && errors.email)}
            helperText={touched.email && errors.email}
            slotProps={{ htmlInput: { 'aria-label': 'Email' } }}
          />
          <TextField
            label="Mobile"
            fullWidth
            required
            value={values.mobile}
            onChange={handleChange('mobile')}
            onBlur={handleBlur('mobile')}
            error={Boolean(touched.mobile && errors.mobile)}
            helperText={touched.mobile && errors.mobile}
            slotProps={{ htmlInput: { 'aria-label': 'Mobile' } }}
          />
          <TextField
            select
            label="Country"
            fullWidth
            required
            value={values.country}
            onChange={handleChange('country')}
            onBlur={handleBlur('country')}
            error={Boolean(touched.country && errors.country)}
            helperText={touched.country && errors.country}
            slotProps={{ htmlInput: { 'aria-label': 'Country' } }}
          >
            {countries.length === 0 && <MenuItem value="">No countries available</MenuItem>}
            {countries.map((country) => (
              <MenuItem key={country.id} value={country.country}>
                {country.country}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="State"
            fullWidth
            required
            value={values.state}
            onChange={handleChange('state')}
            onBlur={handleBlur('state')}
            error={Boolean(touched.state && errors.state)}
            helperText={touched.state && errors.state}
            slotProps={{ htmlInput: { 'aria-label': 'State' } }}
          />
          <TextField
            label="District"
            fullWidth
            required
            value={values.district}
            onChange={handleChange('district')}
            onBlur={handleBlur('district')}
            error={Boolean(touched.district && errors.district)}
            helperText={touched.district && errors.district}
            slotProps={{ htmlInput: { 'aria-label': 'District' } }}
          />
        </Box>

        <Stack direction="row" spacing={1.5} justifyContent="flex-end">
          <Button onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Saving…' : submitLabel}
          </Button>
        </Stack>
      </Stack>
    </form>
  );
}
