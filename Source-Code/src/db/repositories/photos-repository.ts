import { getDatabase, nowIso } from '../database';
import type { CreatePhotoInput, Photo, UpdatePhotoInput } from '../types';

type PhotoRow = {
  id: number;
  room_id: number | null;
  damage_id: number | null;
  uri: string;
  caption: string | null;
  location: string | null;
  sha256: string | null;
  taken_at: string;
  created_at: string;
};

function mapPhoto(row: PhotoRow): Photo {
  return {
    id: row.id,
    roomId: row.room_id,
    damageId: row.damage_id,
    uri: row.uri,
    caption: row.caption,
    location: row.location,
    sha256: row.sha256,
    takenAt: row.taken_at,
    createdAt: row.created_at,
  };
}

export const photosRepository = {
  async list(options?: { roomId?: number; damageId?: number }): Promise<Photo[]> {
    const db = await getDatabase();
    const clauses: string[] = [];
    const params: number[] = [];

    if (options?.roomId !== undefined) {
      clauses.push('room_id = ?');
      params.push(options.roomId);
    }
    if (options?.damageId !== undefined) {
      clauses.push('damage_id = ?');
      params.push(options.damageId);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await db.getAllAsync<PhotoRow>(
      `SELECT * FROM photos ${where} ORDER BY taken_at DESC, id DESC`,
      ...params
    );
    return rows.map(mapPhoto);
  },

  async getById(id: number): Promise<Photo | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<PhotoRow>('SELECT * FROM photos WHERE id = ?', id);
    return row ? mapPhoto(row) : null;
  },

  async create(input: CreatePhotoInput): Promise<Photo> {
    const db = await getDatabase();
    const timestamp = nowIso();
    const result = await db.runAsync(
      `INSERT INTO photos (room_id, damage_id, uri, caption, location, sha256, taken_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      input.roomId ?? null,
      input.damageId ?? null,
      input.uri,
      input.caption ?? null,
      input.location ?? null,
      input.sha256 ?? null,
      input.takenAt ?? timestamp,
      timestamp
    );
    const created = await this.getById(result.lastInsertRowId);
    if (!created) {
      throw new Error('Failed to load created photo.');
    }
    return created;
  },

  async update(id: number, input: UpdatePhotoInput): Promise<Photo | null> {
    const existing = await this.getById(id);
    if (!existing) {
      return null;
    }

    const db = await getDatabase();
    await db.runAsync(
      `UPDATE photos
       SET room_id = ?, damage_id = ?, caption = ?, location = ?, sha256 = ?
       WHERE id = ?`,
      input.roomId === undefined ? existing.roomId : input.roomId,
      input.damageId === undefined ? existing.damageId : input.damageId,
      input.caption === undefined ? existing.caption : input.caption,
      input.location === undefined ? existing.location : input.location,
      input.sha256 === undefined ? existing.sha256 : input.sha256,
      id
    );
    return this.getById(id);
  },

  async remove(id: number): Promise<boolean> {
    const db = await getDatabase();
    const result = await db.runAsync('DELETE FROM photos WHERE id = ?', id);
    return result.changes > 0;
  },
};
