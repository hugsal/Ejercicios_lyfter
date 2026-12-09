import { Formik, Form, Field } from "formik";
import type { KeyboardEvent, MouseEvent } from "react";
import type { FormikErrors, FormikProps } from "formik";
import { categoryMetadata, exerciseCategories } from "../data/categories";
import type { ExerciseCategory, ExerciseValues } from "../types/domain";

function parseNumericInput(raw: string | number): number | null {
  const normalized = String(raw ?? "").trim();
  if (!normalized) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function isPositiveNumber(raw: string | number): boolean {
  const parsed = parseNumericInput(raw);
  return parsed !== null && parsed > 0;
}

function isNonNegativeNumber(raw: string | number): boolean {
  const parsed = parseNumericInput(raw);
  return parsed !== null && parsed >= 0;
}

function validateExerciseValues(
  values: ExerciseValues,
): FormikErrors<ExerciseValues> {
  const errors: FormikErrors<ExerciseValues> = {};

  if (!values.exerciseName.trim()) {
    errors.exerciseName = "Ingresa el nombre del ejercicio.";
  }
  if (!isNonNegativeNumber(values.calories)) {
    errors.calories = "Ingresa las calorías quemadas.";
  }

  switch (values.category) {
    case "cardio":
      if (!isPositiveNumber(values.duration)) {
        errors.duration = "Ingresa una duración válida.";
      }
      if (!isPositiveNumber(values.distance)) {
        errors.distance = "Ingresa una distancia válida.";
      }
      break;
    case "strength":
      if (!isPositiveNumber(values.sets)) {
        errors.sets = "Ingresa la cantidad de series.";
      }
      if (!isPositiveNumber(values.reps)) {
        errors.reps = "Ingresa la cantidad de repeticiones.";
      }
      if (!isNonNegativeNumber(values.weight)) {
        errors.weight = "Ingresa un peso válido.";
      }
      break;
    case "flexibility":
      if (!isPositiveNumber(values.posesCount)) {
        errors.posesCount = "Ingresa la cantidad de poses.";
      }
      break;
  }

  return errors;
}

function ExerciseModal({
  setIsExerciseModalOpen,
  handleBackdropKeyDown,
  handleExerciseSubmit,
}: {
  setIsExerciseModalOpen: (value: boolean) => void;
  handleBackdropKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  handleExerciseSubmit: (values: ExerciseValues) => void;
}) {
  return (
    <div
      className="modal-backdrop"
      onClick={(event: MouseEvent<HTMLDivElement>): void => {
        if (event.target === event.currentTarget) {
          setIsExerciseModalOpen(false);
        }
      }}
      onKeyDown={handleBackdropKeyDown}
    >
      <section
        className="panel exercise-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="exercise-form-title"
      >
        <div className="section-heading">
          <div>
            <p className="eyebrow">NUEVA ACTIVIDAD</p>
            <h2 id="exercise-form-title">Registrar ejercicio</h2>
          </div>
          <button
            className="modal-close"
            type="button"
            aria-label="Cerrar"
            onClick={(): void => setIsExerciseModalOpen(false)}
          >
            ×
          </button>
        </div>
        <Formik<ExerciseValues>
          initialValues={{
            category: "cardio",
            exerciseName: "",
            calories: "",
            duration: "",
            distance: "",
            sets: "",
            reps: "",
            weight: "",
            posesCount: "",
          }}
          validate={validateExerciseValues}
          onSubmit={handleExerciseSubmit}
        >
          {({
            values,
            errors,
            isValid,
            submitCount,
          }: FormikProps<ExerciseValues>) => (
            <Form className="input-form">
              <div className="form-row">
                <label>
                  Categoría
                  <Field as="select" name="category" required>
                    {exerciseCategories.map((category: ExerciseCategory) => (
                      <option key={category} value={category}>
                        {categoryMetadata[category].icon}{" "}
                        {categoryMetadata[category].label}
                      </option>
                    ))}
                  </Field>
                </label>
                <label>
                  Nombre del ejercicio
                  <Field
                    type="text"
                    name="exerciseName"
                    placeholder={
                      values.category === "cardio"
                        ? "Ej. Running"
                        : values.category === "strength"
                          ? "Ej. Bench Press"
                          : "Ej. Yoga Flow"
                    }
                    required
                    autoFocus
                  />
                </label>
              </div>

              {values.category === "cardio" && (
                <div className="form-row">
                  <label>
                    Duración
                    <span className="input-with-unit">
                      <Field
                        type="number"
                        name="duration"
                        min="1"
                        step="1"
                        placeholder="45"
                        required
                      />
                      <span>min</span>
                    </span>
                  </label>
                  <label>
                    Distancia
                    <span className="input-with-unit">
                      <Field
                        type="number"
                        name="distance"
                        min="0.1"
                        step="0.1"
                        placeholder="5.2"
                        required
                      />
                      <span>km</span>
                    </span>
                  </label>
                </div>
              )}

              {values.category === "strength" && (
                <div className="form-row-three">
                  <label>
                    Series
                    <Field
                      type="number"
                      name="sets"
                      min="1"
                      step="1"
                      placeholder="4"
                      required
                    />
                  </label>
                  <label>
                    Repeticiones
                    <Field
                      type="number"
                      name="reps"
                      min="1"
                      step="1"
                      placeholder="10"
                      required
                    />
                  </label>
                  <label>
                    Peso
                    <span className="input-with-unit">
                      <Field
                        type="number"
                        name="weight"
                        min="0"
                        step="0.5"
                        placeholder="60"
                        required
                      />
                      <span>kg</span>
                    </span>
                  </label>
                </div>
              )}

              {values.category === "flexibility" && (
                <label>
                  Cantidad de poses
                  <span className="input-with-unit">
                    <Field
                      type="number"
                      name="posesCount"
                      min="1"
                      step="1"
                      placeholder="12"
                      required
                    />
                    <span>poses</span>
                  </span>
                </label>
              )}

              <label>
                Calorías
                <span className="input-with-unit">
                  <Field
                    type="number"
                    name="calories"
                    min="0"
                    step="1"
                    placeholder="300"
                    required
                  />
                  <span>kcal</span>
                </span>
              </label>

              {submitCount > 0 && !isValid && (
                <p className="error-message">
                  {Object.values(errors)[0] ??
                    "Revisa los datos del ejercicio antes de guardarlo."}
                </p>
              )}
              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={(): void => setIsExerciseModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="primary-button">
                  Guardar ejercicio
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </section>
    </div>
  );
}

export default ExerciseModal;
