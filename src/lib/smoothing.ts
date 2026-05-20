import getStroke from 'perfect-freehand';
import { CANVAS_BACKGROUND } from './imageUtils';
import type { Stroke, StrokePoint } from '../types/app';

const smoothingConfig = {
  off: { streamline: 0.05, smoothing: 0.2, thinning: 0.05 },
  light: { streamline: 0.18, smoothing: 0.38, thinning: 0.12 },
  balanced: { streamline: 0.34, smoothing: 0.55, thinning: 0.16 },
  heavy: { streamline: 0.58, smoothing: 0.72, thinning: 0.1 },
  lazy: { streamline: 0.44, smoothing: 0.7, thinning: 0.12 },
} as const;

export function applyLazyPoint(points: StrokePoint[], next: StrokePoint): StrokePoint {
  const previous = points.at(-1);
  if (!previous) return next;

  const dx = next.x - previous.x;
  const dy = next.y - previous.y;
  const distance = Math.hypot(dx, dy);
  const lazyRadius = 18;

  if (distance <= lazyRadius) {
    return previous;
  }

  const ratio = (distance - lazyRadius) / distance;
  return {
    x: previous.x + dx * ratio,
    y: previous.y + dy * ratio,
    t: next.t,
  };
}

export function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke) {
  if (stroke.points.length === 0) return;

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = stroke.tool === 'eraser' ? CANVAS_BACKGROUND : stroke.color;
  ctx.strokeStyle = ctx.fillStyle;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (stroke.points.length < 3 || stroke.smoothing === 'off') {
    drawSimpleStroke(ctx, stroke);
    ctx.restore();
    return;
  }

  const config = smoothingConfig[stroke.smoothing];
  const outline = getStroke(
    stroke.points.map((point) => [point.x, point.y, speedPressure(stroke.points, point)]),
    {
      size: stroke.size,
      thinning: config.thinning,
      smoothing: config.smoothing,
      streamline: config.streamline,
      simulatePressure: true,
    },
  );

  const path = new Path2D();
  outline.forEach(([x, y], index) => {
    if (index === 0) path.moveTo(x, y);
    else path.lineTo(x, y);
  });
  path.closePath();
  ctx.fill(path);
  ctx.restore();
}

function drawSimpleStroke(ctx: CanvasRenderingContext2D, stroke: Stroke) {
  const [first, ...rest] = stroke.points;
  ctx.lineWidth = stroke.size;

  ctx.beginPath();
  ctx.moveTo(first.x, first.y);
  if (rest.length === 0) {
    ctx.arc(first.x, first.y, stroke.size / 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    rest.forEach((point) => ctx.lineTo(point.x, point.y));
    ctx.stroke();
  }
}

function speedPressure(points: StrokePoint[], point: StrokePoint) {
  const index = points.indexOf(point);
  const previous = points[Math.max(0, index - 1)];
  const dt = Math.max(1, point.t - previous.t);
  const distance = Math.hypot(point.x - previous.x, point.y - previous.y);
  const speed = distance / dt;
  return Math.max(0.25, Math.min(0.95, 1 - speed * 0.18));
}
