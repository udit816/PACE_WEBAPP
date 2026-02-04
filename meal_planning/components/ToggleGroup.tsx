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
      <label className="text-xs uppercase tracking-[0.2em] text-[#5f6b63]">
        {label}
      </label>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`rounded-full border px-3 py-2 text-sm transition ${
              value === option.value
                ? "border-[#1c6f58] bg-[#1c6f58] text-white"
                : "border-[#cbd4cc] bg-white text-[#1e2a24] hover:border-[#1c6f58]"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
