import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { basicInfoSchema, type BasicInfoFormValues } from '../../schemas/basicInfoSchema';
import { useOnboardingStore } from '../../store/onboardingStore';
import { onboardingApi } from '../../services/onboardingApi';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { CountrySelect } from '../ui/CountrySelect';

export function Step1BasicInfo() {
  const { basicInfo, setBasicInfo, setStep, setUserId } = useOnboardingStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<BasicInfoFormValues>({
    resolver: zodResolver(basicInfoSchema),
    defaultValues: {
      name: basicInfo.name,
      email: basicInfo.email,
      age: basicInfo.age === '' ? undefined : basicInfo.age,
      country: basicInfo.country,
    },
    mode: 'onChange',
  });

  const { mutate, isPending, error } = useMutation({
    mutationFn: onboardingApi.saveBasicInfo,
    onSuccess: ({ userId }) => {
      setUserId(userId);
      setStep(2);
    },
  });

  const onSubmit = (data: BasicInfoFormValues) => {
    setBasicInfo(data);
    mutate(data);
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Let's get started</h2>
        <p className="text-gray-500 mt-1 text-sm">Tell us a bit about yourself to begin your wellness journey.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Input
          label="Full Name"
          placeholder="Jane Smith"
          {...register('name')}
          error={errors.name?.message}
        />
        <Input
          label="Email Address"
          type="email"
          placeholder="jane@example.com"
          {...register('email')}
          error={errors.email?.message}
        />
        <Input
          label="Age"
          type="number"
          placeholder="25"
          {...register('age', { valueAsNumber: true })}
          error={errors.age?.message}
        />
        <CountrySelect
          {...register('country')}
          error={errors.country?.message}
        />

        {error && (
          <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
            Something went wrong. Please try again.
          </p>
        )}

        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={!isValid} isLoading={isPending}>
            {isPending ? 'Saving…' : 'Next →'}
          </Button>
        </div>
      </form>
    </div>
  );
}
