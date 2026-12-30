import { getDatabase, nowIso } from '../database';
import type {
  CreateDamageInput,
  Damage,
  DamageSeverity,
  DamageStatus,
  DamageType,
  UpdateDamageInput,
} from '../types';

type DamageRow = {
  id: number;
  room_id: number | null;
  damage_type: DamageType | null;
  title: string;
  description: string | null;
  severity: DamageSeverity;
  status: DamageStatus;
  created_at: string;
  updated_at: string;
};

function mapDamage(row: DamageRow): Damage {
  return {
    id: row.id,
    roomId: row.room_id,
    damageType: row.damage_type ?? 'crack',
    title: row.title,
    description: row.description,
    severity: row.severity,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const damagesRepository = {
  async list(options?: { roomId?: number; status?: DamageStatus }): Promise<Damage[]> {
    const db = await getDatabase();
    const clauses: string[] = [];
    const params: (string | number)[] = [];

    if (options?.roomId !== undefined) {
      clauses.push('room_id = ?');
      params.push(options.roomId);
    }
    if (options?.status !== undefined) {
      clauses.push('status = ?');
      params.push(options.status);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await db.getAllAsync<DamageRow>(
      `SELECT * FROM damages ${where} ORDER BY updated_at DESC, id DESC`,
      ...params
    );
    return rows.map(mapDamage);
  },

  async getById(id: number): Promise<Damage | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<DamageRow>('SELECT * FROM damages WHERE id = ?', id);
    return row ? mapDamage(row) : null;
  },

  async create(input: CreateDamageInput): Promise<Damage> {
    const db = await getDatabase();
    const timestamp = nowIso();
    const result = await db.runAsync(
      `INSERT INTO damages (room_id, damage_type, title, description, severity, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      input.roomId ?? null,
      input.damageType ?? 'crack',
      input.title,
      input.description ?? null,
      input.severity ?? 'medium',
      input.status ?? 'open',
      timestamp,
      timestamp
    );
    const created = await this.getById(result.lastInsertRowId);
    if (!created) {
      throw new Error('Failed to load created damage.');
    }
    return created;
  },

  async update(id: number, input: UpdateDamageInput): Promise<Damage | null> {
    const existing = await this.getById(id);
    if (!existing) {
      return null;
    }

    const db = await getDatabase();
    const timestamp = nowIso();
    await db.runAsync(
      `UPDATE damages
       SET room_id = ?, damage_type = ?, title = ?, description = ?, severity = ?, status = ?, updated_at = ?
       WHERE id = ?`,
      input.roomId === undefined ? existing.roomId : input.roomId,
      input.damageType ?? existing.damageType,
      input.title ?? existing.title,
      input.description === undefined ? existing.description : input.description,
      input.severity ?? existing.severity,
      input.status ?? existing.status,
      timestamp,
      id
    );
    return this.getById(id);
  },

  async remove(id: number): Promise<boolean> {
    const db = await getDatabase();
    const result = await db.runAsync('DELETE FROM damages WHERE id = ?', id);
    return result.changes > 0;
  },
};
