export async function getSetting(db, key, fallback) {
  const row = await db.getFirstAsync(
    'SELECT value FROM settings WHERE key = ?',
    [key]
  );

  return row ? row.value : fallback;
}

export const setSetting = (db, key, value) =>
  db.runAsync(
    `INSERT INTO settings (key, value)
     VALUES (?, ?)
     ON CONFLICT(key)
     DO UPDATE SET value = excluded.value`,
    [key, String(value)]
  );
