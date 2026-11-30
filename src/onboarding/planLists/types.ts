/** The 7 routine types the generator builds. */
export type RoutineType = "Upper" | "Lower" | "Full body A" | "Full body B" | "Push" | "Pull" | "Legs";

/**
 * One equipment level's lists: 5 seeded library exercise names per routine type, in order. The first 4 are the
 * Just starting list. Every name must be a seeded, non-custom library exercise whose equipment the level allows
 * (a test checks both).
 */
export type ExerciseLists = Readonly<Record<RoutineType, readonly string[]>>;
