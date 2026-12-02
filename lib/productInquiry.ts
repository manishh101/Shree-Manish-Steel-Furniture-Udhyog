import { ValidationSchemas } from '@/lib/validation';

export interface ProductInquiryContext {
  name: string;
  path: string;
}

export function productInquiryPrefix(product: ProductInquiryContext): string {
  const name = product.name.replace(/\s+/g, ' ').trim().slice(0, 200);
  const path = product.path.replace(/[\r\n]/g, '').slice(0, 400);
  if (!name || !path.startsWith('/products/')) throw new Error('Invalid product inquiry context.');
  return `PRODUCT INQUIRY\nProduct: ${name}\nProduct page: https://manishsteel.com.np${path}\n\n`;
}

export function buildProductInquiry(product: ProductInquiryContext, contact: { name: string; email: string; phone: string; message: string }) {
  const inquiry = ValidationSchemas.inquiry.parse({
    name: contact.name,
    email: contact.email,
    phone: contact.phone,
    category: 'product',
    message: productInquiryPrefix(product) + contact.message,
  });
  return { ...inquiry, category: 'product' as const };
}
