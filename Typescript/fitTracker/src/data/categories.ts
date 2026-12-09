export const exerciseCategories = [
  "cardio",
  "strength",
  "flexibility",
] as const;

export type ExerciseCategory = (typeof exerciseCategories)[number];

export interface CategoryMetadata {
  label: string;
  icon: string;
}

export const categoryMetadata: Record<ExerciseCategory, CategoryMetadata> = {
  cardio: { label: "Cardio", icon: "🏃" },
  strength: { label: "Fuerza", icon: "💪" },
  flexibility: { label: "Flexibilidad", icon: "🧘" },
};
