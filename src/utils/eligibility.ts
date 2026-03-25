export type Condition =
  | 'Diabetes'
  | 'High Blood Pressure'
  | 'Sleep Apnea'
  | 'Heart Disease'
  | 'None of the above';

export interface EligibilityResult {
  eligible: boolean;
  reason?: string;
}

export function evaluateEligibility(
  conditions: Condition[],
  diabetesControlled: boolean | null,
  recentCardiacEvent: boolean | null,
): EligibilityResult {
  // Rule 1: Uncontrolled diabetes
  if (conditions.includes('Diabetes') && diabetesControlled === false) {
    return { eligible: false, reason: 'Uncontrolled diabetes makes you ineligible.' };
  }

  // Rule 2: Recent cardiac event in past 12 months
  if (conditions.includes('Heart Disease') && recentCardiacEvent === true) {
    return {
      eligible: false,
      reason: 'A cardiac event in the past 12 months makes you ineligible.',
    };
  }

  // Rule 3: Triple combination
  const combo: Condition[] = ['Diabetes', 'High Blood Pressure', 'Sleep Apnea'];
  if (combo.every((c) => conditions.includes(c))) {
    return {
      eligible: false,
      reason:
        'The combination of Diabetes, High Blood Pressure, and Sleep Apnea together results in ineligibility.',
    };
  }

  return { eligible: true };
}
