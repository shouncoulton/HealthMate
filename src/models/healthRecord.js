export const WATER_GOAL_ML = 2000;

export const METRICS = {
  steps: { column: 'steps', label: 'Steps walked', unit: 'steps', integer: true },
  calories: { column: 'calories', label: 'Calories burned', unit: 'kcal', integer: false },
  water: { column: 'water_intake', label: 'Water intake', unit: 'ml', integer: true },
};

export const fromRow = (row) =>
  row ? { id: row.id, date: row.date, steps: row.steps, calories: row.calories, water: row.water_intake } : null;

export function parseMetric(key, text) {
  const m = METRICS[key];
  if (String(text).trim() === '') return { error: `${m.label} is required.` };
  const n = Number(text);
  if (!Number.isFinite(n)) return { error: `${m.label} must be a number.` };
  if (n < 0) return { error: `${m.label} cannot be negative.` };
  if (m.integer && !Number.isInteger(n)) return { error: `${m.label} must be a whole number.` };
  return { value: n };
}

export function validateRecord(input) {
  if (!input.date) return { error: 'Please choose a date.' };
  const values = { date: input.date };
  for (const key of Object.keys(METRICS)) {
    const r = parseMetric(key, input[key]);
    if (r.error) return { error: r.error };
    values[key] = r.value;
  }
  return { values };
}
