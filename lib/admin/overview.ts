import { categoryAPI, customOrderAPI, inquiryAPI, productAPI } from '@/services/api';

/** Keep the overview useful when one data source is temporarily unavailable. */
export async function loadAdminOverview() {
  const [products, categories, inquiries, orders] = await Promise.allSettled([
    productAPI.getAdminPage(1, 1),
    categoryAPI.getAll(),
    inquiryAPI.getAll(1, 5, 'new'),
    customOrderAPI.getAll(1, 'new'),
  ]);
  const errors: string[] = [];
  if (products.status === 'rejected') errors.push('products');
  if (categories.status === 'rejected') errors.push('categories');
  if (inquiries.status === 'rejected') errors.push('inquiries');
  if (orders.status === 'rejected') errors.push('custom orders');
  return {
    products: products.status === 'fulfilled' ? products.value.totalProducts : null,
    categories: categories.status === 'fulfilled' ? categories.value.length : null,
    newInquiries: inquiries.status === 'fulfilled' ? inquiries.value.totalInquiries : null,
    newOrders: orders.status === 'fulfilled'
      ? orders.value.totalOrders ?? (orders.value.totalPages <= 1 ? orders.value.orders.length : null)
      : null,
    recentInquiries: inquiries.status === 'fulfilled' ? inquiries.value.inquiries : null,
    recentOrders: orders.status === 'fulfilled' ? orders.value.orders.slice(0, 4) : null,
    errors,
  };
}
