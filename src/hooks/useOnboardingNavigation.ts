import { useOnboardingStore } from '../store/onboardingStore';
import type { OnboardingStep } from '../store/onboardingStore';

export function useOnboardingNavigation() {
  const { currentStep, setStep } = useOnboardingStore();

  const goNext = () => {
    if (currentStep < 4) setStep((currentStep + 1) as OnboardingStep);
  };

  const goBack = () => {
    if (currentStep > 1) setStep((currentStep - 1) as OnboardingStep);
  };

  const goTo = (step: OnboardingStep) => setStep(step);

  return { currentStep, goNext, goBack, goTo };
}
