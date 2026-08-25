/**
 * Shared domain types used across the application.
 */

export interface Country {
  id: string;
  country: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  mobile: string;
  country: string;
  state: string;
  district: string;
  createdAt?: string;
}

/** Shape of the form used to create/edit an employee (id is added on submit). */
export interface EmployeeFormValues {
  name: string;
  email: string;
  mobile: string;
  country: string;
  state: string;
  district: string;
}

export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';
