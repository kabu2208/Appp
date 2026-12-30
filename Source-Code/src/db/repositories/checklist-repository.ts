import { getDatabase, nowIso } from '../database';
import type {
  ChecklistItem,
  CreateChecklistItemInput,
  UpdateChecklistItemInput,
} from '../types';

type ChecklistItemRow = {
  id: number;
  room_id: number | null;
  title: string;
  is_completed: number;
  sort_order: number;
  expiry_date: string | null;
  reminder_id: string | null;
  reminder_days_before: number | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

function mapChecklistItem(row: ChecklistItemRow): ChecklistItem {
  return {
    id: row.id,
    roomId: row.room_id,
    title: row.title,
    isCompleted: row.is_completed === 1,
    sortOrder: row.sort_order,
    expiryDate: row.expiry_date,
    reminderId: row.reminder_id,
    reminderDaysBefore: row.reminder_days_before,
    completedAt: row.completed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const checklistRepository = {
  async list(options?: { roomId?: number; completed?: boolean }): Promise<ChecklistItem[]> {
    const db = await getDatabase();
    const clauses: string[] = [];
    const params: number[] = [];

    if (options?.roomId !== undefined) {
      clauses.push('room_id = ?');
      params.push(options.roomId);
    }
    if (options?.completed !== undefined) {
      clauses.push('is_completed = ?');
      params.push(options.completed ? 1 : 0);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await db.getAllAsync<ChecklistItemRow>(
      `SELECT * FROM checklist_items ${where} ORDER BY sort_order ASC, id ASC`,
      ...params
    );
    return rows.map(mapChecklistItem);
  },

  async getById(id: number): Promise<ChecklistItem | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<ChecklistItemRow>(
      'SELECT * FROM checklist_items WHERE id = ?',
      id
    );
    return row ? mapChecklistItem(row) : null;
  },

  async create(input: CreateChecklistItemInput): Promise<ChecklistItem> {
    const db = await getDatabase();
    const timestamp = nowIso();
    const isCompleted = input.isCompleted ? 1 : 0;
    const result = await db.runAsync(
      `INSERT INTO checklist_items (
        room_id, title, is_completed, sort_order,
        expiry_date, reminder_id, reminder_days_before,
        completed_at, created_at, updated_at
      )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      input.roomId ?? null,
      input.title,
      isCompleted,
      input.sortOrder ?? 0,
      input.expiryDate ?? null,
      input.reminderId ?? null,
      input.reminderDaysBefore ?? null,
      isCompleted ? timestamp : null,
      timestamp,
      timestamp
    );
    const created = await this.getById(result.lastInsertRowId);
    if (!created) {
      throw new Error('Failed to load created checklist item.');
    }
    return created;
  },

  async update(id: number, input: UpdateChecklistItemInput): Promise<ChecklistItem | null> {
    const existing = await this.getById(id);
    if (!existing) {
      return null;
    }

    const db = await getDatabase();
    const timestamp = nowIso();
    const nextCompleted =
      input.isCompleted === undefined ? existing.isCompleted : input.isCompleted;
    const completedAt = nextCompleted ? (existing.completedAt ?? timestamp) : null;

    await db.runAsync(
      `UPDATE checklist_items
       SET room_id = ?, title = ?, is_completed = ?, sort_order = ?,
           expiry_date = ?, reminder_id = ?, reminder_days_before = ?,
           completed_at = ?, updated_at = ?
       WHERE id = ?`,
      input.roomId === undefined ? existing.roomId : input.roomId,
      input.title ?? existing.title,
      nextCompleted ? 1 : 0,
      input.sortOrder ?? existing.sortOrder,
      input.expiryDate === undefined ? existing.expiryDate : input.expiryDate,
      input.reminderId === undefined ? existing.reminderId : input.reminderId,
      input.reminderDaysBefore === undefined
        ? existing.reminderDaysBefore
        : input.reminderDaysBefore,
      completedAt,
      timestamp,
      id
    );
    return this.getById(id);
  },

  async toggle(id: number): Promise<ChecklistItem | null> {
    const existing = await this.getById(id);
    if (!existing) {
      return null;
    }
    return this.update(id, { isCompleted: !existing.isCompleted });
  },

  async remove(id: number): Promise<boolean> {
    const db = await getDatabase();
    const result = await db.runAsync('DELETE FROM checklist_items WHERE id = ?', id);
    return result.changes > 0;
  },
};
