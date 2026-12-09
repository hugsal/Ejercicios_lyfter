import { exerciseCategories } from "../data/categories";
import type {
  CardioExercise,
  Exercise,
  ExerciseCategory,
  RoutineEntry,
  WeeklyRoutine,
  Weekday,
} from "../types/domain";

export interface RoutineCaloriesSummary {
  totalCalories: number;
  trainedDaysCount: number;
  averageCaloriesPerDay: number;
}

export interface HighestCalorieDay {
  weekday: Weekday;
  calories: number;
}

export interface CategoryGroupSummary {
  category: ExerciseCategory;
  exercises: Exercise[];
  totalCalories: number;
  totalDurationMinutes: number;
}

function groupCaloriesByWeekday(routine: WeeklyRoutine): Map<Weekday, number> {
  const caloriesByDay = new Map<Weekday, number>();

  for (const entry of routine.entries) {
    const entryCalories = calculateExerciseCalories(entry.exercise);
    caloriesByDay.set(
      entry.weekday,
      (caloriesByDay.get(entry.weekday) ?? 0) + entryCalories,
    );
  }

  return caloriesByDay;
}

/**
 * Returns total calories burned in a single exercise.
 */
export function calculateExerciseCalories(exercise: Exercise): number {
  return exercise.calories;
}

/**
 * Sums total calories across a list of exercises.
 */
export function calculateTotalCalories(exercises: Exercise[]): number {
  return exercises.reduce(
    (total: number, exercise: Exercise): number =>
      total + calculateExerciseCalories(exercise),
    0,
  );
}

/**
 * Finds the cardio exercise with the longest duration, or null if none exists.
 */
export function findLongestExercise(
  exercises: Exercise[],
): CardioExercise | null {
  return exercises.reduce<CardioExercise | null>(
    (longest: CardioExercise | null, exercise: Exercise): CardioExercise | null => {
      if (exercise.category !== "cardio") return longest;
      if (!longest || exercise.durationMinutes > longest.durationMinutes) {
        return exercise;
      }
      return longest;
    },
    null,
  );
}

/**
 * Finds the exercise that burns the most total calories, or null if empty.
 */
export function findMostCaloriesExercise(
  exercises: Exercise[],
): Exercise | null {
  return exercises.reduce<Exercise | null>(
    (highest: Exercise | null, exercise: Exercise): Exercise =>
      !highest ||
      calculateExerciseCalories(exercise) > calculateExerciseCalories(highest)
        ? exercise
        : highest,
    null,
  );
}

export function calculatePace(
  distanceKm: number,
  durationMinutes: number,
): number {
  if (distanceKm <= 0) return 0;
  return durationMinutes / distanceKm;
}

/**
 * Groups exercises by category in canonical order with per-category totals.
 */
export function groupExercisesByCategory(
  exercises: Exercise[],
): CategoryGroupSummary[] {
  const grouped = new Map<ExerciseCategory, Exercise[]>();

  for (const exercise of exercises) {
    const list = grouped.get(exercise.category) ?? [];
    list.push(exercise);
    grouped.set(exercise.category, list);
  }

  const summaries: CategoryGroupSummary[] = [];
  for (const category of exerciseCategories) {
    const categoryExercises = grouped.get(category);
    if (!categoryExercises || categoryExercises.length === 0) continue;

    const totalCalories = calculateTotalCalories(categoryExercises);
    const totalDurationMinutes = categoryExercises.reduce(
      (minutes: number, item: Exercise): number =>
        item.category === "cardio" ? minutes + item.durationMinutes : minutes,
      0,
    );

    summaries.push({
      category,
      exercises: categoryExercises,
      totalCalories,
      totalDurationMinutes,
    });
  }

  return summaries;
}

/**
 * Sums the calories burned across all entries in a weekly routine.
 */
export function calculateRoutineTotalCalories(routine: WeeklyRoutine): number {
  return routine.entries.reduce(
    (total: number, entry: RoutineEntry): number =>
      total + calculateExerciseCalories(entry.exercise),
    0,
  );
}

/**
 * Calculates routine calories grouped by unique weekday so multiple entries
 * on the same day are summed into that day rather than counted as extra days.
 */
export function calculateRoutineCaloriesSummary(
  routine: WeeklyRoutine,
): RoutineCaloriesSummary {
  const caloriesByDay = groupCaloriesByWeekday(routine);
  const trainedDaysCount = caloriesByDay.size;

  if (trainedDaysCount === 0) {
    return {
      totalCalories: 0,
      trainedDaysCount: 0,
      averageCaloriesPerDay: 0,
    };
  }

  const totalCalories = calculateRoutineTotalCalories(routine);

  return {
    totalCalories,
    trainedDaysCount,
    averageCaloriesPerDay: totalCalories / trainedDaysCount,
  };
}

/**
 * Finds the weekday with the highest total calories burned in a routine,
 * summing multiple entries on the same day, or null if the routine is empty.
 */
export function findHighestCalorieDay(
  routine: WeeklyRoutine,
): HighestCalorieDay | null {
  const caloriesByDay = groupCaloriesByWeekday(routine);
  if (caloriesByDay.size === 0) return null;

  let highestDay: HighestCalorieDay | null = null;
  for (const [weekday, calories] of caloriesByDay) {
    if (!highestDay || calories > highestDay.calories) {
      highestDay = { weekday, calories };
    }
  }

  return highestDay;
}

/**
 * Returns an exercise's share of total calories as a rounded percentage,
 * safely returning 0 when totalCalories is 0 or negative.
 */
export function calculateCaloriesPercentage(
  exerciseCalories: number,
  totalCalories: number,
): number {
  if (totalCalories <= 0) return 0;
  return Math.round((exerciseCalories / totalCalories) * 100);
}

export function formatTime(durationMinutes: number): string {
  const hours = Math.floor(durationMinutes / 60);
  const minutes = Math.floor(durationMinutes % 60);
  return `${hours}h ${minutes}min`;
}
