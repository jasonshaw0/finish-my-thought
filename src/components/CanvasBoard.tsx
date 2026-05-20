import { useEffect } from 'react';
import type { PointerEvent, RefObject } from 'react';
import type { DrawingTool, SmoothingMode } from '../types/app';

type CanvasBoardProps = {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  tool: DrawingTool;
  color: string;
  size: number;
  smoothing: SmoothingMode;
  isGenerating: boolean;
  onInitialize: () => void;
  onPointerDown: (
    event: PointerEvent<HTMLCanvasElement>,
    tool: DrawingTool,
    color: string,
    size: number,
    smoothing: SmoothingMode,
  ) => void;
  onPointerMove: (event: PointerEvent<HTMLCanvasElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLCanvasElement>) => void;
};

export function CanvasBoard({
  canvasRef,
  tool,
  color,
  size,
  smoothing,
  isGenerating,
  onInitialize,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: CanvasBoardProps) {
  useEffect(() => {
    onInitialize();
  }, [onInitialize]);

  return (
    <main className="flex min-w-0 flex-1 items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top,#1e293b_0,#080b12_45%,#05070b_100%)] p-5">
      <div className="flex h-full w-full items-center justify-center">
        <canvas
          ref={canvasRef}
          className={`aspect-square max-h-full max-w-full rounded-md border border-slate-700 bg-[#fbf7ed] shadow-2xl shadow-black/50 ${
            isGenerating ? 'cursor-progress' : tool === 'eraser' ? 'cursor-cell' : 'cursor-crosshair'
          }`}
          style={{ touchAction: 'none' }}
          aria-label="Drawing canvas"
          onContextMenu={(event) => event.preventDefault()}
          onPointerDown={(event) => {
            if (!isGenerating && event.button === 0) onPointerDown(event, tool, color, size, smoothing);
          }}
          onPointerMove={(event) => {
            if (!isGenerating) onPointerMove(event);
          }}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={(event) => {
            if (event.buttons === 1) onPointerUp(event);
          }}
        />
      </div>
    </main>
  );
}
