type Option = {
  label: string;
  value: string;
};

type Props = {
  label: string;
  values: string[];
  options: Option[];
  onChange: (values: string[]) => void;
  columns?: number;
};

export default function CheckboxGroup({
  label,
  values,
  options,
  onChange,
  columns = 2,
}: Props) {
  const gridClass = columns === 3 ? "sm:grid-cols-3" : columns === 4 ? "sm:grid-cols-4" : "sm:grid-cols-2";
  return (
    <div className="flex flex-col gap-3">
      <span className="text-xs uppercase tracking-[0.2em] text-[#8aa2b2]">
        {label}
      </span>
      <div className={`grid gap-2 ${gridClass}`}>
        {options.map((option, index) => {
          const checked = values.includes(option.value);
          const key = `${option.value}-${index}`;
          return (
            <label
              key={key}
              className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs uppercase tracking-[0.2em] ${
                checked ? "border-[#3df4b2] text-[#3df4b2]" : "border-[var(--border)] text-[#8aa2b2]"
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={(event) => {
                  if (event.target.checked) {
                    onChange([...values, option.value]);
                  } else {
                    onChange(values.filter((value) => value !== option.value));
                  }
                }}
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </div>
  );
}
