import { describe, expect, it } from 'vitest';
import { emptyEmployeeForm, isFormValid, validateEmployeeForm } from '../validation';

describe('validateEmployeeForm', () => {
  const validValues = {
    name: 'Jane Doe',
    email: 'jane@example.com',
    mobile: '9876543210',
    country: 'India',
    state: 'Maharashtra',
    district: 'Pune',
  };

  it('returns no errors for fully valid input', () => {
    const errors = validateEmployeeForm(validValues);
    expect(errors).toEqual({});
    expect(isFormValid(errors)).toBe(true);
  });

  it('flags all required fields as missing on an empty form', () => {
    const errors = validateEmployeeForm(emptyEmployeeForm);
    expect(errors.name).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.mobile).toBeDefined();
    expect(errors.country).toBeDefined();
    expect(errors.state).toBeDefined();
    expect(errors.district).toBeDefined();
    expect(isFormValid(errors)).toBe(false);
  });

  it('rejects a name shorter than 2 characters', () => {
    const errors = validateEmployeeForm({ ...validValues, name: 'J' });
    expect(errors.name).toMatch(/between/i);
  });

  it('rejects a name longer than 60 characters', () => {
    const errors = validateEmployeeForm({ ...validValues, name: 'a'.repeat(61) });
    expect(errors.name).toMatch(/between/i);
  });

  it.each(['plainaddress', 'missing@domain', '@no-local.com', 'spaces in@email.com'])(
    'rejects invalid email "%s"',
    (email) => {
      const errors = validateEmployeeForm({ ...validValues, email });
      expect(errors.email).toBe('Enter a valid email address.');
    },
  );

  it('accepts a valid email', () => {
    const errors = validateEmployeeForm({ ...validValues, email: 'valid.user+tag@example.co.in' });
    expect(errors.email).toBeUndefined();
  });

  it.each(['123', 'abcdefghij', '12345678901234567'])(
    'rejects invalid mobile number "%s"',
    (mobile) => {
      const errors = validateEmployeeForm({ ...validValues, mobile });
      expect(errors.mobile).toBeDefined();
    },
  );

  it('accepts a valid mobile number', () => {
    const errors = validateEmployeeForm({ ...validValues, mobile: '9876543210' });
    expect(errors.mobile).toBeUndefined();
  });

  it('requires a country to be selected', () => {
    const errors = validateEmployeeForm({ ...validValues, country: '' });
    expect(errors.country).toBe('Country is required.');
  });

  it('trims whitespace before validating required fields', () => {
    const errors = validateEmployeeForm({ ...validValues, name: '   ' });
    expect(errors.name).toBe('Name is required.');
  });
});
