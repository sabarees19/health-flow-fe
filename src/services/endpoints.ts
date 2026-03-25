/**
 * API_ENDPOINTS — single source of truth for all onboarding API URLs.
 * Import this wherever you need to reference an endpoint.
 */
export const API_ENDPOINTS = {
  /** POST /onboarding/basic-info */
  BASIC_INFO: '/onboarding/basic-info',

  /** POST /onboarding/:userId/screening */
  SCREENING: (userId: string) => `/onboarding/${userId}/screening`,

  /** POST /onboarding/:userId/plan */
  PLAN: (userId: string) => `/onboarding/${userId}/plan`,

  /** GET /onboarding/plans */
  PLANS: '/onboarding/plans',

  /** POST /onboarding/:userId/submit */
  SUBMIT: (userId: string) => `/onboarding/${userId}/submit`,

  /** GET /onboarding/:userId/progress */
  PROGRESS: (userId: string) => `/onboarding/${userId}/progress`,
} as const;
