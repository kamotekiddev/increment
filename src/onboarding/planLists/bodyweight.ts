import type { ExerciseLists } from "./types";

/**
 * Bodyweight only lists: library exercises with bodyweight equipment only, no weighted variants. The library has no
 * bodyweight row, lunge or calf raise, so Pull and Legs are padded (see ticket 03 Comments, owner decision pending).
 */
export const BODYWEIGHT: ExerciseLists = {
  "Full body A": ["Bodyweight Squat", "Pushups", "Pullups", "Single Leg Glute Bridge", "Crunches"],
  "Full body B": ["Butt Lift (Bridge)", "Incline Push-Up", "Chin-Up", "Dead Bug", "Hyperextensions With No Hyperextension Bench"],
  Upper: ["Pushups", "Pullups", "Dips - Triceps Version", "Chin-Up", "Bench Dips"],
  Lower: ["Bodyweight Squat", "Single Leg Glute Bridge", "Hyperextensions With No Hyperextension Bench", "Glute Ham Raise", "Butt Lift (Bridge)"],
  Push: ["Pushups", "Dips - Triceps Version", "Push-Ups With Feet Elevated", "Push-Up Wide", "Push-Ups - Close Triceps Position"],
  Pull: ["Pullups", "Chin-Up", "Hyperextensions With No Hyperextension Bench", "Dead Bug", "Reverse Crunch"],
  Legs: ["Bodyweight Squat", "Single Leg Glute Bridge", "Glute Ham Raise", "Butt Lift (Bridge)", "Hyperextensions With No Hyperextension Bench"],
};
