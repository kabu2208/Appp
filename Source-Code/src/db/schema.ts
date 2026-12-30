import type { SQLiteDatabase } from 'expo-sqlite';

export type Migration = {
  version: number;
  name: string;
  up: (db: SQLiteDatabase) => Promise<void>;
};

export const DATABASE_NAME = 'slate_signal.db';

/**
 * Increment this version and append a new entry to `MIGRATIONS`
 * whenever changing the SQLite schema.
 */
export const SCHEMA_VERSION = 7;

export const MIGRATIONS: readonly Migration[] = [
  {
    version: 1,
    name: 'initial_schema',
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS rooms (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          floor TEXT,
          notes TEXT,
          status TEXT NOT NULL DEFAULT 'safe' CHECK (status IN ('safe', 'inspect', 'damaged')),
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS damages (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          room_id INTEGER,
          title TEXT NOT NULL,
          description TEXT,
          severity TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
          status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (room_id) REFERENCES rooms (id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS photos (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          room_id INTEGER,
          damage_id INTEGER,
          uri TEXT NOT NULL,
          caption TEXT,
          taken_at TEXT NOT NULL DEFAULT (datetime('now')),
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (room_id) REFERENCES rooms (id) ON DELETE SET NULL,
          FOREIGN KEY (damage_id) REFERENCES damages (id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS updates (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          room_id INTEGER,
          damage_id INTEGER,
          category TEXT NOT NULL DEFAULT 'note' CHECK (category IN ('note', 'status', 'alert', 'safety')),
          message TEXT NOT NULL,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (room_id) REFERENCES rooms (id) ON DELETE SET NULL,
          FOREIGN KEY (damage_id) REFERENCES damages (id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS checklist_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          room_id INTEGER,
          title TEXT NOT NULL,
          is_completed INTEGER NOT NULL DEFAULT 0 CHECK (is_completed IN (0, 1)),
          sort_order INTEGER NOT NULL DEFAULT 0,
          completed_at TEXT,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (room_id) REFERENCES rooms (id) ON DELETE SET NULL
        );

        CREATE INDEX IF NOT EXISTS idx_damages_room_id ON damages (room_id);
        CREATE INDEX IF NOT EXISTS idx_damages_status ON damages (status);
        CREATE INDEX IF NOT EXISTS idx_photos_room_id ON photos (room_id);
        CREATE INDEX IF NOT EXISTS idx_photos_damage_id ON photos (damage_id);
        CREATE INDEX IF NOT EXISTS idx_updates_room_id ON updates (room_id);
        CREATE INDEX IF NOT EXISTS idx_updates_damage_id ON updates (damage_id);
        CREATE INDEX IF NOT EXISTS idx_checklist_room_id ON checklist_items (room_id);
        CREATE INDEX IF NOT EXISTS idx_checklist_sort_order ON checklist_items (sort_order);
      `);
    },
  },
  {
    version: 2,
    name: 'checklist_expiry_and_reminders',
    up: async (db) => {
      await db.execAsync(`
        ALTER TABLE checklist_items ADD COLUMN expiry_date TEXT;
        ALTER TABLE checklist_items ADD COLUMN reminder_id TEXT;
        ALTER TABLE checklist_items ADD COLUMN reminder_days_before INTEGER;
      `);
    },
  },
  {
    version: 3,
    name: 'photo_location_and_sha256',
    up: async (db) => {
      await db.execAsync(`
        ALTER TABLE photos ADD COLUMN location TEXT;
        ALTER TABLE photos ADD COLUMN sha256 TEXT;
      `);
    },
  },
  {
    version: 4,
    name: 'voice_notes_table',
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS voice_notes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          room_id INTEGER,
          title TEXT NOT NULL,
          uri TEXT NOT NULL,
          duration_ms INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (room_id) REFERENCES rooms (id) ON DELETE SET NULL
        );

        CREATE INDEX IF NOT EXISTS idx_voice_notes_room_id ON voice_notes (room_id);
      `);
    },
  },
  {
    version: 5,
    name: 'damage_type_column',
    up: async (db) => {
      await db.execAsync(`
        ALTER TABLE damages ADD COLUMN damage_type TEXT NOT NULL DEFAULT 'crack';
      `);
    },
  },
  {
    version: 6,
    name: 'damage_timeline_events_table',
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS damage_timeline_events (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          damage_id INTEGER NOT NULL,
          stage TEXT NOT NULL CHECK (stage IN ('found', 'inspect', 'replace', 'repair', 'fixed')),
          notes TEXT,
          photo_uri TEXT,
          cost REAL NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (damage_id) REFERENCES damages (id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_timeline_damage_id ON damage_timeline_events (damage_id);
      `);
    },
  },
  {
    version: 7,
    name: 'rupee_ledger_table',
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS ledger_entries (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          category TEXT NOT NULL CHECK (category IN ('loss', 'repair_spending', 'relief_insurance')),
          title TEXT NOT NULL,
          amount REAL NOT NULL DEFAULT 0,
          notes TEXT,
          entry_date TEXT NOT NULL DEFAULT (date('now')),
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE INDEX IF NOT EXISTS idx_ledger_category ON ledger_entries (category);
      `);
    },
  },
];

export async function getCurrentSchemaVersion(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  return row?.user_version ?? 0;
}

export async function runMigrations(db: SQLiteDatabase): Promise<number> {
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.execAsync('PRAGMA journal_mode = WAL;');

  let currentVersion = await getCurrentSchemaVersion(db);

  const pending = MIGRATIONS.filter((migration) => migration.version > currentVersion).sort(
    (a, b) => a.version - b.version
  );

  for (const migration of pending) {
    await db.withExclusiveTransactionAsync(async (txn) => {
      await migration.up(txn);
      await txn.execAsync(`PRAGMA user_version = ${migration.version};`);
    });
    currentVersion = migration.version;
  }

  return currentVersion;
}
