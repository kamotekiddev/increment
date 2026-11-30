import type { ExerciseLists } from "./types";

/**
 * Full gym lists (any library equipment). Full body A and B start with the Starter plan's 4 names, in order, so the
 * default draft's plan is exactly the Starter plan.
 */
export const FULL_GYM: ExerciseLists = {
  "Full body A": ["Barbell Squat", "Barbell Bench Press - Medium Grip", "Bent Over Barbell Row", "Barbell Shoulder Press", "Cable Crunch"],
  "Full body B": ["Romanian Deadlift", "Dumbbell Bench Press", "Wide-Grip Lat Pulldown", "Leg Press", "Triceps Pushdown"],
  Upper: ["Barbell Bench Press - Medium Grip", "Wide-Grip Lat Pulldown", "Barbell Shoulder Press", "Seated Cable Rows", "Triceps Pushdown"],
  Lower: ["Barbell Squat", "Romanian Deadlift", "Leg Press", "Lying Leg Curls", "Standing Calf Raises"],
  Push: ["Barbell Bench Press - Medium Grip", "Barbell Shoulder Press", "Incline Dumbbell Press", "Side Lateral Raise", "Triceps Pushdown"],
  Pull: ["Bent Over Barbell Row", "Wide-Grip Lat Pulldown", "Seated Cable Rows", "Face Pull", "Dumbbell Bicep Curl"],
  Legs: ["Barbell Squat", "Leg Press", "Romanian Deadlift", "Leg Extensions", "Seated Calf Raise"],
};
