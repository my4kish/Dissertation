import { damageLevels } from './model';
import type { GenerationSettings } from './model';

interface Point {
  x: number;
  y: number;
}

export type Shape =
  | { points: Point[]; radius: number }
  | { points: Point[]; radius?: never };

type Random = () => number;
const fullTurn = 2 * Math.PI;

export function seededRandom(seed: number): Random {
  let state = seed;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x100000000;
  };
}

function between(random: Random, min: number, max: number) {
  return min + (max - min) * random();
}

function walk(
  start: Point, angle: number, length: number, segments: number, turn: number, random: Random,
) {
  const points = [start];
  for (let index = 0; index < segments; index++) {
    const last = points[index];
    points.push({
      x: last.x + Math.cos(angle) * length / segments,
      y: last.y + Math.sin(angle) * length / segments,
    });
    angle += between(random, -turn, turn);
  }
  return points;
}

function irregularPolygon(center: Point, radius: number, random: Random): Shape {
  const rotation = random() * fullTurn;
  const points = Array.from({ length: 24 }, (_, index) => {
    const angle = rotation + index * fullTurn / 24;
    const distance = radius * between(random, 0.72, 1.28);
    return {
      x: center.x + Math.cos(angle) * distance,
      y: center.y + Math.sin(angle) * distance,
    };
  });
  return { points };
}

export function createShapes(
  width: number, height: number, settings: GenerationSettings, random: Random,
): Shape[] {
  const { type, level } = settings;
  const { min, max } = damageLevels[level];
  const scale = Math.sqrt(width * height) / 512;
  const targetPixels = width * height * (min + max) / 200;

  switch (type) {
    case 'scratch':
      return Array.from({ length: [5, 8, 11][level] }, () => ({
        points: walk(
          { x: random() * width, y: random() * height },
          random() * fullTurn,
          between(random, 55, 150) * scale,
          5,
          0.18,
          random,
        ),
        radius: (level + 1) * scale,
      }));
    case 'crack':
      return Array.from({ length: [3, 5, 7][level] }, () => {
        const direction = random() * fullTurn;
        const points = walk(
          { x: random() * width, y: random() * height },
          direction,
          between(random, 70, 145) * scale,
          6,
          0.55,
          random,
        );
        const radius = (level + 1) * scale;
        const branches = [2, 4].map((index, side) => {
          const previous = points[index - 1];
          const start = points[index];
          const tangent = Math.atan2(start.y - previous.y, start.x - previous.x);
          return {
            points: walk(
              start,
              tangent + (side === 0 ? -1 : 1) * between(random, 0.55, 1.35),
              between(random, 28, 57) * scale,
              3,
              0.45,
              random,
            ),
            radius: radius * 0.72,
          };
        });
        return [{ points, radius }, ...branches];
      }).flat();
    case 'stain': {
      const count = [3, 4, 6][level];
      const radius = Math.sqrt(targetPixels / (Math.PI * count));
      const marginX = Math.min(radius, width / 2);
      const marginY = Math.min(radius, height / 2);
      return Array.from({ length: count }, () => irregularPolygon({
        x: between(random, marginX, width - marginX),
        y: between(random, marginY, height - marginY),
      }, radius * between(random, 0.72, 1.28), random));
    }
    case 'tear': {
      const side = Math.floor(random() * 4);
      const position = random();
      const centers = [
        { x: position * width, y: 0 },
        { x: width, y: position * height },
        { x: position * width, y: height },
        { x: 0, y: position * height },
      ];
      const radius = Math.sqrt(2 * targetPixels / Math.PI) * between(random, 0.72, 1.28);
      return [irregularPolygon(centers[side], radius, random)];
    }
  }
}
