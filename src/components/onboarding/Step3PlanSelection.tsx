import { useQuery, useMutation } from "@tanstack/react-query";
import { useOnboardingStore, type Plan } from "../../store/onboardingStore";
import { onboardingApi } from "../../services/onboardingApi";
import { RadioCard } from "../ui/RadioCard";
import { Button } from "../ui/Button";

export function Step3PlanSelection() {
  const { plan, userId, setPlan, setStep } = useOnboardingStore();

  const { data: plans = [], isLoading: isFetching } = useQuery({
    queryKey: ["plans"],
    queryFn: onboardingApi.getPlans,
  });

  const { mutate, isPending, error } = useMutation({
    mutationFn: (selectedPlan: Plan) =>
      onboardingApi.savePlan(userId!, {
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        amount: selectedPlan.priceAmount,
      }),
    onSuccess: () => setStep(4),
  });

  const handleNext = () => {
    if (!plan) return;
    if (userId) {
      mutate(plan);
    } else {
      setStep(4);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Choose Your Plan</h2>
        <p className="text-gray-500 mt-1 text-sm">
          Select the subscription that works best for you.
        </p>
      </div>

      {isFetching ? (
        <div className="py-10 flex justify-center">
          <svg
            className="animate-spin h-6 w-6 text-violet-600"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v8H4z"
            ></path>
          </svg>
        </div>
      ) : plans.length === 0 ? (
        <p className="text-gray-500 py-6 text-sm">
          No plans available at the moment.
        </p>
      ) : (
        <div
          role="radiogroup"
          aria-label="Subscription plans"
          className="flex flex-col gap-3"
        >
          {plans.map((p) => (
            <RadioCard
              key={p.id}
              selected={plan?.id === p.id}
              onClick={() => setPlan(p)}
              label={p.name}
              sublabel={p.priceDisplay}
              description={p.description}
              badge={p.badge}
            />
          ))}
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="mt-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2"
        >
          Something went wrong. Please try again.
        </p>
      )}

      <div className="flex justify-between pt-6">
        <Button variant="ghost" onClick={() => setStep(2)}>
          ← Back
        </Button>
        <Button
          onClick={handleNext}
          disabled={!plan || isFetching}
          isLoading={isPending}
        >
          {isPending ? "Saving…" : "Review →"}
        </Button>
      </div>
    </div>
  );
}
