export const WATER_GOAL_ML = 2000;

export const METRICS = {
  steps: {
    column: 'steps',
    label: 'Steps walked',
    unit: 'steps',
    integer: true,
  },

  calories: {
    column: 'calories',
    label: 'Calories burned',
    unit: 'kcal',
    integer: false,
  },

  water: {
    column: 'water_intake',
    label: 'Water intake',
    unit: 'ml',
    integer: true,
  },
};

// Convert database row into application object
export const fromRow = (row) =>
  row
    ? {
        id: row.id,
        date: row.date,
        steps: row.steps,
        calories: row.calories,
        water: row.water_intake,
      }
    : null;

// Validate individual metric values
export function parseMetric(key, text) {
  const metric = METRICS[key];

  if (!metric) {
    return { error: 'Unknown health metric.' };
  }

  if (String(text).trim() === '') {
    return {
      error: `${metric.label} is required.`,
    };
  }

  const number = Number(text);

  if (!Number.isFinite(number)) {
    return {
      error: `${metric.label} must be a number.`,
    };
  }

  if (number < 0) {
    return {
      error: `${metric.label} cannot be negative.`,
    };
  }

  if (metric.integer && !Number.isInteger(number)) {
    return {
      error: `${metric.label} must be a whole number.`,
    };
  }

  return { value: number };
}

// Validate complete health record
export function validateRecord(input) {
  if (!input.date) {
    return { error: 'Please choose a date.' };
  }

  const values = { date: input.date };

  for (const key of Object.keys(METRICS)) {
    const result = parseMetric(key, input[key]);

    if (result.error) {
      return { error: result.error };
    }

    values[key] = result.value;
  }

  return { values };
}
