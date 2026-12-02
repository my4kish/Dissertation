export const defectTypes = [
  { id: 'scratch', label: 'Царапины' },
  { id: 'crack', label: 'Трещины' },
  { id: 'stain', label: 'Пятна' },
  { id: 'tear', label: 'Разрывы по краям' },
] as const;

export const damageLevels = [
  { label: 'Низкий', min: 0.35, max: 0.75 },
  { label: 'Средний', min: 1, max: 2 },
  { label: 'Высокий', min: 2.4, max: 4 },
] as const;

export type DefectType = (typeof defectTypes)[number]['id'];
export type DamageLevel = 0 | 1 | 2;

export interface GenerationSettings {
  type: DefectType;
  level: DamageLevel;
  seed: number;
}

export interface GenerationResult {
  damaged: Blob;
  mask: Blob;
  coverage: number;
  settings: GenerationSettings;
}

export interface GenerationRequest {
  photo: File;
  settings: GenerationSettings;
}

export type GenerationResponse = { result: GenerationResult } | { error: string };

export const defaultSeed = 20261126;
export const maxSeed = 0xffffffff;

const percentNumber = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatArea(area: number) {
  return `${percentNumber.format(area)} %`;
}

export function formatRange(level: DamageLevel) {
  const { min, max } = damageLevels[level];
  return `${percentNumber.format(min)}–${formatArea(max)}`;
}
