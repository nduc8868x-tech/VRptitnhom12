import { prisma } from '../lib/prisma';

// ─── Sellers ──────────────────────────────────────────────────────────────────

export async function getSellers(status?: string) {
  const where = status ? { status: status as any } : {};
  const sellers = await prisma.seller.findMany({
    where,
    include: {
      user: { select: { email: true, fullName: true } },
      _count: { select: { products: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return sellers.map(s => ({
    id: s.id,
    shopName: s.shopName,
    slug: s.slug,
    status: s.status,
    rating: Number(s.rating),
    productCount: s._count.products,
    ownerEmail: s.user.email,
    ownerName: s.user.fullName,
    createdAt: s.createdAt.toISOString(),
  }));
}

export async function updateSellerStatus(id: string, status: 'active' | 'suspended' | 'pending') {
  return prisma.seller.update({ where: { id }, data: { status } });
}

// ─── Products ─────────────────────────────────────────────────────────────────

export async function getAdminProducts(page = 1, limit = 20, status?: string) {
  const where = status ? { status: status as any } : {};
  const skip = (page - 1) * limit;

  const [rows, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      include: {
        seller: { select: { shopName: true, slug: true } },
        category: { select: { name: true } },
        images: { where: { isPrimary: true }, take: 1 },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.count({ where }),
  ]);

  const products = rows.map(p => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: Number(p.price),
    status: p.status,
    stock: p.stock,
    sellerName: p.seller.shopName,
    sellerSlug: p.seller.slug,
    categoryName: p.category.name,
    primaryImage: p.images[0]?.url,
    soldCount: p.soldCount,
    createdAt: p.createdAt.toISOString(),
  }));

  return { products, total, page, limit };
}

export async function updateProductStatus(id: string, status: 'active' | 'inactive' | 'draft') {
  return prisma.product.update({ where: { id }, data: { status } });
}

// ─── Stats ────────────────────────────────────────────────────────────────────

export async function getStats() {
  const [
    totalUsers, totalSellers, pendingSellers, activeSellers,
    totalProducts, activeProducts,
    totalOrders, revenue,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.seller.count(),
    prisma.seller.count({ where: { status: 'pending' } }),
    prisma.seller.count({ where: { status: 'active' } }),
    prisma.product.count(),
    prisma.product.count({ where: { status: 'active' } }),
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { totalAmount: true } }),
  ]);

  return {
    totalUsers,
    totalSellers,
    pendingSellers,
    activeSellers,
    totalProducts,
    activeProducts,
    totalOrders,
    totalRevenue: Number(revenue._sum.totalAmount ?? 0),
  };
}

// ─── Coupons ──────────────────────────────────────────────────────────────────

interface CouponInput {
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderAmount?: number;
  maxUses?: number;
  expiresAt?: string;
}

export async function createCoupon(data: CouponInput) {
  return prisma.coupon.create({
    data: {
      code: data.code.toUpperCase(),
      type: data.type,
      value: data.value,
      minOrderAmount: data.minOrderAmount,
      maxUses: data.maxUses,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
    },
  });
}

export async function getCoupons() {
  const coupons = await prisma.coupon.findMany({ orderBy: { expiresAt: 'asc' } });
  return coupons.map(c => ({
    id: c.id,
    code: c.code,
    type: c.type,
    value: Number(c.value),
    minOrderAmount: c.minOrderAmount ? Number(c.minOrderAmount) : undefined,
    maxUses: c.maxUses,
    usedCount: c.usedCount,
    expiresAt: c.expiresAt?.toISOString(),
    isActive: c.isActive,
  }));
}

export async function toggleCoupon(id: string, isActive: boolean) {
  return prisma.coupon.update({ where: { id }, data: { isActive } });
}
