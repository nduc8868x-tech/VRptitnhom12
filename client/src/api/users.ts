import { apiClient } from './client';
import type { Address, ApiResponse } from '../types';

export async function getMyAddresses(): Promise<Address[]> {
  const { data } = await apiClient.get<ApiResponse<Address[]>>('/users/me/addresses');
  return data.data;
}

export async function createAddress(input: Omit<Address, 'id' | 'userId' | 'createdAt'>): Promise<Address> {
  const { data } = await apiClient.post<ApiResponse<Address>>('/users/me/addresses', input);
  return data.data;
}

export async function setDefaultAddress(id: string): Promise<void> {
  await apiClient.put(`/users/me/addresses/${id}/default`);
}

export async function deleteAddress(id: string): Promise<void> {
  await apiClient.delete(`/users/me/addresses/${id}`);
}
