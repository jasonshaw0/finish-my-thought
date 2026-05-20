import { useCallback, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { applyLazyPoint, drawStroke } from '../lib/smoothing';
import {
  CANVAS_SIZE,
  canvasToPngDataUrl,
  createBlankCanvas,
  downloadPng,
  drawImageDataUrl,
  isCanvasBlank,
} from '../lib/imageUtils';
import type { DrawingTool, SmoothingMode, Stroke, StrokePoint } from '../types/app';

export function useCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const baseImageDataRef = useRef<ImageData | null>(null);
  const activeStrokeRef = useRef<Stroke | null>(null);
  const historyRef = useRef<string[]>([]);
  const historyIndexRef = useRef(-1);
  const strokesRef = useRef<Stroke[]>([]);
  const beforeAiTurnRef = useRef<string | null>(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [canRollbackAi, setCanRollbackAi] = useState(false);

  const syncHistoryFlags = useCallback(() => {
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  }, []);

  const pushHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const snapshot = canvasToPngDataUrl(canvas);
    historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1);
    historyRef.current.push(snapshot);
    historyIndexRef.current = historyRef.current.length - 1;
    syncHistoryFlags();
  }, [syncHistoryFlags]);

  const initializeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || historyRef.current.length > 0) return;

    canvas.width = CANVAS_SIZE;
    canvas.height = CANVAS_SIZE;
    createBlankCanvas(canvas);
    pushHistory();
  }, [pushHistory]);

  const getCanvasPoint = useCallback((event: PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
      t: performance.now(),
    };
  }, []);

  const startDrawing = useCallback(
    (
      event: PointerEvent<HTMLCanvasElement>,
      tool: DrawingTool,
      color: string,
      size: number,
      smoothing: SmoothingMode,
    ) => {
      const canvas = event.currentTarget;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      event.currentTarget.setPointerCapture(event.pointerId);
      const firstPoint = getCanvasPoint(event);
      baseImageDataRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
      activeStrokeRef.current = {
        id: crypto.randomUUID(),
        tool,
        color,
        size,
        smoothing,
        points: [firstPoint],
      };
      setIsDrawing(true);
      drawStroke(ctx, activeStrokeRef.current);
    },
    [getCanvasPoint],
  );

  const continueDrawing = useCallback(
    (event: PointerEvent<HTMLCanvasElement>) => {
      const canvas = event.currentTarget;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const stroke = activeStrokeRef.current;
      const baseImageData = baseImageDataRef.current;
      if (!ctx || !stroke || !baseImageData) return;

      const rawPoint = getCanvasPoint(event);
      const nextPoint = stroke.smoothing === 'lazy' ? applyLazyPoint(stroke.points, rawPoint) : rawPoint;
      const lastPoint = stroke.points.at(-1);
      if (lastPoint && lastPoint.x === nextPoint.x && lastPoint.y === nextPoint.y) return;

      stroke.points.push(nextPoint);
      ctx.putImageData(baseImageData, 0, 0);
      drawStroke(ctx, stroke);
    },
    [getCanvasPoint],
  );

  const endDrawing = useCallback((event?: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    const stroke = activeStrokeRef.current;
    const baseImageData = baseImageDataRef.current;
    if (!canvas || !ctx || !stroke || !baseImageData) {
      setIsDrawing(false);
      return;
    }

    event?.currentTarget.releasePointerCapture(event.pointerId);
    ctx.putImageData(baseImageData, 0, 0);
    drawStroke(ctx, stroke);
    strokesRef.current.push(stroke);
    activeStrokeRef.current = null;
    baseImageDataRef.current = null;
    setIsDrawing(false);
    pushHistory();
  }, [pushHistory]);

  const restoreHistory = useCallback(
    async (index: number) => {
      const canvas = canvasRef.current;
      const snapshot = historyRef.current[index];
      if (!canvas || !snapshot) return;
      await drawImageDataUrl(canvas, snapshot);
      historyIndexRef.current = index;
      syncHistoryFlags();
    },
    [syncHistoryFlags],
  );

  const undo = useCallback(() => {
    if (historyIndexRef.current <= 0) return;
    void restoreHistory(historyIndexRef.current - 1);
  }, [restoreHistory]);

  const redo = useCallback(() => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    void restoreHistory(historyIndexRef.current + 1);
  }, [restoreHistory]);

  const clear = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    createBlankCanvas(canvas);
    strokesRef.current = [];
    beforeAiTurnRef.current = null;
    setCanRollbackAi(false);
    pushHistory();
  }, [pushHistory]);

  const exportPng = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) downloadPng(canvas);
  }, []);

  const capture = useCallback(() => {
    const canvas = canvasRef.current;
    return canvas ? canvasToPngDataUrl(canvas) : '';
  }, []);

  const getMetadata = useCallback(() => {
    const canvas = canvasRef.current;
    return {
      isBlank: canvas ? isCanvasBlank(canvas) : true,
      width: canvas?.width ?? CANVAS_SIZE,
      height: canvas?.height ?? CANVAS_SIZE,
    };
  }, []);

  const saveBeforeAiTurn = useCallback(() => {
    beforeAiTurnRef.current = capture();
    setCanRollbackAi(false);
  }, [capture]);

  const commitAiImage = useCallback(
    async (dataUrl: string) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      await drawImageDataUrl(canvas, dataUrl);
      pushHistory();
      setCanRollbackAi(Boolean(beforeAiTurnRef.current));
    },
    [pushHistory],
  );

  const rollbackAi = useCallback(async () => {
    const canvas = canvasRef.current;
    const snapshot = beforeAiTurnRef.current;
    if (!canvas || !snapshot) return;
    await drawImageDataUrl(canvas, snapshot);
    pushHistory();
    beforeAiTurnRef.current = null;
    setCanRollbackAi(false);
  }, [pushHistory]);

  return {
    canvasRef,
    isDrawing,
    canUndo,
    canRedo,
    canRollbackAi,
    initializeCanvas,
    startDrawing,
    continueDrawing,
    endDrawing,
    undo,
    redo,
    clear,
    exportPng,
    capture,
    getMetadata,
    saveBeforeAiTurn,
    commitAiImage,
    rollbackAi,
  };
}
