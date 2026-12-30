import { getDatabase, nowIso } from '../database';
import type { CreateRoomInput, Room, RoomStatus, UpdateRoomInput } from '../types';

type RoomRow = {
  id: number;
  name: string;
  floor: string | null;
  notes: string | null;
  status: RoomStatus;
  created_at: string;
  updated_at: string;
};

function mapRoom(row: RoomRow): Room {
  return {
    id: row.id,
    name: row.name,
    floor: row.floor,
    notes: row.notes,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const roomsRepository = {
  async list(): Promise<Room[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<RoomRow>(
      'SELECT * FROM rooms ORDER BY updated_at DESC, id DESC'
    );
    return rows.map(mapRoom);
  },

  async getById(id: number): Promise<Room | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<RoomRow>('SELECT * FROM rooms WHERE id = ?', id);
    return row ? mapRoom(row) : null;
  },

  async create(input: CreateRoomInput): Promise<Room> {
    const db = await getDatabase();
    const timestamp = nowIso();
    const result = await db.runAsync(
      `INSERT INTO rooms (name, floor, notes, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      input.name,
      input.floor ?? null,
      input.notes ?? null,
      input.status ?? 'safe',
      timestamp,
      timestamp
    );
    const created = await this.getById(result.lastInsertRowId);
    if (!created) {
      throw new Error('Failed to load created room.');
    }
    return created;
  },

  async update(id: number, input: UpdateRoomInput): Promise<Room | null> {
    const existing = await this.getById(id);
    if (!existing) {
      return null;
    }

    const db = await getDatabase();
    const timestamp = nowIso();
    await db.runAsync(
      `UPDATE rooms
       SET name = ?, floor = ?, notes = ?, status = ?, updated_at = ?
       WHERE id = ?`,
      input.name ?? existing.name,
      input.floor === undefined ? existing.floor : input.floor,
      input.notes === undefined ? existing.notes : input.notes,
      input.status ?? existing.status,
      timestamp,
      id
    );
    return this.getById(id);
  },

  async remove(id: number): Promise<boolean> {
    const db = await getDatabase();
    const result = await db.runAsync('DELETE FROM rooms WHERE id = ?', id);
    return result.changes > 0;
  },
};
