import type { ExerciseCategory } from "../data/categories";
import type { ExperienceLevel } from "../data/experienceLevel";
import type { Weekday } from "../data/weekdays";

export type { ExerciseCategory, Weekday };

export interface BaseExercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  calories: number;
}

export interface CardioExercise extends BaseExercise {
  category: "cardio";
  durationMinutes: number;
  distanceKm: number;
}

export interface StrengthExercise extends BaseExercise {
  category: "strength";
  sets: number;
  reps: number;
  weightKg: number;
}

export interface FlexibilityExercise extends BaseExercise {
  category: "flexibility";
  posesCount: number;
}

export type Exercise = CardioExercise | StrengthExercise | FlexibilityExercise;

export interface RoutineEntry {
  weekday: Weekday;
  exercise: Exercise;
}

export interface WeeklyRoutine {
  name: string;
  entries: RoutineEntry[];
}

export interface UserProfile {
  id: number;
  name: string;
  age: number;
  level: ExperienceLevel;
  routine: WeeklyRoutine;
}

export interface AuthUser extends UserProfile {
  email: string;
  password: string;
}

export interface ExerciseValues {
  category: ExerciseCategory;
  exerciseName: string;
  calories: string;
  duration: string;
  distance: string;
  sets: string;
  reps: string;
  weight: string;
  posesCount: string;
}

export interface RoutineValues {
  routineName: string;
  weekday: string;
  routineExercise: string;
}

export interface SeedActivity {
  id: string;
  name: string;
  category: string;
  calories: number;
  durationMinutes?: number;
  distanceKm?: number;
  sets?: number;
  reps?: number;
  weightKg?: number;
  posesCount?: number;
}
