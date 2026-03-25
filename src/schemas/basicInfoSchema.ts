import { z } from 'zod';

export const basicInfoSchema = z.object({
  name: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  age: z
    .number({ invalid_type_error: 'Age is required' })
    .int('Age must be a whole number')
    .min(18, 'You must be at least 18 years old')
    .max(120, 'Please enter a valid age'),
  country: z.string().min(1, 'Country is required'),
});

export type BasicInfoFormValues = z.infer<typeof basicInfoSchema>;
