import { getDatabase, nowIso } from '../database';
import type {
  CreateDamageTimelineEventInput,
  DamageTimelineEvent,
  DamageTimelineStage,
} from '../types';

type TimelineRow = {
  id: number;
  damage_id: number;
  stage: DamageTimelineStage;
  notes: string | null;
  photo_uri: string | null;
  cost: number;
  created_at: string;
};

function mapEvent(row: TimelineRow): DamageTimelineEvent {
  return {
    id: row.id,
    damageId: row.damage_id,
    stage: row.stage,
    notes: row.notes,
    photoUri: row.photo_uri,
    cost: row.cost ?? 0,
    createdAt: row.created_at,
  };
}

export const damageTimelineRepository = {
  async listByDamage(damageId: number): Promise<DamageTimelineEvent[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<TimelineRow>(
      'SELECT * FROM damage_timeline_events WHERE damage_id = ? ORDER BY created_at ASC, id ASC',
      damageId
    );
    return rows.map(mapEvent);
  },

  async create(input: CreateDamageTimelineEventInput): Promise<DamageTimelineEvent> {
    const db = await getDatabase();
    const timestamp = nowIso();
    const result = await db.runAsync(
      `INSERT INTO damage_timeline_events (damage_id, stage, notes, photo_uri, cost, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      input.damageId,
      input.stage,
      input.notes ?? null,
      input.photoUri ?? null,
      input.cost ?? 0,
      timestamp
    );
    const created = await db.getFirstAsync<TimelineRow>(
      'SELECT * FROM damage_timeline_events WHERE id = ?',
      result.lastInsertRowId
    );
    if (!created) {
      throw new Error('Failed to load created timeline event.');
    }
    return mapEvent(created);
  },

  async remove(id: number): Promise<boolean> {
    const db = await getDatabase();
    const result = await db.runAsync(
      'DELETE FROM damage_timeline_events WHERE id = ?',
      id
    );
    return result.changes > 0;
  },
};
