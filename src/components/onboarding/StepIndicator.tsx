import { useOnboardingStore } from "../../store/onboardingStore";

const STEP_LABELS = ["Basic Info", "Health Screening", "Plan", "Review"];

interface StepIndicatorProps {
  currentStep: 1 | 2 | 3 | 4;
  totalSteps?: number;
}

export function StepIndicator({
  currentStep,
  totalSteps = 4,
}: StepIndicatorProps) {
  const { status } = useOnboardingStore();

  return (
    <nav aria-label="Onboarding progress" className="mb-8">
      <ol className="flex items-center gap-0">
        {Array.from({ length: totalSteps }, (_, i) => {
          const step = i + 1;
          const isCompleted =
            step < currentStep ||
            (step === currentStep && status === "submitted");
          const isCurrent = step === currentStep && status !== "submitted";

          return (
            <li key={step} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1">
                <span
                  aria-current={isCurrent ? "step" : undefined}
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300
                    ${
                      isCompleted
                        ? "bg-violet-600 border-violet-600 text-white"
                        : isCurrent
                          ? "bg-white border-violet-600 text-violet-700"
                          : "bg-white border-gray-200 text-gray-400"
                    }`}
                >
                  {isCompleted ? (
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
                    step
                  )}
                </span>
                <span
                  className={`text-xs font-medium hidden sm:block
                    ${isCurrent ? "text-violet-700" : isCompleted ? "text-violet-500" : "text-gray-400"}`}
                >
                  {STEP_LABELS[i]}
                </span>
              </div>

              {/* Connector line — not after last step */}
              {step < totalSteps && (
                <div
                  className={`flex-1 h-0.5 mx-2 rounded transition-all duration-300
                    ${isCompleted ? "bg-violet-600" : "bg-gray-200"}`}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
