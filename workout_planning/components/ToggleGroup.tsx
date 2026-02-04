type Option<T extends string> = {
  label: string;
  value: T;
};

type Props<T extends string> = {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
};

export default function ToggleGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: Props<T>) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs uppercase tracking-[0.2em] text-[#8aa2b2]">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em] transition ${
              value === option.value
                ? "bg-[#3df4b2] text-[#0f1419]"
                : "chip text-[#e9f0f4] hover:border-[#3df4b2]"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
