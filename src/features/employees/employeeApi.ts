import { httpClient } from '../../services/httpClient';
import type { Employee, EmployeeFormValues } from '../../types';

/**
 * Thin, pure wrapper around the REST endpoints for employees.
 * Kept free of Redux so it can be unit-tested (and mocked) in isolation.
 */
export const employeeApi = {
  getAll: async (): Promise<Employee[]> => {
    const { data } = await httpClient.get<Employee[]>('/employee');
    return data;
  },

  getById: async (id: string): Promise<Employee> => {
    const { data } = await httpClient.get<Employee>(`/employee/${id}`);
    return data;
  },

  create: async (payload: EmployeeFormValues): Promise<Employee> => {
    const { data } = await httpClient.post<Employee>('/employee', payload);
    return data;
  },

  update: async (id: string, payload: EmployeeFormValues): Promise<Employee> => {
    const { data } = await httpClient.put<Employee>(`/employee/${id}`, payload);
    return data;
  },

  remove: async (id: string): Promise<string> => {
    await httpClient.delete(`/employee/${id}`);
    return id;
  },
};
