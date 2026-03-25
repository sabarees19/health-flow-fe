import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useOnboardingStore } from '../store/onboardingStore';
import { onboardingApi } from '../services/onboardingApi';

/**
 * Fetches onboarding progress from the backend on mount
 * and syncs it into the Zustand store if a userId is present.
 */
export function useSyncProgress() {
  const { userId } = useOnboardingStore();

  const { data: serverState } = useQuery({
    queryKey: ['onboardingProgress', userId],
    queryFn: () => onboardingApi.getProgress(userId!),
    enabled: !!userId,
    staleTime: 1000 * 30, // 30 seconds
  });

  useEffect(() => {
    if (serverState) {
      useOnboardingStore.setState((state) => ({
        currentStep: serverState.currentStep ?? state.currentStep,
        status: serverState.status ?? state.status,
        basicInfo: serverState.basicInfo ?? state.basicInfo,
        screening: serverState.screening ?? state.screening,
        plan: serverState.plan ?? state.plan,
      }));
    }
  }, [serverState]);
}
