import type { EmployeeFormValues } from '../../types';

export type EmployeeFormErrors = Partial<Record<keyof EmployeeFormValues, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[0-9]{7,15}$/;

const LIMITS = {
  name: { min: 2, max: 60 },
  mobile: { min: 7, max: 15 },
  state: { max: 60 },
  district: { max: 60 },
};

/**
 * Pure validation function for the employee form. Kept free of React so it
 * can be unit tested directly and reused by both the create and edit flows.
 */
export function validateEmployeeForm(values: EmployeeFormValues): EmployeeFormErrors {
  const errors: EmployeeFormErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = 'Name is required.';
  } else if (name.length < LIMITS.name.min || name.length > LIMITS.name.max) {
    errors.name = `Name must be between ${LIMITS.name.min} and ${LIMITS.name.max} characters.`;
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  const mobile = values.mobile.trim();
  if (!mobile) {
    errors.mobile = 'Mobile number is required.';
  } else if (!MOBILE_REGEX.test(mobile)) {
    errors.mobile = 'Enter a valid mobile number (7-15 digits, no spaces).';
  }

  if (!values.country.trim()) {
    errors.country = 'Country is required.';
  }

  const state = values.state.trim();
  if (!state) {
    errors.state = 'State is required.';
  } else if (state.length > LIMITS.state.max) {
    errors.state = `State must be at most ${LIMITS.state.max} characters.`;
  }

  const district = values.district.trim();
  if (!district) {
    errors.district = 'District is required.';
  } else if (district.length > LIMITS.district.max) {
    errors.district = `District must be at most ${LIMITS.district.max} characters.`;
  }

  return errors;
}

export function isFormValid(errors: EmployeeFormErrors): boolean {
  return Object.keys(errors).length === 0;
}

export const emptyEmployeeForm: EmployeeFormValues = {
  name: '',
  email: '',
  mobile: '',
  country: '',
  state: '',
  district: '',
};
