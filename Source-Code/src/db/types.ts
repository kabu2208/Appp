export type RoomStatus = 'safe' | 'inspect' | 'damaged';
export type DamageType =
  | 'crack'
  | 'water'
  | 'roof'
  | 'electrical'
  | 'gas'
  | 'glass'
  | 'fire'
  | 'structural';
export type DamageSeverity = 'low' | 'medium' | 'high' | 'critical';
export type DamageStatus = 'open' | 'in_progress' | 'resolved';
export type UpdateCategory = 'note' | 'status' | 'alert' | 'safety';

export type Room = {
  id: number;
  name: string;
  floor: string | null;
  notes: string | null;
  status: RoomStatus;
  createdAt: string;
  updatedAt: string;
};

export type CreateRoomInput = {
  name: string;
  floor?: string | null;
  notes?: string | null;
  status?: RoomStatus;
};

export type UpdateRoomInput = Partial<CreateRoomInput>;

export type Damage = {
  id: number;
  roomId: number | null;
  damageType: DamageType;
  title: string;
  description: string | null;
  severity: DamageSeverity;
  status: DamageStatus;
  createdAt: string;
  updatedAt: string;
};

export type CreateDamageInput = {
  roomId?: number | null;
  damageType?: DamageType;
  title: string;
  description?: string | null;
  severity?: DamageSeverity;
  status?: DamageStatus;
};

export type UpdateDamageInput = Partial<CreateDamageInput>;

export type Photo = {
  id: number;
  roomId: number | null;
  damageId: number | null;
  uri: string;
  caption: string | null;
  location: string | null;
  sha256: string | null;
  takenAt: string;
  createdAt: string;
};

export type CreatePhotoInput = {
  roomId?: number | null;
  damageId?: number | null;
  uri: string;
  caption?: string | null;
  location?: string | null;
  sha256?: string | null;
  takenAt?: string;
};

export type UpdatePhotoInput = {
  roomId?: number | null;
  damageId?: number | null;
  caption?: string | null;
  location?: string | null;
  sha256?: string | null;
};

export type UpdateEntry = {
  id: number;
  roomId: number | null;
  damageId: number | null;
  category: UpdateCategory;
  message: string;
  createdAt: string;
};

export type CreateUpdateInput = {
  roomId?: number | null;
  damageId?: number | null;
  category?: UpdateCategory;
  message: string;
};

export type ChecklistItem = {
  id: number;
  roomId: number | null;
  title: string;
  isCompleted: boolean;
  sortOrder: number;
  expiryDate: string | null;
  reminderId: string | null;
  reminderDaysBefore: number | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateChecklistItemInput = {
  roomId?: number | null;
  title: string;
  isCompleted?: boolean;
  sortOrder?: number;
  expiryDate?: string | null;
  reminderId?: string | null;
  reminderDaysBefore?: number | null;
};

export type UpdateChecklistItemInput = {
  roomId?: number | null;
  title?: string;
  isCompleted?: boolean;
  sortOrder?: number;
  expiryDate?: string | null;
  reminderId?: string | null;
  reminderDaysBefore?: number | null;
};

export type VoiceNote = {
  id: number;
  roomId: number | null;
  title: string;
  uri: string;
  durationMs: number;
  createdAt: string;
};

export type CreateVoiceNoteInput = {
  roomId?: number | null;
  title: string;
  uri: string;
  durationMs?: number;
};

export type DamageTimelineStage = 'found' | 'inspect' | 'replace' | 'repair' | 'fixed';

export type DamageTimelineEvent = {
  id: number;
  damageId: number;
  stage: DamageTimelineStage;
  notes: string | null;
  photoUri: string | null;
  cost: number;
  createdAt: string;
};

export type CreateDamageTimelineEventInput = {
  damageId: number;
  stage: DamageTimelineStage;
  notes?: string | null;
  photoUri?: string | null;
  cost?: number;
};

export type LedgerCategory = 'loss' | 'repair_spending' | 'relief_insurance';

export type LedgerEntry = {
  id: number;
  category: LedgerCategory;
  title: string;
  amount: number;
  notes: string | null;
  entryDate: string;
  createdAt: string;
};

export type CreateLedgerEntryInput = {
  category: LedgerCategory;
  title: string;
  amount: number;
  notes?: string | null;
  entryDate?: string;
};
