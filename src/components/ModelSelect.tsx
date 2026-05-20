import type { ModelOption } from '../types/app';

type ModelSelectProps = {
  label: string;
  value: string;
  models: ModelOption[];
  onChange: (value: string) => void;
};

export function ModelSelect({ label, value, models, onChange }: ModelSelectProps) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</span>
      <select
        className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-indigo-400"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {models.map((model) => (
          <option key={model.id} value={model.id}>
            {model.label} · {model.status}
          </option>
        ))}
      </select>
      <p className="text-xs leading-5 text-slate-500">{models.find((model) => model.id === value)?.role}</p>
    </label>
  );
}
