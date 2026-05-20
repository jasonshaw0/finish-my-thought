import { RotateCcw, Settings, Sparkles } from 'lucide-react';
import { APP_MODES } from '../lib/options';
import type { AppMode } from '../types/app';

type TopBarProps = {
  mode: AppMode;
  hasApiKey: boolean;
  isGenerating: boolean;
  canRollbackAi: boolean;
  onModeChange: (mode: AppMode) => void;
  onAiTurn: () => void;
  onRollbackAi: () => void;
  onOpenSettings: () => void;
};

export function TopBar({
  mode,
  hasApiKey,
  isGenerating,
  canRollbackAi,
  onModeChange,
  onAiTurn,
  onRollbackAi,
  onOpenSettings,
}: TopBarProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-950 px-4">
      <div className="flex min-w-0 items-center gap-4">
        <h1 className="text-base font-semibold text-slate-50">Finish My Thought</h1>
        <select
          className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-400"
          value={mode}
          onChange={(event) => onModeChange(event.target.value as AppMode)}
          aria-label="Mode"
        >
          {APP_MODES.map((appMode) => (
            <option key={appMode.value} value={appMode.value}>
              {appMode.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <button
          className="inline-flex items-center gap-2 rounded-md bg-indigo-400 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-indigo-300 disabled:cursor-not-allowed disabled:opacity-50"
          type="button"
          disabled={isGenerating}
          title={hasApiKey ? 'Let Gemini take the next drawing turn' : 'Add a Gemini API key'}
          onClick={onAiTurn}
        >
          <Sparkles size={16} />
          AI Turn
        </button>
        <button
          className="inline-flex items-center gap-2 rounded-md border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          type="button"
          disabled={!canRollbackAi || isGenerating}
          title="Rollback the most recent AI turn"
          onClick={onRollbackAi}
        >
          <RotateCcw size={16} />
          Rollback AI
        </button>
        <button
          className="rounded-md border border-slate-700 p-2 text-slate-200 hover:bg-slate-800"
          type="button"
          title="Settings"
          aria-label="Settings"
          onClick={onOpenSettings}
        >
          <Settings size={18} />
        </button>
      </div>
    </header>
  );
}
