import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import JSZip from 'jszip';
import { Platform } from 'react-native';

import {
  SCHEMA_VERSION,
  checklistRepository,
  damageTimelineRepository,
  damagesRepository,
  getDatabase,
  ledgerRepository,
  photosRepository,
  roomsRepository,
  updatesRepository,
  voiceNotesRepository,
  type ChecklistItem,
  type Damage,
  type DamageTimelineEvent,
  type LedgerEntry,
  type Photo,
  type Room,
  type UpdateEntry,
  type VoiceNote,
} from '@/db';

export type BackupManifest = {
  app: 'slate-signal';
  schemaVersion: number;
  exportedAt: string;
  counts: {
    rooms: number;
    damages: number;
    timelineEvents: number;
    photos: number;
    updates: number;
    checklistItems: number;
    ledgerEntries: number;
    voiceNotes: number;
  };
};

export type BackupPayload = {
  manifest: BackupManifest;
  data: {
    rooms: Room[];
    damages: Damage[];
    timelineEvents: DamageTimelineEvent[];
    photos: Photo[];
    updates: UpdateEntry[];
    checklistItems: ChecklistItem[];
    ledgerEntries: LedgerEntry[];
    voiceNotes: VoiceNote[];
  };
  /** Maps original photo.id -> archive path inside zip (e.g. "photos/photo_1.jpg"). */
  photoFiles: Record<string, string>;
};

export async function exportBackupZip(): Promise<{
  filename: string;
  uri: string | null;
  counts: BackupManifest['counts'];
}> {
  const [
    rooms,
    damages,
    photos,
    updates,
    checklistItems,
    ledgerEntries,
    voiceNotes,
  ] = await Promise.all([
    roomsRepository.list(),
    damagesRepository.list(),
    photosRepository.list(),
    updatesRepository.list(),
    checklistRepository.list(),
    ledgerRepository.list(),
    voiceNotesRepository.list(),
  ]);

  const timelineArrays = await Promise.all(
    damages.map((d) => damageTimelineRepository.listByDamage(d.id))
  );
  const timelineEvents = timelineArrays.flat();

  const zip = new JSZip();
  const photoFiles: Record<string, string> = {};

  if (Platform.OS !== 'web') {
    for (const photo of photos) {
      try {
        const ext = photo.uri.toLowerCase().endsWith('.png') ? 'png' : 'jpg';
        const archivePath = `photos/photo_${photo.id}.${ext}`;
        const base64 = await FileSystem.readAsStringAsync(photo.uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        zip.file(archivePath, base64, { base64: true });
        photoFiles[String(photo.id)] = archivePath;
      } catch {
        // Skip unreadable photo file while preserving its metadata row
      }
    }
  }

  const manifest: BackupManifest = {
    app: 'slate-signal',
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    counts: {
      rooms: rooms.length,
      damages: damages.length,
      timelineEvents: timelineEvents.length,
      photos: photos.length,
      updates: updates.length,
      checklistItems: checklistItems.length,
      ledgerEntries: ledgerEntries.length,
      voiceNotes: voiceNotes.length,
    },
  };

  const payload: BackupPayload = {
    manifest,
    data: {
      rooms,
      damages,
      timelineEvents,
      photos,
      updates,
      checklistItems,
      ledgerEntries,
      voiceNotes,
    },
    photoFiles,
  };

  zip.file('data.json', JSON.stringify(payload, null, 2));

  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `slate-signal-backup-${dateStamp}.zip`;

  if (Platform.OS === 'web') {
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return { filename, uri: null, counts: manifest.counts };
  }

  const base64Zip = await zip.generateAsync({ type: 'base64' });
  const targetDir = FileSystem.cacheDirectory ?? FileSystem.documentDirectory;
  if (!targetDir) {
    throw new Error('Local storage directory is unavailable.');
  }
  const uri = `${targetDir}${filename}`;
  await FileSystem.writeAsStringAsync(uri, base64Zip, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/zip',
      dialogTitle: 'Share Backup ZIP',
    });
  }

  return { filename, uri, counts: manifest.counts };
}

export type PickedBackup = {
  zip: JSZip;
  payload: BackupPayload;
  filename: string;
};

/**
 * Lets the user pick a backup ZIP and validates `data.json` BEFORE any overwrite happens.
 */
export async function pickAndValidateBackupZip(): Promise<PickedBackup | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/zip', 'application/x-zip-compressed', '*/*'],
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return null;
  }

  const asset = result.assets[0];
  let zip: JSZip;

  if (Platform.OS === 'web' && asset.file) {
    const arrayBuffer = await asset.file.arrayBuffer();
    zip = await JSZip.loadAsync(arrayBuffer);
  } else {
    const base64 = await FileSystem.readAsStringAsync(asset.uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    zip = await JSZip.loadAsync(base64, { base64: true });
  }

  const dataEntry = zip.file('data.json');
  if (!dataEntry) {
    throw new Error('Invalid backup ZIP: missing data.json.');
  }

  const rawJson = await dataEntry.async('string');
  const parsed = JSON.parse(rawJson) as BackupPayload;
  if (!parsed?.manifest || parsed.manifest.app !== 'slate-signal' || !parsed.data) {
    throw new Error('Invalid backup ZIP: unrecognized format.');
  }

  return { zip, payload: parsed, filename: asset.name ?? 'backup.zip' };
}

/**
 * Restores a validated backup ZIP into SQLite inside a single exclusive transaction
 * so any failure rolls back safely without losing existing data.
 */
export async function restoreValidatedBackup(
  picked: PickedBackup
): Promise<BackupManifest['counts']> {
  const { zip, payload } = picked;
  const restoredPhotoUris = new Map<number, string>();

  if (Platform.OS !== 'web') {
    const baseDir = `${FileSystem.documentDirectory ?? FileSystem.cacheDirectory ?? ''}restored_photos/`;
    await FileSystem.makeDirectoryAsync(baseDir, { intermediates: true }).catch(() => {});

    for (const [photoIdStr, archivePath] of Object.entries(payload.photoFiles ?? {})) {
      const fileEntry = zip.file(archivePath);
      if (!fileEntry) continue;
      try {
        const base64 = await fileEntry.async('base64');
        const safeName = archivePath.replace(/^photos\//, '');
        const destUri = `${baseDir}${Date.now()}_${safeName}`;
        await FileSystem.writeAsStringAsync(destUri, base64, {
          encoding: FileSystem.EncodingType.Base64,
        });
        restoredPhotoUris.set(Number(photoIdStr), destUri);
      } catch {
        // Keep original URI if extraction fails
      }
    }
  }

  const db = await getDatabase();
  await db.withExclusiveTransactionAsync(async (txn) => {
    await txn.execAsync(`
      DELETE FROM damage_timeline_events;
      DELETE FROM photos;
      DELETE FROM updates;
      DELETE FROM damages;
      DELETE FROM checklist_items;
      DELETE FROM ledger_entries;
      DELETE FROM voice_notes;
      DELETE FROM rooms;
    `);

    for (const room of payload.data.rooms ?? []) {
      await txn.runAsync(
        `INSERT INTO rooms (id, name, floor, notes, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        room.id,
        room.name,
        room.floor,
        room.notes,
        room.status,
        room.createdAt,
        room.updatedAt
      );
    }

    for (const damage of payload.data.damages ?? []) {
      await txn.runAsync(
        `INSERT INTO damages (id, room_id, damage_type, title, description, severity, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        damage.id,
        damage.roomId,
        damage.damageType ?? 'crack',
        damage.title,
        damage.description,
        damage.severity,
        damage.status,
        damage.createdAt,
        damage.updatedAt
      );
    }

    for (const event of payload.data.timelineEvents ?? []) {
      await txn.runAsync(
        `INSERT INTO damage_timeline_events (id, damage_id, stage, notes, photo_uri, cost, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        event.id,
        event.damageId,
        event.stage,
        event.notes,
        event.photoUri,
        event.cost ?? 0,
        event.createdAt
      );
    }

    for (const photo of payload.data.photos ?? []) {
      const uri = restoredPhotoUris.get(photo.id) ?? photo.uri;
      await txn.runAsync(
        `INSERT INTO photos (id, room_id, damage_id, uri, caption, location, sha256, taken_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        photo.id,
        photo.roomId,
        photo.damageId,
        uri,
        photo.caption,
        photo.location ?? null,
        photo.sha256 ?? null,
        photo.takenAt,
        photo.createdAt
      );
    }

    for (const update of payload.data.updates ?? []) {
      await txn.runAsync(
        `INSERT INTO updates (id, room_id, damage_id, category, message, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        update.id,
        update.roomId,
        update.damageId,
        update.category,
        update.message,
        update.createdAt
      );
    }

    for (const item of payload.data.checklistItems ?? []) {
      await txn.runAsync(
        `INSERT INTO checklist_items (id, room_id, title, is_completed, sort_order, expiry_date, reminder_id, reminder_days_before, completed_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        item.id,
        item.roomId,
        item.title,
        item.isCompleted ? 1 : 0,
        item.sortOrder,
        item.expiryDate ?? null,
        item.reminderId ?? null,
        item.reminderDaysBefore ?? null,
        item.completedAt,
        item.createdAt,
        item.updatedAt
      );
    }

    for (const entry of payload.data.ledgerEntries ?? []) {
      await txn.runAsync(
        `INSERT INTO ledger_entries (id, category, title, amount, notes, entry_date, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        entry.id,
        entry.category,
        entry.title,
        entry.amount,
        entry.notes,
        entry.entryDate,
        entry.createdAt
      );
    }

    for (const note of payload.data.voiceNotes ?? []) {
      await txn.runAsync(
        `INSERT INTO voice_notes (id, room_id, title, uri, duration_ms, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        note.id,
        note.roomId,
        note.title,
        note.uri,
        note.durationMs ?? 0,
        note.createdAt
      );
    }
  });

  return payload.manifest.counts;
}
