export { closeDatabase, getDatabase, getDatabaseSchemaVersion } from './database';
export { checklistRepository } from './repositories/checklist-repository';
export { damagesRepository } from './repositories/damages-repository';
export { photosRepository } from './repositories/photos-repository';
export { roomsRepository } from './repositories/rooms-repository';
export { updatesRepository } from './repositories/updates-repository';
export { voiceNotesRepository } from './repositories/voice-notes-repository';
export { DATABASE_NAME, MIGRATIONS, SCHEMA_VERSION, getCurrentSchemaVersion, runMigrations } from './schema';
export type {
  ChecklistItem,
  CreateChecklistItemInput,
  CreateDamageInput,
  CreatePhotoInput,
  CreateRoomInput,
  CreateUpdateInput,
  CreateVoiceNoteInput,
  Damage,
  DamageSeverity,
  DamageStatus,
  DamageType,
  Photo,
  Room,
  RoomStatus,
  UpdateCategory,
  UpdateChecklistItemInput,
  UpdateDamageInput,
  UpdateEntry,
  UpdatePhotoInput,
  UpdateRoomInput,
  VoiceNote,
} from './types';
