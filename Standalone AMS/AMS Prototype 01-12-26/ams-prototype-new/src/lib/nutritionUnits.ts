// 08f Part D: metric units and timing for Nutrition. No kcal anywhere.

export const NUTRITION_FOOD_UNITS = ['g', 'kg', 'ml', 'L', 'piece'] as const;
export type NutritionFoodUnit = (typeof NUTRITION_FOOD_UNITS)[number];

export const NUTRITION_TARGET_UNITS = {
  Carbohydrate: ['g/kg/day', 'g/day'],
  Protein: ['g/kg/day', 'g/day'],
  Fat: ['g/kg/day', 'g/day'],
  Fluid: ['L/day', 'ml/kg/h', 'ml'],
  Sodium: ['mg/day', 'mg/L'],
  Caffeine: ['mg/kg', 'mg'],
  Fibre: ['g/day'],
} as const;

export type NutritionTargetKnownName = keyof typeof NUTRITION_TARGET_UNITS;
export const NUTRITION_TARGET_NAMES = [
  ...(Object.keys(NUTRITION_TARGET_UNITS) as NutritionTargetKnownName[]),
  'Other',
] as const;
export type NutritionTargetNameOption = (typeof NUTRITION_TARGET_NAMES)[number];

export const ALL_NUTRITION_TARGET_UNITS = Array.from(
  new Set(Object.values(NUTRITION_TARGET_UNITS).flat())
) as NutritionTargetUnit[];
export type NutritionTargetUnit = (typeof NUTRITION_TARGET_UNITS)[NutritionTargetKnownName][number];

export function getTargetUnitsFor(name: string): NutritionTargetUnit[] {
  return name in NUTRITION_TARGET_UNITS
    ? [...NUTRITION_TARGET_UNITS[name as NutritionTargetKnownName]]
    : ALL_NUTRITION_TARGET_UNITS;
}

/** A per-kg unit needs a body mass on record. */
export function isPerKgUnit(unit: string): boolean {
  return /\/kg/.test(unit) || unit === 'mg/kg';
}

export const MEAL_TIMING_ANCHORS = ['Before training', 'During training', 'After training'] as const;
export const MEAL_TIMING_MINUTES = [15, 30, 45, 60, 90, 120, 180] as const;

export type NutritionMealTiming =
  | { mode: 'Relative'; anchor: (typeof MEAL_TIMING_ANCHORS)[number]; minutes: (typeof MEAL_TIMING_MINUTES)[number] }
  | { mode: 'Clock'; time: string /* HH:mm, 15-min steps */ };

/** "45 min before training" / "During training (30 min)" / "07:30". */
export function formatMealTiming(t: NutritionMealTiming | undefined): string {
  if (!t) return '';
  if (t.mode === 'Clock') return t.time;
  if (t.anchor === 'During training') return `During training (every ${t.minutes} min)`;
  return `${t.minutes} min ${t.anchor === 'Before training' ? 'before' : 'after'} training`;
}

/** Every 15 minutes, 00:00 … 23:45. */
export const QUARTER_HOUR_TIMES: string[] = Array.from({ length: 96 }, (_, i) => {
  const h = String(Math.floor(i / 4)).padStart(2, '0');
  const m = String((i % 4) * 15).padStart(2, '0');
  return `${h}:${m}`;
});

function trimNumber(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));
}

/** "150 g", "0.5 L", "1 piece", "2 pieces". */
export function formatQuantity(qty: number | undefined, unit: NutritionFoodUnit | string | undefined): string {
  if (qty === undefined || !Number.isFinite(qty) || !unit) return '';
  if (unit === 'piece') return `${trimNumber(qty)} ${qty === 1 ? 'piece' : 'pieces'}`;
  return `${trimNumber(qty)} ${unit}`;
}

export function quantityStep(unit: string): number {
  if (unit === 'kg' || unit === 'L') return 0.1;
  if (unit === 'piece') return 1;
  return 5;
}

export type NutritionTargetValue =
  | { valueKind: 'Single'; value?: number; min?: undefined; max?: undefined }
  | { valueKind: 'Range'; value?: undefined; min?: number; max?: number };

/** "1.6 g/kg/day" / "5–7 g/kg/day". */
export function formatTargetValue(
  t: { valueKind: 'Single' | 'Range'; value?: number; min?: number; max?: number },
  unit: string
): string {
  if (t.valueKind === 'Range') {
    if (t.min === undefined || t.max === undefined) return '';
    return `${trimNumber(t.min)}–${trimNumber(t.max)} ${unit}`;
  }
  return t.value === undefined ? '' : `${trimNumber(t.value)} ${unit}`;
}
