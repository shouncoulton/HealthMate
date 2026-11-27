import { METRICS, fromRow } from '../models/healthRecord';

export async function findByDate(db, date) {
  return fromRow(await db.getFirstAsync('SELECT * FROM health_records WHERE date = ?', [date]));
}

export async function listRecords(db, from, to) {
  const rows =
    from && to
      ? await db.getAllAsync('SELECT * FROM health_records WHERE date BETWEEN ? AND ? ORDER BY date DESC', [from, to])
      : await db.getAllAsync('SELECT * FROM health_records ORDER BY date DESC');
  return rows.map(fromRow);
}

export const createRecord = (db, r) =>
  db.runAsync('INSERT INTO health_records (date, steps, calories, water_intake) VALUES (?, ?, ?, ?)', [
    r.date, r.steps, r.calories, r.water,
  ]);

export const updateRecord = (db, id, r) =>
  db.runAsync('UPDATE health_records SET date = ?, steps = ?, calories = ?, water_intake = ? WHERE id = ?', [
    r.date, r.steps, r.calories, r.water, id,
  ]);

export const deleteRecord = (db, id) => db.runAsync('DELETE FROM health_records WHERE id = ?', [id]);

export async function setMetric(db, date, key, value) {
  const column = METRICS[key].column;
  await db.withTransactionAsync(async () => {
    const existing = await db.getFirstAsync('SELECT id FROM health_records WHERE date = ?', [date]);
    if (existing) {
      await db.runAsync(`UPDATE health_records SET ${column} = ? WHERE id = ?`, [value, existing.id]);
    } else {
      await createRecord(db, { date, steps: 0, calories: 0, water: 0, [key]: value });
    }
  });
}

export async function addToMetric(db, date, key, delta) {
  const current = await findByDate(db, date);
  await setMetric(db, date, key, Math.max(0, (current ? current[key] : 0) + delta));
}
