import { getDatabase, nowIso } from '../database';
import type { CreateVoiceNoteInput, VoiceNote } from '../types';

type VoiceNoteRow = {
  id: number;
  room_id: number | null;
  title: string;
  uri: string;
  duration_ms: number;
  created_at: string;
};

function mapVoiceNote(row: VoiceNoteRow): VoiceNote {
  return {
    id: row.id,
    roomId: row.room_id,
    title: row.title,
    uri: row.uri,
    durationMs: row.duration_ms,
    createdAt: row.created_at,
  };
}

export const voiceNotesRepository = {
  async list(options?: { roomId?: number }): Promise<VoiceNote[]> {
    const db = await getDatabase();
    const where = options?.roomId !== undefined ? 'WHERE room_id = ?' : '';
    const params = options?.roomId !== undefined ? [options.roomId] : [];
    const rows = await db.getAllAsync<VoiceNoteRow>(
      `SELECT * FROM voice_notes ${where} ORDER BY created_at DESC, id DESC`,
      ...params
    );
    return rows.map(mapVoiceNote);
  },

  async getById(id: number): Promise<VoiceNote | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<VoiceNoteRow>(
      'SELECT * FROM voice_notes WHERE id = ?',
      id
    );
    return row ? mapVoiceNote(row) : null;
  },

  async create(input: CreateVoiceNoteInput): Promise<VoiceNote> {
    const db = await getDatabase();
    const timestamp = nowIso();
    const result = await db.runAsync(
      `INSERT INTO voice_notes (room_id, title, uri, duration_ms, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      input.roomId ?? null,
      input.title,
      input.uri,
      input.durationMs ?? 0,
      timestamp
    );
    const created = await this.getById(result.lastInsertRowId);
    if (!created) {
      throw new Error('Failed to load created voice note.');
    }
    return created;
  },

  async remove(id: number): Promise<boolean> {
    const db = await getDatabase();
    const result = await db.runAsync('DELETE FROM voice_notes WHERE id = ?', id);
    return result.changes > 0;
  },
};
