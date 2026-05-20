type SliderSettingProps<T extends number> = {
  label: string;
  value: T;
  labels: Record<T, { label: string; description: string }>;
  onChange: (value: T) => void;
};

export function SliderSetting<T extends number>({ label, value, labels, onChange }: SliderSettingProps<T>) {
  const current = labels[value];

  return (
    <label className="block space-y-2">
      <span className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</span>
        <span className="text-xs text-indigo-200">{current.label}</span>
      </span>
      <input
        type="range"
        min={1}
        max={5}
        step={1}
        value={value}
        className="w-full accent-indigo-400"
        onChange={(event) => onChange(Number(event.target.value) as T)}
      />
      <p className="min-h-5 text-xs leading-5 text-slate-500">{current.description}</p>
    </label>
  );
}
