import { httpClient } from '../../services/httpClient';
import type { Country } from '../../types';

export const countryApi = {
  getAll: async (): Promise<Country[]> => {
    const { data } = await httpClient.get<Country[]>('/country');
    return data;
  },
};
