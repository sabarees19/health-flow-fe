import { z } from 'zod';

const conditionEnum = z.enum([
  'Diabetes',
  'High Blood Pressure',
  'Sleep Apnea',
  'Heart Disease',
  'None of the above',
]);

export const screeningSchema = z
  .object({
    conditions: z.array(conditionEnum).min(1, 'Please select at least one option'),
    diabetesControlled: z.boolean().nullable(),
    recentCardiacEvent: z.boolean().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.conditions.includes('Diabetes') && data.diabetesControlled === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['diabetesControlled'],
        message: 'Please indicate whether your diabetes is under control',
      });
    }
    if (data.conditions.includes('Heart Disease') && data.recentCardiacEvent === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['recentCardiacEvent'],
        message: 'Please indicate whether you had a recent cardiac event',
      });
    }
  });

export type ScreeningFormValues = z.infer<typeof screeningSchema>;
