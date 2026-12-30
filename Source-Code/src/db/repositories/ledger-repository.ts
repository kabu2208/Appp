import { getDatabase, nowIso } from '../database';
import type { CreateLedgerEntryInput, LedgerCategory, LedgerEntry } from '../types';

type LedgerRow = {
  id: number;
  category: LedgerCategory;
  title: string;
  amount: number;
  notes: string | null;
  entry_date: string;
  created_at: string;
};

function mapLedgerEntry(row: LedgerRow): LedgerEntry {
  return {
    id: row.id,
    category: row.category,
    title: row.title,
    amount: row.amount,
    notes: row.notes,
    entryDate: row.entry_date,
    createdAt: row.created_at,
  };
}

export const ledgerRepository = {
  async list(options?: { category?: LedgerCategory }): Promise<LedgerEntry[]> {
    const db = await getDatabase();
    const where = options?.category ? 'WHERE category = ?' : '';
    const params = options?.category ? [options.category] : [];
    const rows = await db.getAllAsync<LedgerRow>(
      `SELECT * FROM ledger_entries ${where} ORDER BY entry_date DESC, id DESC`,
      ...params
    );
    return rows.map(mapLedgerEntry);
  },

  async create(input: CreateLedgerEntryInput): Promise<LedgerEntry> {
    const db = await getDatabase();
    const timestamp = nowIso();
    const entryDate = input.entryDate ?? timestamp.slice(0, 10);
    const result = await db.runAsync(
      `INSERT INTO ledger_entries (category, title, amount, notes, entry_date, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      input.category,
      input.title,
      input.amount,
      input.notes ?? null,
      entryDate,
      timestamp
    );
    const created = await db.getFirstAsync<LedgerRow>(
      'SELECT * FROM ledger_entries WHERE id = ?',
      result.lastInsertRowId
    );
    if (!created) {
      throw new Error('Failed to load created ledger entry.');
    }
    return mapLedgerEntry(created);
  },

  async remove(id: number): Promise<boolean> {
    const db = await getDatabase();
    const result = await db.runAsync('DELETE FROM ledger_entries WHERE id = ?', id);
    return result.changes > 0;
  },
};
