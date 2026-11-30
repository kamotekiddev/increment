import type { ExerciseLists } from "./types";

/**
 * Dumbbells only lists (dumbbell, kettlebell and bodyweight). Pending owner review (product rule 8).
 */
export const DUMBBELLS: ExerciseLists = {
  "Full body A": ["Goblet Squat", "Dumbbell Bench Press", "Bent Over Two-Dumbbell Row", "Dumbbell Shoulder Press", "Dumbbell Bicep Curl"],
  "Full body B": ["Stiff-Legged Dumbbell Deadlift", "Incline Dumbbell Press", "One-Arm Dumbbell Row", "Dumbbell Lunges", "Standing Dumbbell Triceps Extension"],
  Upper: ["Dumbbell Bench Press", "One-Arm Dumbbell Row", "Dumbbell Shoulder Press", "Dumbbell Bicep Curl", "Standing Dumbbell Triceps Extension"],
  Lower: ["Goblet Squat", "Stiff-Legged Dumbbell Deadlift", "Dumbbell Lunges", "Standing Dumbbell Calf Raise", "Single Leg Glute Bridge"],
  Push: ["Dumbbell Bench Press", "Dumbbell Shoulder Press", "Incline Dumbbell Press", "Side Lateral Raise", "Standing Dumbbell Triceps Extension"],
  Pull: ["Bent Over Two-Dumbbell Row", "One-Arm Dumbbell Row", "Reverse Flyes", "Dumbbell Bicep Curl", "Hammer Curls"],
  Legs: ["Dumbbell Squat", "Stiff-Legged Dumbbell Deadlift", "Dumbbell Rear Lunge", "Dumbbell Step Ups", "Standing Dumbbell Calf Raise"],
};
