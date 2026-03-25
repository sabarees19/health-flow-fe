interface RadioCardProps {
  label: string;
  sublabel: string;
  description: string;
  selected: boolean;
  onClick: () => void;
  badge?: string;
}

export function RadioCard({ label, sublabel, description, selected, onClick, badge }: RadioCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`relative w-full text-left rounded-2xl border-2 p-5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2
        ${selected
          ? 'border-violet-600 bg-violet-50 shadow-md shadow-violet-100'
          : 'border-gray-200 bg-white hover:border-violet-300'
        }`}
    >
      {badge && (
        <span className="absolute top-3 right-3 text-xs font-semibold bg-violet-600 text-white px-2 py-0.5 rounded-full">
          {badge}
        </span>
      )}
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors
            ${selected ? 'border-violet-600' : 'border-gray-300'}`}
        >
          {selected && <span className="w-2.5 h-2.5 rounded-full bg-violet-600" />}
        </span>
        <div>
          <p className="font-semibold text-gray-900">{label}</p>
          <p className="text-violet-600 font-bold text-base">{sublabel}</p>
        </div>
      </div>
      <p className="mt-2 ml-8 text-sm text-gray-500">{description}</p>
    </button>
  );
}
