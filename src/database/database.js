export const DATABASE_NAME = 'healthmate_v2.db';

export async function initDatabase(db) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS health_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL UNIQUE,
      steps INTEGER NOT NULL DEFAULT 0 CHECK (steps >= 0),
      calories REAL NOT NULL DEFAULT 0 CHECK (calories >= 0),
      water_intake INTEGER NOT NULL DEFAULT 0 CHECK (water_intake >= 0)
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}
