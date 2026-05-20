import type { GenerationStage } from '../types/app';

type StatusPanelProps = {
  stage: GenerationStage;
  progress: number;
  status: string;
  error: string | null;
  isGenerating: boolean;
  onCancel: () => void;
};

export function StatusPanel({ stage, progress, status, error, isGenerating, onCancel }: StatusPanelProps) {
  return (
    <section className="rounded-md border border-slate-800 bg-slate-950/80 p-3">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">AI Turn</h2>
        {isGenerating ? (
          <button
            className="rounded-md border border-rose-400/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/10"
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>
        ) : null}
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-indigo-400 transition-all"
          style={{ width: `${progress}%` }}
          aria-label={`Approximate progress ${progress}%`}
        />
      </div>
      <p className={`mt-2 text-sm leading-5 ${stage === 'error' ? 'text-rose-200' : 'text-slate-300'}`}>{status}</p>
      {error ? <p className="mt-2 text-xs leading-5 text-rose-300">{error}</p> : null}
    </section>
  );
}
