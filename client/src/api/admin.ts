import { apiClient } from './client';
import type { ApiResponse } from '../types';

export interface AdminSeller {
  id: string;
  shopName: string;
  slug: string;
  status: 'pending' | 'active' | 'suspended';
  rating: number;
  productCount: number;
  ownerEmail: string;
  ownerName: string;
  createdAt: string;
}

export interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  status: string;
  stock: number;
  sellerName: string;
  sellerSlug: string;
  categoryName: string;
  primaryImage?: string;
  soldCount: number;
  createdAt: string;
}

export interface AdminStats {
  totalUsers: number;
  totalSellers: number;
  pendingSellers: number;
  activeSellers: number;
  totalProducts: number;
  activeProducts: number;
  totalOrders: number;
  totalRevenue: number;
}

export interface AdminCoupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderAmount?: number;
  maxUses?: number;
  usedCount: number;
  expiresAt?: string;
  isActive: boolean;
}

export interface CouponInput {
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderAmount?: number;
  maxUses?: number;
  expiresAt?: string;
}

export async function getAdminStats(): Promise<AdminStats> {
  const { data } = await apiClient.get<ApiResponse<AdminStats>>('/admin/stats');
  return data.data;
}

export async function getAdminSellers(status?: string): Promise<AdminSeller[]> {
  const q = status ? `?status=${status}` : '';
  const { data } = await apiClient.get<ApiResponse<AdminSeller[]>>(`/admin/sellers${q}`);
  return data.data;
}

export async function updateSellerStatus(id: string, status: 'active' | 'suspended' | 'pending'): Promise<void> {
  await apiClient.put(`/admin/sellers/${id}/status`, { status });
}

export async function getAdminProducts(page = 1, status?: string): Promise<{ products: AdminProduct[]; total: number }> {
  const q = new URLSearchParams({ page: String(page) });
  if (status) q.set('status', status);
  const { data } = await apiClient.get<ApiResponse<AdminProduct[]>>(`/admin/products?${q}`);
  return { products: data.data, total: data.meta?.total ?? 0 };
}

export async function updateProductStatus(id: string, status: 'active' | 'inactive' | 'draft'): Promise<void> {
  await apiClient.put(`/admin/products/${id}/status`, { status });
}

export async function getAdminCoupons(): Promise<AdminCoupon[]> {
  const { data } = await apiClient.get<ApiResponse<AdminCoupon[]>>('/admin/coupons');
  return data.data;
}

export async function createCoupon(input: CouponInput): Promise<AdminCoupon> {
  const { data } = await apiClient.post<ApiResponse<AdminCoupon>>('/admin/coupons', input);
  return data.data;
}

export async function toggleCoupon(id: string, isActive: boolean): Promise<void> {
  await apiClient.put(`/admin/coupons/${id}/toggle`, { isActive });
}
