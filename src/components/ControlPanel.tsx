import { AI_ACTION_OPTIONS, CREATIVITY_LABELS, MEDIUM_OPTIONS, STYLE_LABELS } from '../lib/options';
import { SliderSetting } from './SliderSetting';
import type { ReactNode } from 'react';
import type { AiAction, AppMode, AppSettings, Creativity, Medium, StylePreservation } from '../types/app';

type ControlPanelProps = {
  settings: AppSettings;
  onUpdate: (patch: Partial<AppSettings>) => void;
  children?: ReactNode;
};

export function ControlPanel({ settings, onUpdate, children }: ControlPanelProps) {
  return (
    <aside className="flex w-80 shrink-0 flex-col gap-4 overflow-y-auto border-l border-slate-800 bg-slate-950/95 p-4">
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Turn controls</h2>
        {settings.mode === 'guided-continuation' ? (
          <>
            <SelectControl
              label="Medium"
              value={settings.medium}
              options={MEDIUM_OPTIONS}
              onChange={(medium) => onUpdate({ medium })}
            />
            <SelectControl
              label="AI action"
              value={settings.aiAction}
              options={AI_ACTION_OPTIONS}
              onChange={(aiAction) => onUpdate({ aiAction })}
            />
          </>
        ) : null}

        <SliderSetting
          label="Style preservation"
          value={settings.stylePreservation}
          labels={STYLE_LABELS}
          onChange={(stylePreservation: StylePreservation) => onUpdate({ stylePreservation })}
        />
        <SliderSetting
          label="Creativity"
          value={settings.creativity}
          labels={CREATIVITY_LABELS}
          onChange={(creativity: Creativity) => onUpdate({ creativity })}
        />
        <label className="flex items-center justify-between gap-3 rounded-md border border-slate-800 bg-slate-900/60 px-3 py-2 text-sm text-slate-200">
          <span>Allow one quick AI question</span>
          <input
            type="checkbox"
            className="h-4 w-4 accent-indigo-400"
            checked={settings.allowClarifyingQuestion}
            onChange={(event) => onUpdate({ allowClarifyingQuestion: event.target.checked })}
          />
        </label>
      </section>
      {children}
    </aside>
  );
}

function SelectControl<T extends AppMode | Medium | AiAction>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</span>
      <select
        className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-400"
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
