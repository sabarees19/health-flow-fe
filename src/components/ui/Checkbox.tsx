import React, { useId } from 'react';

interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function Checkbox({ label, checked, onChange, disabled = false }: CheckboxProps) {
  const id = useId();

  return (
    <label
      htmlFor={id}
      className={`flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-all select-none
        ${checked
          ? 'border-violet-500 bg-violet-50 text-violet-800'
          : 'border-gray-200 bg-white text-gray-700 hover:border-violet-300'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors
          ${checked ? 'bg-violet-600 border-violet-600' : 'bg-white border-gray-300'}`}
      >
        {checked && (
          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" />
          </svg>
        )}
      </span>
      <span className="text-sm font-medium">{label}</span>
    </label>
  );
}
