import type { ExerciseLists } from "./types";

/**
 * Home gym with a barbell lists (barbell, ez bar, dumbbell, kettlebell and bodyweight; no machines or cables).
 * Pending owner review (product rule 8).
 */
export const HOME_BARBELL: ExerciseLists = {
  "Full body A": ["Barbell Squat", "Barbell Bench Press - Medium Grip", "Bent Over Barbell Row", "Barbell Shoulder Press", "Barbell Curl"],
  "Full body B": ["Romanian Deadlift", "Incline Dumbbell Press", "One-Arm Dumbbell Row", "Goblet Squat", "EZ-Bar Skullcrusher"],
  Upper: ["Barbell Bench Press - Medium Grip", "Bent Over Barbell Row", "Barbell Shoulder Press", "Barbell Curl", "EZ-Bar Skullcrusher"],
  Lower: ["Barbell Squat", "Romanian Deadlift", "Barbell Hip Thrust", "Barbell Lunge", "Standing Barbell Calf Raise"],
  Push: ["Barbell Bench Press - Medium Grip", "Barbell Shoulder Press", "Incline Dumbbell Press", "Side Lateral Raise", "EZ-Bar Skullcrusher"],
  Pull: ["Bent Over Barbell Row", "One-Arm Dumbbell Row", "Reverse Flyes", "Barbell Curl", "Hammer Curls"],
  Legs: ["Barbell Squat", "Romanian Deadlift", "Barbell Walking Lunge", "Standing Barbell Calf Raise", "Barbell Glute Bridge"],
};
