import { useOnboardingStore } from '../store/onboardingStore';
import { useSyncProgress } from '../hooks/useSyncProgress';
import { StepIndicator } from '../components/onboarding/StepIndicator';
import { Step1BasicInfo } from '../components/onboarding/Step1BasicInfo';
import { Step2HealthScreening } from '../components/onboarding/Step2HealthScreening';
import { Step3PlanSelection } from '../components/onboarding/Step3PlanSelection';
import { Step4Review } from '../components/onboarding/Step4Review';
import { IneligibleScreen } from '../components/onboarding/IneligibleScreen';

function getIneligibilityReason(screening: { conditions: string[]; diabetesControlled: boolean | null; recentCardiacEvent: boolean | null }): string {
  if (screening.conditions.includes('Diabetes') && screening.diabetesControlled === false) {
    return 'Uncontrolled diabetes makes you ineligible.';
  }
  if (screening.conditions.includes('Heart Disease') && screening.recentCardiacEvent === true) {
    return 'A cardiac event in the past 12 months makes you ineligible.';
  }
  return 'The combination of Diabetes, High Blood Pressure, and Sleep Apnea together results in ineligibility.';
}

export function OnboardingPage() {
  // Sync backend progress into store on mount
  useSyncProgress();

  const { currentStep, status, screening } = useOnboardingStore();

  if (status === 'ineligible') {
    return (
      <div className="min-h-screen bg-violet-50 flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl p-8">
          <IneligibleScreen reason={getIneligibilityReason(screening)} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-violet-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-6">
          <span className="text-violet-600 text-sm font-semibold tracking-widest uppercase">
            HealthFlow
          </span>
          <h1 className="text-3xl font-bold text-gray-900 mt-1">Wellness Onboarding</h1>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl p-8">
          <StepIndicator currentStep={status === 'submitted' ? (5 as any) : currentStep} totalSteps={4} />

          {status === 'submitted' ? (
            <Step4Review />
          ) : (
            <>
              {currentStep === 1 && <Step1BasicInfo />}
              {currentStep === 2 && <Step2HealthScreening />}
              {currentStep === 3 && <Step3PlanSelection />}
              {currentStep === 4 && <Step4Review />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
