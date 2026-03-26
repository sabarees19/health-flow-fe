import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Condition } from "../utils/eligibility";

export interface Plan {
  id: string;
  name: string;
  priceDisplay: string;
  priceAmount: number;
  description: string;
  badge?: string;
}
export type OnboardingStatus = "in_progress" | "ineligible" | "submitted";
export type OnboardingStep = 1 | 2 | 3 | 4;

export interface BasicInfo {
  name: string;
  email: string;
  age: number | "";
  country: string;
}

export interface Screening {
  conditions: Condition[];
  diabetesControlled: boolean | null;
  recentCardiacEvent: boolean | null;
  isEligible: boolean | null;
}

interface OnboardingState {
  userId: string | null;
  currentStep: OnboardingStep;
  status: OnboardingStatus;
  basicInfo: BasicInfo;
  screening: Screening;
  plan: Plan | null;

  // Actions
  setBasicInfo: (info: BasicInfo) => void;
  setScreening: (screening: Partial<Screening>) => void;
  setPlan: (plan: Plan) => void;
  setStep: (step: OnboardingStep) => void;
  setIneligible: () => void;
  setSubmitted: () => void;
  setUserId: (id: string) => void;
  reset: () => void;
}

const initialState = {
  userId: null,
  currentStep: 1 as OnboardingStep,
  status: "in_progress" as OnboardingStatus,
  basicInfo: { name: "", email: "", age: "" as "", country: "" },
  screening: {
    conditions: [] as Condition[],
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
      setIneligible: () => set({ status: "ineligible" }),
      setSubmitted: () => set({ status: "submitted" }),
      setUserId: (userId) => set({ userId }),
      reset: () => set(initialState),
    }),
    {
      name: "onboarding-storage",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
