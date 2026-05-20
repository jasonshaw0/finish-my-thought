export const CANVAS_SIZE = 1024;
export const CANVAS_BACKGROUND = '#fbf7ed';

export function dataUrlToBase64(dataUrl: string): string {
  return dataUrl.split(',')[1] ?? dataUrl;
}

export function createBlankCanvas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = CANVAS_BACKGROUND;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
}

export function canvasToPngDataUrl(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL('image/png');
}

export async function drawImageDataUrl(canvas: HTMLCanvasElement, dataUrl: string) {
  const image = await loadImage(dataUrl);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  ctx.restore();
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not decode image result.'));
    image.src = src;
  });
}

export function downloadPng(canvas: HTMLCanvasElement) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const link = document.createElement('a');
  link.download = `finish-my-thought-${timestamp}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function isCanvasBlank(canvas: HTMLCanvasElement): boolean {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return true;

  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const expected = hexToRgb(CANVAS_BACKGROUND);
  const tolerance = 8;

  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const a = pixels[i + 3];
    if (a !== 255) return false;
    if (
      Math.abs(r - expected.r) > tolerance ||
      Math.abs(g - expected.g) > tolerance ||
      Math.abs(b - expected.b) > tolerance
    ) {
      return false;
    }
  }

  return true;
}

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '');
  const value = Number.parseInt(clean, 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}
