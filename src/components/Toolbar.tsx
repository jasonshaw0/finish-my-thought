import { Brush, Download, Eraser, RotateCcw, RotateCw, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { SMOOTHING_OPTIONS } from '../lib/options';
import type { DrawingTool, SmoothingMode } from '../types/app';

const swatches = ['#111827', '#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#8b5cf6', '#f472b6'];

type ToolbarProps = {
  tool: DrawingTool;
  color: string;
  size: number;
  smoothing: SmoothingMode;
  canUndo: boolean;
  canRedo: boolean;
  onToolChange: (tool: DrawingTool) => void;
  onColorChange: (color: string) => void;
  onSizeChange: (size: number) => void;
  onSmoothingChange: (mode: SmoothingMode) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onExport: () => void;
};

export function Toolbar({
  tool,
  color,
  size,
  smoothing,
  canUndo,
  canRedo,
  onToolChange,
  onColorChange,
  onSizeChange,
  onSmoothingChange,
  onUndo,
  onRedo,
  onClear,
  onExport,
}: ToolbarProps) {
  return (
    <aside className="flex w-64 shrink-0 flex-col gap-4 border-r border-slate-800 bg-slate-950/95 p-4">
      <div className="grid grid-cols-2 gap-2">
        <button
          className={toolButtonClass(tool === 'pen')}
          type="button"
          title="Pen (B)"
          onClick={() => onToolChange('pen')}
        >
          <Brush size={18} />
          Pen
        </button>
        <button
          className={toolButtonClass(tool === 'eraser')}
          type="button"
          title="Eraser (E)"
          onClick={() => onToolChange('eraser')}
        >
          <Eraser size={18} />
          Eraser
        </button>
      </div>

      <label className="space-y-2">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">Brush size</span>
        <input
          className="w-full accent-indigo-400"
          type="range"
          min={2}
          max={44}
          value={size}
          onChange={(event) => onSizeChange(Number(event.target.value))}
        />
        <span className="block text-xs text-slate-500">{size}px</span>
      </label>

      <label className="space-y-2">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">Color</span>
        <input
          className="h-10 w-full rounded-md border border-slate-700 bg-slate-900 p-1"
          type="color"
          value={color}
          onChange={(event) => onColorChange(event.target.value)}
        />
      </label>

      <div className="grid grid-cols-4 gap-2">
        {swatches.map((swatch) => (
          <button
            key={swatch}
            type="button"
            className={`h-8 rounded-md border ${color === swatch ? 'border-indigo-300' : 'border-slate-700'}`}
            style={{ backgroundColor: swatch }}
            title={`Use ${swatch}`}
            aria-label={`Use ${swatch}`}
            onClick={() => onColorChange(swatch)}
          />
        ))}
      </div>

      <label className="space-y-2">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">Smoothing</span>
        <select
          className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-400"
          value={smoothing}
          onChange={(event) => onSmoothingChange(event.target.value as SmoothingMode)}
        >
          {SMOOTHING_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <div className="mt-auto grid grid-cols-2 gap-2">
        <IconButton disabled={!canUndo} title="Undo (Ctrl+Z)" onClick={onUndo}>
          <RotateCcw size={18} />
        </IconButton>
        <IconButton disabled={!canRedo} title="Redo (Ctrl+Y)" onClick={onRedo}>
          <RotateCw size={18} />
        </IconButton>
        <IconButton title="Clear canvas" onClick={onClear}>
          <Trash2 size={18} />
        </IconButton>
        <IconButton title="Export PNG" onClick={onExport}>
          <Download size={18} />
        </IconButton>
      </div>
    </aside>
  );
}

function IconButton({
  children,
  title,
  disabled,
  onClick,
}: {
  children: ReactNode;
  title: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className="flex h-10 items-center justify-center rounded-md border border-slate-700 text-slate-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function toolButtonClass(active: boolean) {
  return `inline-flex items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium ${
    active ? 'border-indigo-300 bg-indigo-400 text-slate-950' : 'border-slate-700 text-slate-200 hover:bg-slate-800'
  }`;
}
