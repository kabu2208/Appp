import * as SQLite from 'expo-sqlite';

import { DATABASE_NAME, getCurrentSchemaVersion, runMigrations } from './schema';

let dbInstance: SQLite.SQLiteDatabase | null = null;
let initPromise: Promise<SQLite.SQLiteDatabase> | null = null;

/**
 * Returns the shared SQLite database connection, opening it and applying
 * any pending schema migrations on first call.
 */
export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }

  if (!initPromise) {
    initPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      await runMigrations(db);
      dbInstance = db;
      return db;
    })().catch((error) => {
      initPromise = null;
      throw error;
    });
  }

  return initPromise;
}

export async function getDatabaseSchemaVersion(): Promise<number> {
  const db = await getDatabase();
  return getCurrentSchemaVersion(db);
}

export async function closeDatabase(): Promise<void> {
  if (dbInstance) {
    await dbInstance.closeAsync();
    dbInstance = null;
    initPromise = null;
  }
}

export function nowIso(): string {
  return new Date().toISOString();
}
