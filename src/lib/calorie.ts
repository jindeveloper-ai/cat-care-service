export interface CalorieInput {
  currentWeightKg: number | null | undefined;
  targetWeightKg?: number | null;
  neutered?: boolean;
}

export function calculateRer(weightKg: number | null | undefined): number | null {
  if (weightKg == null || Number.isNaN(weightKg) || weightKg <= 0) return null;
  return Math.round(70 * Math.pow(weightKg, 0.75));
}

/**
 * Calculates daily recommended kcal using RER = 70 * weight^0.75 (FR-CAT-001).
 * Uses 0.8 factor for weight loss, 1.2 for neutered maintenance, 1.4 otherwise.
 */
export function calculateRecommendedKcal({
  currentWeightKg,
  targetWeightKg,
  neutered = true,
}: CalorieInput): number | null {
  if (currentWeightKg == null || currentWeightKg <= 0) return null;
  const rer = 70 * Math.pow(currentWeightKg, 0.75);
  const isWeightLoss = targetWeightKg != null && currentWeightKg > targetWeightKg;
  const factor = isWeightLoss ? 0.8 : neutered ? 1.2 : 1.4;
  return Math.round(rer * factor);
}

export function calculateGoalProgress(
  initialWeightKg: number,
  currentWeightKg: number,
  targetWeightKg: number,
): number {
  const totalDelta = initialWeightKg - targetWeightKg;
  if (totalDelta <= 0) return 100;
  const achieved = initialWeightKg - currentWeightKg;
  return Math.max(0, Math.min(100, Math.round((achieved / totalDelta) * 100)));
}
