import { describe, expect, it, vi, beforeEach } from 'vitest';
import { httpClient } from '../../../services/httpClient';
import { employeeApi } from '../employeeApi';
import type { Employee } from '../../../types';

vi.mock('../../../services/httpClient', async () => {
  const actual = await vi.importActual<typeof import('../../../services/httpClient')>(
    '../../../services/httpClient',
  );
  return {
    ...actual,
    httpClient: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
    },
  };
});

const mockEmployee: Employee = {
  id: '1',
  name: 'Jane Doe',
  email: 'jane@example.com',
  mobile: '9876543210',
  country: 'India',
  state: 'Maharashtra',
  district: 'Pune',
};

describe('employeeApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getAll fetches the employee list', async () => {
    vi.mocked(httpClient.get).mockResolvedValueOnce({ data: [mockEmployee] });

    const result = await employeeApi.getAll();

    expect(httpClient.get).toHaveBeenCalledWith('/employee');
    expect(result).toEqual([mockEmployee]);
  });

  it('getById fetches a single employee by id', async () => {
    vi.mocked(httpClient.get).mockResolvedValueOnce({ data: mockEmployee });

    const result = await employeeApi.getById('1');

    expect(httpClient.get).toHaveBeenCalledWith('/employee/1');
    expect(result).toEqual(mockEmployee);
  });

  it('create posts the payload and returns the created employee', async () => {
    const payload = {
      name: 'Jane Doe',
      email: 'jane@example.com',
      mobile: '9876543210',
      country: 'India',
      state: 'Maharashtra',
      district: 'Pune',
    };
    vi.mocked(httpClient.post).mockResolvedValueOnce({ data: mockEmployee });

    const result = await employeeApi.create(payload);

    expect(httpClient.post).toHaveBeenCalledWith('/employee', payload);
    expect(result).toEqual(mockEmployee);
  });

  it('update puts the payload to the correct id', async () => {
    const updated = { ...mockEmployee, name: 'Jane Updated' };
    vi.mocked(httpClient.put).mockResolvedValueOnce({ data: updated });

    const result = await employeeApi.update('1', updated);

    expect(httpClient.put).toHaveBeenCalledWith('/employee/1', updated);
    expect(result.name).toBe('Jane Updated');
  });

  it('remove deletes the employee and resolves with its id', async () => {
    vi.mocked(httpClient.delete).mockResolvedValueOnce({});

    const result = await employeeApi.remove('1');

    expect(httpClient.delete).toHaveBeenCalledWith('/employee/1');
    expect(result).toBe('1');
  });
});
