import { Eye, EyeOff, X } from 'lucide-react';
import { useState } from 'react';
import { IMAGE_MODELS, REASONING_MODELS } from '../lib/models';
import { APP_MODES, CREATIVITY_LABELS, STYLE_LABELS } from '../lib/options';
import { ModelSelect } from './ModelSelect';
import { SliderSetting } from './SliderSetting';
import type { AppMode, AppSettings, Creativity, StylePreservation } from '../types/app';

type SettingsModalProps = {
  open: boolean;
  firstRun: boolean;
  settings: AppSettings;
  onUpdate: (patch: Partial<AppSettings>) => void;
  onClose: () => void;
};

export function SettingsModal({ open, firstRun, settings, onUpdate, onClose }: SettingsModalProps) {
  const [showKey, setShowKey] = useState(false);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6">
      <section className="max-h-full w-full max-w-3xl overflow-y-auto rounded-lg border border-slate-700 bg-slate-950 shadow-2xl shadow-black">
        <header className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-50">
              {firstRun ? 'Start Finish My Thought' : 'Settings'}
            </h2>
            <p className="mt-1 text-sm text-slate-400">Gemini runs directly from this browser on your device.</p>
          </div>
          {!firstRun ? (
            <button
              className="rounded-md border border-slate-700 p-2 text-slate-200 hover:bg-slate-800"
              type="button"
              title="Close settings"
              aria-label="Close settings"
              onClick={onClose}
            >
              <X size={18} />
            </button>
          ) : null}
        </header>

        <div className="grid gap-5 p-5 md:grid-cols-2">
          <div className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-400">Gemini API key</span>
              <span className="flex gap-2">
                <input
                  className="min-w-0 flex-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-400"
                  type={showKey ? 'text' : 'password'}
                  value={settings.apiKey}
                  placeholder="Paste your key"
                  autoComplete="off"
                  onChange={(event) => onUpdate({ apiKey: event.target.value })}
                />
                <button
                  className="rounded-md border border-slate-700 px-3 text-slate-200 hover:bg-slate-800"
                  type="button"
                  title={showKey ? 'Hide key' : 'Show key'}
                  aria-label={showKey ? 'Hide key' : 'Show key'}
                  onClick={() => setShowKey((current) => !current)}
                >
                  {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>

            <label className="flex items-center justify-between gap-3 rounded-md border border-slate-800 bg-slate-900/60 px-3 py-2 text-sm text-slate-200">
              <span>Save key locally</span>
              <input
                type="checkbox"
                className="h-4 w-4 accent-indigo-400"
                checked={settings.saveApiKeyLocally}
                onChange={(event) => onUpdate({ saveApiKeyLocally: event.target.checked })}
              />
            </label>

            <p className="rounded-md border border-amber-400/30 bg-amber-400/10 p-3 text-xs leading-5 text-amber-100">
              Because this is a browser-only prototype, your API key is used directly from this device. Do not share
              screenshots or exported settings containing secrets.
            </p>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-400">Mode</span>
              <select
                className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-400"
                value={settings.mode}
                onChange={(event) => onUpdate({ mode: event.target.value as AppMode })}
              >
                {APP_MODES.map((mode) => (
                  <option key={mode.value} value={mode.value}>
                    {mode.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="space-y-4">
            <ModelSelect
              label="Reasoning model"
              value={settings.reasoningModel}
              models={REASONING_MODELS}
              onChange={(reasoningModel) => onUpdate({ reasoningModel })}
            />
            <ModelSelect
              label="Image model"
              value={settings.imageModel}
              models={IMAGE_MODELS}
              onChange={(imageModel) => onUpdate({ imageModel })}
            />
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
          </div>
        </div>

        <footer className="flex justify-end border-t border-slate-800 px-5 py-4">
          <button
            className="rounded-md bg-indigo-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-indigo-300"
            type="button"
            onClick={onClose}
          >
            {firstRun ? 'Start drawing' : 'Done'}
          </button>
        </footer>
      </section>
    </div>
  );
}
