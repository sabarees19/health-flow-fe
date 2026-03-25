import axios from "axios";
import { API_ENDPOINTS } from "./endpoints";
import type { BasicInfo } from "../store/onboardingStore";
import type { Screening } from "../store/onboardingStore";
import type { Plan } from "../store/onboardingStore";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "/api",
  headers: { "Content-Type": "application/json" },
});

// ─── Response types ────────────────────────────────────────────────────────

export interface SaveBasicInfoResponse {
  userId: string;
}

export interface ProgressResponse {
  currentStep: 1 | 2 | 3 | 4;
  status: "in_progress" | "ineligible" | "submitted";
  basicInfo: BasicInfo;
  screening: Screening;
  plan: Plan | null;
}

// ─── API methods — all URLs imported from endpoints.ts ─────────────────────

export const onboardingApi = {
  saveBasicInfo: (data: BasicInfo): Promise<SaveBasicInfoResponse> =>
    client.post(API_ENDPOINTS.BASIC_INFO, data).then((r) => r.data),

  saveScreening: (
    userId: string,
    data: Omit<Screening, "isEligible">,
  ): Promise<void> =>
    client.post(API_ENDPOINTS.SCREENING(userId), data).then((r) => r.data),

  getPlans: (): Promise<Plan[]> =>
    client.get(API_ENDPOINTS.PLANS).then((r) => r.data),

  savePlan: (
    userId: string,
    data: { planId: string; planName: string; amount: number; [key: string]: any },
  ): Promise<void> =>
    client.post(API_ENDPOINTS.PLAN(userId), data).then((r) => r.data),

  submit: (userId: string): Promise<void> =>
    client.post(API_ENDPOINTS.SUBMIT(userId)).then((r) => r.data),

  getProgress: (userId: string): Promise<ProgressResponse> =>
    client.get(API_ENDPOINTS.PROGRESS(userId)).then((r) => {
      const data = r.data;
      return {
        currentStep: data.currentStep,
        status: data.status?.toLowerCase() as ProgressResponse["status"],
        basicInfo: {
          name: data.name,
          email: data.email,
          age: data.age,
          country: data.country,
        },
        screening: {
          conditions: data.conditions || [],
          diabetesControlled: data.diabetesControlled,
          recentCardiacEvent: data.recentCardiacEvent,
          isEligible: data.isEligible,
        },
        plan: data.plan
          ? {
              id: data.plan,
              name: data.planName,
              priceDisplay: data.planAmount ? `$${data.planAmount}` : "",
              priceAmount: data.planAmount,
              description: "",
            }
          : null,
      };
    }),
};
