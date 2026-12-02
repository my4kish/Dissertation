import { createShapes, seededRandom } from './geometry';
import type { Shape } from './geometry';
import { damageLevels } from './model';
import type { DefectType, GenerationResult, GenerationSettings } from './model';

const maxAttempts = 100;
const maxSampleSide = 768;
const tint: Record<DefectType, { rgb: [number, number, number]; opacity: number }> = {
  scratch: { rgb: [255, 250, 232], opacity: 0.72 },
  crack: { rgb: [37, 28, 25], opacity: 0.82 },
  stain: { rgb: [74, 49, 32], opacity: 0.55 },
  tear: { rgb: [236, 225, 207], opacity: 1 },
};

function context2d(canvas: OffscreenCanvas) {
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Не удалось создать холст для обработки изображения.');
  return context;
}

function rasterize(
  context: OffscreenCanvasRenderingContext2D,
  shapes: Shape[],
  sampleWidth: number,
  sampleHeight: number,
) {
  const { width, height } = context.canvas;
  context.resetTransform();
  context.clearRect(0, 0, width, height);
  context.scale(width / sampleWidth, height / sampleHeight);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  for (const { points, radius } of shapes) {
    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    for (const { x, y } of points.slice(1)) context.lineTo(x, y);
    if (radius !== undefined) {
      context.lineWidth = 2 * radius;
      context.stroke();
    } else {
      context.closePath();
      context.fill();
    }
  }
  const pixels = context.getImageData(0, 0, width, height);
  let marked = 0;
  for (let index = 3; index < pixels.data.length; index += 4) {
    if (pixels.data[index] >= 128) marked++;
  }
  return { pixels, coverage: 100 * marked / (width * height) };
}

function findMask(
  fullContext: OffscreenCanvasRenderingContext2D, settings: GenerationSettings,
) {
  const { width, height } = fullContext.canvas;
  const scale = Math.min(1, maxSampleSide / Math.max(width, height));
  const sampleWidth = Math.max(1, Math.round(width * scale));
  const sampleHeight = Math.max(1, Math.round(height * scale));
  const reduced = scale < 1;
  const sampleContext = reduced
    ? context2d(new OffscreenCanvas(sampleWidth, sampleHeight))
    : fullContext;

  const random = seededRandom(settings.seed);
  const { min, max } = damageLevels[settings.level];
  const midpoint = (min + max) / 2;
  let nearest: Shape[] = [];
  let nearestDistance = Infinity;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const shapes = createShapes(sampleWidth, sampleHeight, settings, random);
    const sample = rasterize(sampleContext, shapes, sampleWidth, sampleHeight);
    const distance = Math.abs(sample.coverage - midpoint);
    if (distance < nearestDistance) {
      nearest = shapes;
      nearestDistance = distance;
    }
    if (sample.coverage >= min && sample.coverage <= max) {
      const full = reduced ? rasterize(fullContext, shapes, sampleWidth, sampleHeight) : sample;
      if (full.coverage >= min && full.coverage <= max) return full;
    }
  }

  return rasterize(fullContext, nearest, sampleWidth, sampleHeight);
}

export async function generateDefect(
  photo: ImageBitmap, settings: GenerationSettings,
): Promise<GenerationResult> {
  const { width, height } = photo;
  const maskCanvas = new OffscreenCanvas(width, height);
  const damagedCanvas = new OffscreenCanvas(width, height);
  const maskContext = context2d(maskCanvas);
  const damagedContext = context2d(damagedCanvas);
  const { pixels: mask, coverage } = findMask(maskContext, settings);
  damagedContext.drawImage(photo, 0, 0);
  const damaged = damagedContext.getImageData(0, 0, width, height);
  const { rgb, opacity } = tint[settings.type];

  for (let index = 0; index < mask.data.length; index += 4) {
    const inside = mask.data[index + 3] >= 128;
    const value = inside ? 255 : 0;
    mask.data[index] = mask.data[index + 1] = mask.data[index + 2] = value;
    mask.data[index + 3] = 255;

    if (inside) {
      for (let channel = 0; channel < 3; channel++) {
        damaged.data[index + channel] =
          damaged.data[index + channel] * (1 - opacity) + rgb[channel] * opacity;
      }
      damaged.data[index + 3] = damaged.data[index + 3] * (1 - opacity) + 255 * opacity;
    }
  }

  maskContext.putImageData(mask, 0, 0);
  damagedContext.putImageData(damaged, 0, 0);
  const [damagedPng, maskPng] = await Promise.all([
    damagedCanvas.convertToBlob({ type: 'image/png' }),
    maskCanvas.convertToBlob({ type: 'image/png' }),
  ]);
  return { damaged: damagedPng, mask: maskPng, coverage, settings };
}
