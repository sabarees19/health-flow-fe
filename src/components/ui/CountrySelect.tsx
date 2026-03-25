import React, { useId } from 'react';

const COUNTRIES = [
  'Afghanistan', 'Australia', 'Bangladesh', 'Brazil', 'Canada', 'China',
  'Egypt', 'France', 'Germany', 'India', 'Indonesia', 'Iran', 'Italy',
  'Japan', 'Kenya', 'Malaysia', 'Mexico', 'Netherlands', 'New Zealand',
  'Nigeria', 'Pakistan', 'Philippines', 'Poland', 'Saudi Arabia',
  'Singapore', 'South Africa', 'South Korea', 'Spain', 'Sri Lanka',
  'Turkey', 'Ukraine', 'United Arab Emirates', 'United Kingdom',
  'United States', 'Vietnam',
];

interface CountrySelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const CountrySelect = React.forwardRef<HTMLSelectElement, CountrySelectProps>(
  ({ label = 'Country', error, id, className = '', ...props }, ref) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const errorId = `${fieldId}-error`;

    return (
      <div className="flex flex-col gap-1">
        <label htmlFor={fieldId} className="text-sm font-medium text-gray-700">
          {label}
        </label>
        <select
          ref={ref}
          id={fieldId}
          aria-describedby={error ? errorId : undefined}
          aria-invalid={!!error}
          className={`w-full rounded-xl border px-4 py-2.5 text-sm outline-none bg-white transition-all appearance-none
            ${error
              ? 'border-red-500 focus:ring-2 focus:ring-red-300'
              : 'border-violet-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200'
            } ${className}`}
          {...props}
        >
          <option value="">Select a country…</option>
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        {error && (
          <span id={errorId} role="alert" className="text-xs text-red-600 flex items-center gap-1">
            <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </span>
        )}
      </div>
    );
  },
);

CountrySelect.displayName = 'CountrySelect';
