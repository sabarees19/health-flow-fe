import { Button } from '../ui/Button';
import { useOnboardingStore } from '../../store/onboardingStore';

interface IneligibleScreenProps {
  reason: string;
}

export function IneligibleScreen({ reason }: IneligibleScreenProps) {
  const { reset } = useOnboardingStore();

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="text-center py-10 px-4"
    >
      <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
      </div>

      <h2 className="text-2xl font-bold text-gray-900 mb-2">We're Sorry</h2>
      <p className="text-gray-600 mb-3 max-w-sm mx-auto text-sm leading-relaxed">{reason}</p>
      <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
        Our program may not be the right fit at this time. Please consult your physician, or{' '}
        <a href="mailto:support@wellness.com" className="text-violet-600 underline hover:text-violet-800">
          contact our support team
        </a>{' '}
        for alternatives.
      </p>

      <Button
        variant="ghost"
        onClick={() => {
          reset();
          window.location.href = '/';
        }}
      >
        Return to Home
      </Button>
    </div>
  );
}
