import { z } from 'zod';
import { ValidationSchemas } from '@/lib/validation';

export const dealerApplicationSchema = z.object({
  name: z.string().trim().min(1, 'Enter your full name.').max(100, 'Use no more than 100 characters.'),
  businessName: z.string().trim().min(1, 'Enter your business or proposed business name.').max(120),
  email: z.string().trim().email('Enter a valid email address.').max(255),
  phone: z.string().trim().min(7, 'Enter your phone number.').max(20).regex(/^\+?[\d\s()-]{7,}$/, 'Enter a valid phone number.'),
  city: z.string().trim().min(1, 'Enter your city or municipality.').max(80),
  district: z.string().trim().min(1, 'Enter your district.').max(80),
  businessType: z.enum(['Furniture retailer / showroom', 'Distributor / wholesaler', 'Planning a new business', 'Other'], { errorMap: () => ({ message: 'Choose your business type.' }) }),
  message: z.string().trim().max(1200, 'Use no more than 1,200 characters.').default(''),
});

export type DealerApplication = z.infer<typeof dealerApplicationSchema>;

export function buildDealerInquiry(input: DealerApplication) {
  const data = dealerApplicationSchema.parse(input);
  return ValidationSchemas.inquiry.parse({
    name: data.name,
    email: data.email,
    phone: data.phone,
    category: 'business',
    message: [
      'DEALERSHIP ENQUIRY',
      `Business: ${data.businessName}`,
      `Business type: ${data.businessType}`,
      `City / municipality: ${data.city}`,
      `District: ${data.district}`,
      '',
      data.message || 'Please contact me to discuss becoming a Manish Steel dealer.',
    ].join('\n'),
  }) as { name: string; email: string; phone: string; category: 'business'; message: string };
}
