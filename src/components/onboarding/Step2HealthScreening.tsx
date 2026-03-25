import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useOnboardingStore } from "../../store/onboardingStore";
import { onboardingApi } from "../../services/onboardingApi";
import { evaluateEligibility, type Condition } from "../../utils/eligibility";
import { Checkbox } from "../ui/Checkbox";
import { Button } from "../ui/Button";

const ALL_CONDITIONS: Condition[] = [
  "Diabetes",
  "High Blood Pressure",
  "Sleep Apnea",
  "Heart Disease",
  "None of the above",
];

type YesNo = boolean | null;

function YesNoRadio({
  label,
  value,
  onChange,
}: {
  label: string;
  value: YesNo;
  onChange: (v: boolean) => void;
}) {
  return (
    <fieldset className="mt-3">
      <legend className="text-sm font-medium text-gray-700 mb-2">
        {label}
      </legend>
      <div className="flex gap-3">
        {([true, false] as const).map((opt) => (
          <label
            key={String(opt)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 cursor-pointer text-sm font-medium transition-all
              ${
                value === opt
                  ? "border-violet-600 bg-violet-50 text-violet-700"
                  : "border-gray-200 bg-white text-gray-600 hover:border-violet-300"
              }`}
          >
            <input
              type="radio"
              className="sr-only"
              checked={value === opt}
              onChange={() => onChange(opt)}
            />
            {opt ? "Yes" : "No"}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Step2HealthScreening() {
  const { screening, userId, setScreening, setStep, setIneligible } =
    useOnboardingStore();

  const [conditions, setConditions] = useState<Condition[]>(
    screening.conditions,
  );
  const [diabetesControlled, setDiabetesControlled] = useState<YesNo>(
    screening.diabetesControlled,
  );
  const [recentCardiacEvent, setRecentCardiacEvent] = useState<YesNo>(
    screening.recentCardiacEvent,
  );

  const showDiabetes = conditions.includes("Diabetes");
  const showCardiac = conditions.includes("Heart Disease");

  const canProceed =
    conditions.length > 0 &&
    (!showDiabetes || diabetesControlled !== null) &&
    (!showCardiac || recentCardiacEvent !== null);

  const { mutate, isPending, error } = useMutation({
    mutationFn: ({
      uid,
      data,
    }: {
      uid: string;
      data: Parameters<typeof onboardingApi.saveScreening>[1];
    }) => onboardingApi.saveScreening(uid, data),
    onSuccess: (_, { data }) => {
      const result = evaluateEligibility(
        data.conditions as Condition[],
        data.diabetesControlled,
        data.recentCardiacEvent,
      );
      setScreening({ ...data, isEligible: result.eligible });
      if (!result.eligible) {
        setIneligible();
        return;
      }
      setStep(3);
    },
  });

  const handleToggle = (condition: Condition) => {
    setConditions((prev) => {
      if (condition === "None of the above") return ["None of the above"];
      const without = prev.filter((c) => c !== "None of the above");
      return prev.includes(condition)
        ? without.filter((c) => c !== condition)
        : [...without, condition];
    });
  };

  const handleNext = () => {
    if (!canProceed) return;
    const data = { conditions, diabetesControlled, recentCardiacEvent };
    if (userId) {
      mutate({ uid: userId, data });
    } else {
      // No userId yet (offline fallback) — evaluate locally
      const result = evaluateEligibility(
        conditions,
        diabetesControlled,
        recentCardiacEvent,
      );
      setScreening({ ...data, isEligible: result.eligible });
      if (!result.eligible) {
        setIneligible();
        return;
      }
      setStep(3);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Health Screening</h2>
        <p className="text-gray-500 mt-1 text-sm">
          This helps us tailor your wellness plan safely.
        </p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium text-gray-700 mb-2">
          Do you currently have any of the following conditions?
        </legend>
        {ALL_CONDITIONS.map((c) => (
          <Checkbox
            key={c}
            label={c}
            checked={conditions.includes(c)}
            onChange={() => handleToggle(c)}
          />
        ))}
      </fieldset>

      {showDiabetes && (
        <YesNoRadio
          label="Is your diabetes currently under medical control?"
          value={diabetesControlled}
          onChange={setDiabetesControlled}
        />
      )}

      {showCardiac && (
        <YesNoRadio
          label="Have you had any cardiac events in the past 12 months?"
          value={recentCardiacEvent}
          onChange={setRecentCardiacEvent}
        />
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
        <Button variant="ghost" onClick={() => setStep(1)}>
          ← Back
        </Button>
        <Button
          onClick={handleNext}
          disabled={!canProceed}
          isLoading={isPending}
        >
          {isPending ? "Saving…" : "Next →"}
        </Button>
      </div>
    </div>
  );
}
