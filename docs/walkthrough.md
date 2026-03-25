# Frontend Implementation Walkthrough: Health Flow FE

This document outlines the complete implementation of the Health Flow Wellness Onboarding frontend application.

## 1. Project Setup and Dependencies
- **Dependencies Installed**: We added standard production dependencies including React Router for navigation, Zustand for client-side state, TanStack Query for API interactions, React Hook Form with Zod for robust form validation, and Tailwind CSS (v4) for styling.
- **Environment Variables**: Created `.env.example` and `.env` files. Configured Vite (`vite.config.ts`) to serve on the port specified by `VITE_PORT` and updated the API service to utilize the `VITE_API_BASE_URL` variable.

## 2. Global Providers and Styling
- **Tailwind CSS**: Updated `src/index.css` to define the baseline design system using CSS variables (primary colors, background, typography) and the Tailwind v4 `@import "tailwindcss";` directive.
- **Providers**: Configured `main.tsx` with a global `QueryClientProvider` containing sensible defaults for retries and stale times, alongside the `BrowserRouter` to enable React Router features.

## 3. Foundation and Utilities
- **Centralized API Routes**: Created `src/services/endpoints.ts` to act as the single source of truth for all backend routes.
- **API Service Layer**: Constructed an Axios client in `src/services/onboardingApi.ts` implementing `saveBasicInfo`, `saveScreening`, `savePlan`, `submit`, and `getProgress`.
- **Global Store**: Built `src/store/onboardingStore.ts` utilizing Zustand and the `persist` middleware to automatically sync forms state to `localStorage`.
- **Validation**:
  - `schemas/basicInfoSchema.ts` validates personal details (name, email, age, country).
  - `schemas/screeningSchema.ts` uses Zod's `superRefine` for conditional validation logic regarding "Diabetes" and "Heart Disease".
- **Eligibility Logic**: Exported a pure function `evaluateEligibility` in `src/utils/eligibility.ts` to process rules around diabetes status and recent cardiac events.
- **Custom Hooks**:
  - `useOnboardingNavigation`: A helper for moving back and forth between steps without scattering Zustand setters.
  - `useSyncProgress`: A TanStack Query hook that fetches progress from the API upon mounting and syncs it with the Zustand store.

## 4. Reusable UI Components
All components in `src/components/ui/` have been built with an emphasis on accessibility (ARIA attributes) and a unified, Tailwind-powered aesthetic:
- **Button**: Supports multiple variants (`primary`, `ghost`, `danger`) and a loading state indicator.
- **Input**: Complete with `aria-describedby` wiring for error tracking.
- **Checkbox / RadioCard**: Modern, card-based selection elements that visually indicate state changes while maintaining screen reader compatibility via hidden generic inputs or `role="radio"`.
- **CountrySelect**: A styled drop-down enumerating an array of country preset options.

## 5. Onboarding Steps Flow
The main multi-step flow captures state and coordinates mutations to the backend.
- **Step 1 (Basic Info)**: Uses React Hook Form with the `basicInfoSchema` Zod resolver. Saves user demographic data via `useMutation` on submission.
- **Step 2 (Health Screening)**: Iterates over checkbox conditions. Dynamically displays relevant Yes/No questions. Validates eligibility and transitions state directly to the Ineligible Screen if requirements fail.
- **Step 3 (Plan Selection)**: Presents users with robust `RadioCard` pricing options.
- **Step 4 (Review)**: Displays an aggregated read-only view of the collected state, executing a final `submit()` API mutation.
- **StepIndicator**: A visual progress tracker outlining numbered steps and connector lines based on `currentStep`.
- **IneligibleScreen**: An accessible (`role="alert"`) rejection view with call-to-action redirects to home.

## 6. Page Structure and Routing
- **OnboardingPage Component**: Located in `src/pages/OnboardingPage.tsx`, acts as the main shell and step guard. It instantiates `useSyncProgress` and swaps out `<StepX />` components based on the current step integer while providing a unified centered card layout.
- **App entrypoint**: `src/App.tsx` handles top-level routing, redirecting all base (`/`) and unknown routes to `/onboarding`.

## Summary
The application is fully prepared. It combines strongly-typed strict modes, pure decoupled logic layers, and accessible design principles. Simply supply a compatible backend endpoint (defined via `VITE_API_BASE_URL`) to persist and retrieve session data dynamically.
