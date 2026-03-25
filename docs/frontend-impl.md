# Frontend Implementation Guide
## Health & Wellness Subscription Onboarding Flow

---

## Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| Framework | React 18 + TypeScript | Type safety for complex form state and conditional logic |
| Client State | Zustand | Lightweight client UI state, built-in persistence middleware |
| API State | TanStack Query | Data fetching, mutations, caching, and server state synchronization |
| Routing | React Router v6 | Step-based URL routing (`/onboarding/step/1`) |
| Forms | React Hook Form + Zod | Schema-driven validation, minimal re-renders |
| Styling | Tailwind CSS | Rapid utility-first styling with design system tokens |
| Persistence | LocalStorage via Zustand `persist` | Survives page refresh without backend round-trips |
| HTTP Client | Axios | Used within TanStack Query functions for API calls |

---

## Project Structure

```
src/
├── components/
│   ├── onboarding/
│   │   ├── StepIndicator.tsx
│   │   ├── Step1BasicInfo.tsx
│   │   ├── Step2HealthScreening.tsx
│   │   ├── Step3PlanSelection.tsx
│   │   ├── Step4Review.tsx
│   │   └── IneligibleScreen.tsx
│   └── ui/
│       ├── Button.tsx
│       ├── Input.tsx
│       ├── Checkbox.tsx
│       └── RadioCard.tsx
├── store/
│   └── onboardingStore.ts
├── schemas/
│   ├── basicInfoSchema.ts
│   └── screeningSchema.ts
├── hooks/
│   └── useOnboardingNavigation.ts
├── services/
│   └── onboardingApi.ts
└── pages/
    └── OnboardingPage.tsx
```

---

## State Management — Zustand Store

```ts
// store/onboardingStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Condition = 'Diabetes' | 'High Blood Pressure' | 'Sleep Apnea' | 'Heart Disease' | 'None of the above';
export type Plan = 'monthly' | 'quarterly' | 'annual';

interface BasicInfo {
  name: string;
  email: string;
  age: number | '';
  country: string;
}

interface Screening {
  conditions: Condition[];
  diabetesControlled: boolean | null;
  recentCardiacEvent: boolean | null;
  isEligible: boolean | null;
}

interface OnboardingState {
  userId: string | null;
  currentStep: 1 | 2 | 3 | 4;
  status: 'in_progress' | 'ineligible' | 'submitted';
  basicInfo: BasicInfo;
  screening: Screening;
  plan: Plan | null;

  setBasicInfo: (info: BasicInfo) => void;
  setScreening: (screening: Partial<Screening>) => void;
  setPlan: (plan: Plan) => void;
  setStep: (step: 1 | 2 | 3 | 4) => void;
  setIneligible: () => void;
  setUserId: (id: string) => void;
  reset: () => void;
}

const initialState = {
  userId: null,
  currentStep: 1 as const,
  status: 'in_progress' as const,
  basicInfo: { name: '', email: '', age: '', country: '' },
  screening: {
    conditions: [],
    diabetesControlled: null,
    recentCardiacEvent: null,
    isEligible: null,
  },
  plan: null,
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      ...initialState,
      setBasicInfo: (basicInfo) => set({ basicInfo }),
      setScreening: (partial) =>
        set((s) => ({ screening: { ...s.screening, ...partial } })),
      setPlan: (plan) => set({ plan }),
      setStep: (step) => set({ currentStep: step }),
      setIneligible: () => set({ status: 'ineligible' }),
      setUserId: (userId) => set({ userId }),
      reset: () => set(initialState),
    }),
    { name: 'onboarding-storage' }
  )
);
```

---

## Eligibility Logic

All eligibility checks are centralized in a pure utility function to keep components clean:

```ts
// utils/eligibility.ts
import { Condition } from '../store/onboardingStore';

export interface EligibilityResult {
  eligible: boolean;
  reason?: string;
}

export function evaluateEligibility(
  conditions: Condition[],
  diabetesControlled: boolean | null,
  recentCardiacEvent: boolean | null
): EligibilityResult {
  // Rule 1: Diabetes uncontrolled
  if (conditions.includes('Diabetes') && diabetesControlled === false) {
    return { eligible: false, reason: 'Uncontrolled diabetes makes you ineligible.' };
  }

  // Rule 2: Recent cardiac event
  if (conditions.includes('Heart Disease') && recentCardiacEvent === true) {
    return { eligible: false, reason: 'A cardiac event in the past 12 months makes you ineligible.' };
  }

  // Rule 3: Triple combination
  const comboConditions: Condition[] = ['Diabetes', 'High Blood Pressure', 'Sleep Apnea'];
  const hasAll = comboConditions.every((c) => conditions.includes(c));
  if (hasAll) {
    return {
      eligible: false,
      reason: 'The combination of Diabetes, High Blood Pressure, and Sleep Apnea together results in ineligibility.',
    };
  }

  return { eligible: true };
}
```

---

## Validation Schemas (Zod)

```ts
// schemas/basicInfoSchema.ts
import { z } from 'zod';

export const basicInfoSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Please enter a valid email address'),
  age: z
    .number({ invalid_type_error: 'Age is required' })
    .int()
    .min(18, 'You must be at least 18 years old'),
  country: z.string().min(1, 'Country is required'),
});
```

---

## Step Components

### Step 1 — Basic Information

```tsx
// components/onboarding/Step1BasicInfo.tsx
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { basicInfoSchema } from '../../schemas/basicInfoSchema';
import { useOnboardingStore } from '../../store/onboardingStore';
import { onboardingApi } from '../../services/onboardingApi';

export function Step1BasicInfo() {
  const { basicInfo, setBasicInfo, setStep, setUserId } = useOnboardingStore();

  const { register, handleSubmit, formState: { errors, isValid } } = useForm({
    resolver: zodResolver(basicInfoSchema),
    defaultValues: basicInfo,
    mode: 'onChange',
  });

  const { mutate, isPending } = useMutation({
    mutationFn: onboardingApi.saveBasicInfo,
    onSuccess: ({ userId }) => {
      setUserId(userId);
      setStep(2);
    }
  });

  const onSubmit = (data) => {
    setBasicInfo(data);
    // Persist to backend and get userId via TanStack Query mutation
    mutate(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Input label="Full Name" {...register('name')} error={errors.name?.message} />
      <Input label="Email Address" type="email" {...register('email')} error={errors.email?.message} />
      <Input label="Age" type="number" {...register('age', { valueAsNumber: true })} error={errors.age?.message} />
      <CountrySelect {...register('country')} error={errors.country?.message} />
      <Button type="submit" disabled={!isValid || isPending}>
        {isPending ? 'Saving...' : 'Next'}
      </Button>
    </form>
  );
}
```

### Step 2 — Health Screening

```tsx
// components/onboarding/Step2HealthScreening.tsx
import { useState } from 'react';
import { useOnboardingStore } from '../../store/onboardingStore';
import { evaluateEligibility } from '../../utils/eligibility';

const ALL_CONDITIONS = ['Diabetes', 'High Blood Pressure', 'Sleep Apnea', 'Heart Disease', 'None of the above'];

export function Step2HealthScreening() {
  const { screening, setScreening, setStep, setIneligible } = useOnboardingStore();
  const [conditions, setConditions] = useState(screening.conditions);
  const [diabetesControlled, setDiabetesControlled] = useState(screening.diabetesControlled);
  const [recentCardiacEvent, setRecentCardiacEvent] = useState(screening.recentCardiacEvent);

  const showDiabetes = conditions.includes('Diabetes');
  const showCardiac = conditions.includes('Heart Disease');

  const canProceed = () => {
    if (showDiabetes && diabetesControlled === null) return false;
    if (showCardiac && recentCardiacEvent === null) return false;
    return conditions.length > 0;
  };

  const handleToggle = (condition) => {
    setConditions((prev) => {
      if (condition === 'None of the above') return ['None of the above'];
      const without = prev.filter((c) => c !== 'None of the above');
      return prev.includes(condition) ? without.filter((c) => c !== condition) : [...without, condition];
    });
  };

  const handleNext = () => {
    const result = evaluateEligibility(conditions, diabetesControlled, recentCardiacEvent);
    setScreening({
      conditions,
      diabetesControlled,
      recentCardiacEvent,
      isEligible: result.eligible,
    });
    if (!result.eligible) { setIneligible(); return; }
    setStep(3);
  };

  return (
    <div>
      <fieldset>
        <legend>Do you currently have any of the following conditions?</legend>
        {ALL_CONDITIONS.map((c) => (
          <Checkbox key={c} label={c} checked={conditions.includes(c)} onChange={() => handleToggle(c)} />
        ))}
      </fieldset>

      {showDiabetes && (
        <fieldset>
          <legend>Is your diabetes currently under medical control?</legend>
          <RadioGroup
            value={diabetesControlled}
            onChange={setDiabetesControlled}
            options={[{ label: 'Yes', value: true }, { label: 'No', value: false }]}
          />
        </fieldset>
      )}

      {showCardiac && (
        <fieldset>
          <legend>Have you had any cardiac events in the past 12 months?</legend>
          <RadioGroup
            value={recentCardiacEvent}
            onChange={setRecentCardiacEvent}
            options={[{ label: 'Yes', value: true }, { label: 'No', value: false }]}
          />
        </fieldset>
      )}

      <Button onClick={() => setStep(1)} variant="ghost">Back</Button>
      <Button onClick={handleNext} disabled={!canProceed()}>Next</Button>
    </div>
  );
}
```

### Step 3 — Plan Selection

```tsx
// components/onboarding/Step3PlanSelection.tsx
const PLANS = [
  { id: 'monthly', label: 'Monthly', price: '$19.99/mo', description: 'Flexible month-to-month' },
  { id: 'quarterly', label: 'Quarterly', price: '$49.99/qtr', description: 'Save 17% vs monthly' },
  { id: 'annual', label: 'Annual', price: '$179.99/yr', description: 'Best value — save 25%' },
];

export function Step3PlanSelection() {
  const { plan, setPlan, setStep } = useOnboardingStore();

  return (
    <div>
      <h2>Choose Your Plan</h2>
      <div role="radiogroup" aria-label="Subscription plans">
        {PLANS.map((p) => (
          <RadioCard
            key={p.id}
            selected={plan === p.id}
            onClick={() => setPlan(p.id)}
            label={p.label}
            sublabel={p.price}
            description={p.description}
          />
        ))}
      </div>
      <Button onClick={() => setStep(2)} variant="ghost">Back</Button>
      <Button onClick={() => setStep(4)} disabled={!plan}>Review</Button>
    </div>
  );
}
```

### Ineligible Screen

```tsx
// components/onboarding/IneligibleScreen.tsx
export function IneligibleScreen({ reason }: { reason: string }) {
  return (
    <div role="alert" aria-live="assertive">
      <h2>We're Sorry</h2>
      <p>{reason}</p>
      <p>
        Our program may not be the right fit at this time.
        Please consult your physician, or{' '}
        <a href="mailto:support@wellness.com">contact our support team</a> for alternatives.
      </p>
      <Button onClick={() => window.location.href = '/'}>Exit</Button>
    </div>
  );
}
```

---

## Routing & Step Guard

```tsx
// pages/OnboardingPage.tsx
import { useOnboardingStore } from '../store/onboardingStore';

export function OnboardingPage() {
  const { currentStep, status, screening } = useOnboardingStore();

  if (status === 'ineligible') {
    return <IneligibleScreen reason={getIneligibilityReason(screening)} />;
  }

  return (
    <div>
      <StepIndicator currentStep={currentStep} totalSteps={4} />
      {currentStep === 1 && <Step1BasicInfo />}
      {currentStep === 2 && <Step2HealthScreening />}
      {currentStep === 3 && <Step3PlanSelection />}
      {currentStep === 4 && <Step4Review />}
    </div>
  );
}
```

---

## API Service Layer

```ts
// services/onboardingApi.ts
import axios from 'axios';

const client = axios.create({ baseURL: '/api/v1' });

export const onboardingApi = {
  saveBasicInfo: (data) => client.post('/onboarding/basic-info', data).then(r => r.data),
  saveScreening: (userId, data) => client.post(`/onboarding/${userId}/screening`, data).then(r => r.data),
  savePlan: (userId, plan) => client.post(`/onboarding/${userId}/plan`, { plan }).then(r => r.data),
  submit: (userId) => client.post(`/onboarding/${userId}/submit`).then(r => r.data),
  getProgress: (userId) => client.get(`/onboarding/${userId}/progress`).then(r => r.data),
};
```

---

## Accessibility Checklist

- All form fields have visible `<label>` elements linked via `htmlFor`
- Error messages use `aria-describedby` pointing to the field
- Ineligible screen uses `role="alert"` and `aria-live="assertive"`
- Condition checkboxes are in a `<fieldset>` with `<legend>`
- Plan radio cards are in a `role="radiogroup"` with `aria-label`
- "Next" button carries `aria-disabled` (not just `disabled`) for SR feedback
- Focus is programmatically moved to the new step heading on navigation
- Color is never the sole indicator of state (error icons + text accompany red borders)

---

## Persistence Strategy

| Trigger | Action |
|---|---|
| Field change | Update Zustand store (in-memory) |
| Step transition | TanStack Query mutation (POST) + Zustand `persist` syncs LocalStorage |
| Page refresh | Zustand rehydrates from LocalStorage; backend is source of truth |
| Session resume | `useQuery` fetches progress on mount to reconcile backend state |

```ts
// On app mount — reconcile with backend via TanStack Query
function useSyncProgress() {
  const { userId } = useOnboardingStore();
  
  const { data: serverState } = useQuery({
    queryKey: ['onboardingProgress', userId],
    queryFn: () => onboardingApi.getProgress(userId!),
    enabled: !!userId,
  });

  useEffect(() => {
    if (serverState) {
      useOnboardingStore.setState(serverState);
    }
  }, [serverState]);
}
```
