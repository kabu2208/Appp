import { getDatabase, nowIso } from '../database';
import type { CreateUpdateInput, UpdateCategory, UpdateEntry } from '../types';

type UpdateRow = {
  id: number;
  room_id: number | null;
  damage_id: number | null;
  category: UpdateCategory;
  message: string;
  created_at: string;
};

function mapUpdate(row: UpdateRow): UpdateEntry {
  return {
    id: row.id,
    roomId: row.room_id,
    damageId: row.damage_id,
    category: row.category,
    message: row.message,
    createdAt: row.created_at,
  };
}

export const updatesRepository = {
  async list(options?: {
    roomId?: number;
    damageId?: number;
    category?: UpdateCategory;
    limit?: number;
  }): Promise<UpdateEntry[]> {
    const db = await getDatabase();
    const clauses: string[] = [];
    const params: (string | number)[] = [];

    if (options?.roomId !== undefined) {
      clauses.push('room_id = ?');
      params.push(options.roomId);
    }
    if (options?.damageId !== undefined) {
      clauses.push('damage_id = ?');
      params.push(options.damageId);
    }
    if (options?.category !== undefined) {
      clauses.push('category = ?');
      params.push(options.category);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const limitClause = options?.limit !== undefined ? `LIMIT ${Math.max(1, Math.floor(options.limit))}` : '';
    const rows = await db.getAllAsync<UpdateRow>(
      `SELECT * FROM updates ${where} ORDER BY created_at DESC, id DESC ${limitClause}`,
      ...params
    );
    return rows.map(mapUpdate);
  },

  async getById(id: number): Promise<UpdateEntry | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<UpdateRow>('SELECT * FROM updates WHERE id = ?', id);
    return row ? mapUpdate(row) : null;
  },

  async create(input: CreateUpdateInput): Promise<UpdateEntry> {
    const db = await getDatabase();
    const timestamp = nowIso();
    const result = await db.runAsync(
      `INSERT INTO updates (room_id, damage_id, category, message, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      input.roomId ?? null,
      input.damageId ?? null,
      input.category ?? 'note',
      input.message,
      timestamp
    );
    const created = await this.getById(result.lastInsertRowId);
    if (!created) {
      throw new Error('Failed to load created update.');
    }
    return created;
  },

  async remove(id: number): Promise<boolean> {
    const db = await getDatabase();
    const result = await db.runAsync('DELETE FROM updates WHERE id = ?', id);
    return result.changes > 0;
  },
};
