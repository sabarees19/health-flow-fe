import { useMutation } from '@tanstack/react-query';
import { useOnboardingStore } from '../../store/onboardingStore';
import { onboardingApi } from '../../services/onboardingApi';
import { Button } from '../ui/Button';



function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-3 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-semibold text-gray-900 text-right max-w-[60%]">{value}</span>
    </div>
  );
}

export function Step4Review() {
  const { userId, basicInfo, screening, plan, setStep, setSubmitted, reset, status } = useOnboardingStore();

  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: () => onboardingApi.submit(userId!),
    onSuccess: () => setSubmitted(),
  });

  if (isSuccess || status === 'submitted') {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">You're all set! 🎉</h2>
        <p className="text-gray-500 text-sm">Welcome to your wellness journey. Check your email for next steps.</p>
        <div className="mt-8">
          <Button onClick={() => {
            reset();
            window.location.href = '/';
          }}>
            Go to home for new onboarding
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Review Your Details</h2>
        <p className="text-gray-500 mt-1 text-sm">Please review everything before submitting.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-2 mb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 pt-3 pb-1">Personal Info</p>
        <ReviewRow label="Name" value={basicInfo.name} />
        <ReviewRow label="Email" value={basicInfo.email} />
        <ReviewRow label="Age" value={String(basicInfo.age)} />
        <ReviewRow label="Country" value={basicInfo.country} />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-2 mb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 pt-3 pb-1">Health Screening</p>
        <ReviewRow
          label="Conditions"
          value={screening.conditions.length ? screening.conditions.join(', ') : 'None'}
        />
        {screening.conditions.includes('Diabetes') && (
          <ReviewRow label="Diabetes controlled" value={screening.diabetesControlled ? 'Yes' : 'No'} />
        )}
        {screening.conditions.includes('Heart Disease') && (
          <ReviewRow label="Recent cardiac event" value={screening.recentCardiacEvent ? 'Yes' : 'No'} />
        )}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-2 mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 pt-3 pb-1">Plan</p>
        <ReviewRow label="Selected Plan" value={plan ? `${plan.name} — ${plan.priceDisplay}` : '—'} />
      </div>

      {error && (
        <p role="alert" className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
          Submission failed. Please try again.
        </p>
      )}

      <div className="flex justify-between">
        <Button variant="ghost" onClick={() => setStep(3)}>← Back</Button>
        <Button onClick={() => mutate()} isLoading={isPending}>
          {isPending ? 'Submitting…' : 'Submit'}
        </Button>
      </div>
    </div>
  );
}
