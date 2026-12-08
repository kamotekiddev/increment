import type { LoadType, Target } from "../engine";
import { formatWithUnit, type Unit } from "../units";
import { targetText } from "./cardLine";

/** Weights closer than this (kg) are the same weight, so a unit conversion's float noise never reads as a step. */
const SAME_WEIGHT_KG = 0.01;

/**
 * The live workout's target line. A weighted Target at the weight lifted last time reads "Today 62.5 kg" (`same`: shown
 * in black with no up arrow); anything else is the banner text with the arrow.
 */
export function targetLine(
  target: Target | null,
  lastTopKg: number | null,
  unit: Unit,
  loadType: LoadType,
  range: { repMin: number; repMax: number } | null,
): { text: string; same: boolean } {
  if (target && loadType !== "bodyweight" && target.weightKg > 0 && lastTopKg !== null && Math.abs(target.weightKg - lastTopKg) < SAME_WEIGHT_KG) {
    return { text: `Today ${formatWithUnit(target.weightKg, unit)}`, same: true };
  }
  return { text: bannerText(target, range, unit, loadType), same: false };
}

/**
 * The line in the Target banner. With no Target it is the first-time note. A bodyweight exercise
 * has no weight, so its Target reads as reps only.
 */
export function bannerText(
  target: Target | null,
  range: { repMin: number; repMax: number } | null,
  unit: Unit,
  loadType: LoadType,
): string {
  const bodyweight = loadType === "bodyweight";
  if (target) return `Target: ${targetText(bodyweight ? { ...target, weightKg: 0 } : target, unit)}`;
  if (bodyweight) {
    return range ? `First time on this exercise. Aim for ${range.repMin} to ${range.repMax} reps.` : "First time on this exercise. Log the reps you do.";
  }
  const forRange = range ? ` for ${range.repMin} to ${range.repMax} reps` : "";
  return `First time on this exercise. Pick a weight you can do${forRange}.`;
}
