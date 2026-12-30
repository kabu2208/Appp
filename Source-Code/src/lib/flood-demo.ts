import {
  checklistRepository,
  damageTimelineRepository,
  damagesRepository,
  getDatabase,
  ledgerRepository,
  roomsRepository,
  updatesRepository,
} from '@/db';

export const DEMO_TAG = '[DEMO]';

/**
 * Loads a clearly labeled Flooded House demo dataset into SQLite
 * so users and judges can explore House Map, Recovery Ring, Fix This First,
 * Timeline, Rupee Ledger, Summary, and Claim PDF without real loss data.
 */
export async function loadFloodedHouseDemo(): Promise<void> {
  const db = await getDatabase();
  const now = Date.now();
  const daysAgoIso = (days: number) =>
    new Date(now - days * 24 * 60 * 60 * 1000).toISOString();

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
  });

  const livingRoom = await roomsRepository.create({
    name: `${DEMO_TAG} Living Room`,
    floor: 'Ground Floor',
    notes: 'Floodwater reached 2.5 ft above floor level.',
    status: 'damaged',
  });
  const kitchen = await roomsRepository.create({
    name: `${DEMO_TAG} Kitchen`,
    floor: 'Ground Floor',
    notes: 'Appliances and lower cabinets submerged.',
    status: 'damaged',
  });
  const garage = await roomsRepository.create({
    name: `${DEMO_TAG} Garage / Entry`,
    floor: 'Ground Floor',
    notes: 'Main electrical distribution box near water line.',
    status: 'damaged',
  });
  const bedroom = await roomsRepository.create({
    name: `${DEMO_TAG} Bedroom 1`,
    floor: 'First Floor',
    notes: 'Above flood line; dampness near window.',
    status: 'inspect',
  });
  await roomsRepository.create({
    name: `${DEMO_TAG} Bathroom`,
    floor: 'First Floor',
    notes: 'Dry and safe.',
    status: 'safe',
  });

  // Critical electrical hazard (waiting 4 days)
  const d1 = await damagesRepository.create({
    roomId: garage.id,
    damageType: 'electrical',
    title: `${DEMO_TAG} Main Panel Water Exposure — Garage`,
    description: 'Submerged MCB panel requires electrician isolation & replacement.',
    severity: 'critical',
    status: 'open',
  });
  await db.runAsync(
    'UPDATE damages SET created_at = ?, updated_at = ? WHERE id = ?',
    daysAgoIso(4),
    daysAgoIso(4),
    d1.id
  );
  await damageTimelineRepository.create({
    damageId: d1.id,
    stage: 'found',
    notes: 'Water entered garage and touched lower MCB panel.',
    cost: 0,
  });

  // High severity water damage (in repair, waiting 3 days)
  const d2 = await damagesRepository.create({
    roomId: livingRoom.id,
    damageType: 'water',
    title: `${DEMO_TAG} Flooded Flooring & Plaster — Living Room`,
    description: '2.5 ft water line damaged tile grout and wall plaster.',
    severity: 'high',
    status: 'in_progress',
  });
  await db.runAsync(
    'UPDATE damages SET created_at = ?, updated_at = ? WHERE id = ?',
    daysAgoIso(3),
    daysAgoIso(1),
    d2.id
  );
  await damageTimelineRepository.create({
    damageId: d2.id,
    stage: 'found',
    notes: 'Standing muddy water across entire living room.',
    cost: 0,
  });
  await damageTimelineRepository.create({
    damageId: d2.id,
    stage: 'inspect',
    notes: 'Mason checked moisture level and wall peeling.',
    cost: 1500,
  });
  await damageTimelineRepository.create({
    damageId: d2.id,
    stage: 'repair',
    notes: 'Pump-out, disinfecting, and drying fans rented.',
    cost: 6500,
  });

  // Medium severity kitchen water damage (open)
  const d3 = await damagesRepository.create({
    roomId: kitchen.id,
    damageType: 'water',
    title: `${DEMO_TAG} Lower Cabinet Swelling — Kitchen`,
    description: 'Plywood cabinets soaked; need replacement.',
    severity: 'medium',
    status: 'open',
  });
  await db.runAsync(
    'UPDATE damages SET created_at = ?, updated_at = ? WHERE id = ?',
    daysAgoIso(2),
    daysAgoIso(2),
    d3.id
  );
  await damageTimelineRepository.create({
    damageId: d3.id,
    stage: 'found',
    notes: 'Lower cabinet doors swollen and warped.',
    cost: 0,
  });

  // Low severity resolved damage (contributes to Recovery Ring %)
  const d4 = await damagesRepository.create({
    roomId: bedroom.id,
    damageType: 'glass',
    title: `${DEMO_TAG} Cracked Window Pane — Bedroom 1`,
    description: 'Wind-driven debris cracked outer pane; replaced.',
    severity: 'low',
    status: 'resolved',
  });
  await damageTimelineRepository.create({
    damageId: d4.id,
    stage: 'found',
    notes: 'Hairline crack in bedroom window after storm.',
    cost: 0,
  });
  await damageTimelineRepository.create({
    damageId: d4.id,
    stage: 'fixed',
    notes: 'Glass pane replaced and sealed with silicone.',
    cost: 2200,
  });

  // Ledger entries (₹)
  await ledgerRepository.create({
    category: 'loss',
    title: `${DEMO_TAG} Sofa & Ground Floor Furniture`,
    amount: 45000,
    notes: 'Waterlogged beyond repair',
  });
  await ledgerRepository.create({
    category: 'loss',
    title: `${DEMO_TAG} Refrigerator & Washing Machine`,
    amount: 32000,
    notes: 'Motor submerged in floodwater',
  });
  await ledgerRepository.create({
    category: 'repair_spending',
    title: `${DEMO_TAG} Pump-out & Disinfection`,
    amount: 8000,
    notes: 'Local crew receipt #DEMO-102',
  });
  await ledgerRepository.create({
    category: 'repair_spending',
    title: `${DEMO_TAG} Window Glass Replacement`,
    amount: 2200,
    notes: 'Bedroom 1 glass pane',
  });
  await ledgerRepository.create({
    category: 'relief_insurance',
    title: `${DEMO_TAG} Immediate Flood Relief Grant`,
    amount: 15000,
    notes: 'District relief disbursement',
  });

  // Go-bag starter checklist
  await checklistRepository.create({
    title: `${DEMO_TAG} Drinking Water (3L/person)`,
    isCompleted: true,
    expiryDate: '2027-06-30',
    sortOrder: 0,
  });
  await checklistRepository.create({
    title: `${DEMO_TAG} Essential Medicines`,
    isCompleted: false,
    expiryDate: '2027-01-05',
    sortOrder: 1,
  });

  await updatesRepository.create({
    roomId: livingRoom.id,
    damageId: d2.id,
    category: 'status',
    message: `${DEMO_TAG} Flooded House sample data loaded — living room drying in progress.`,
  });
}

/**
 * Removes all local data so the user can exit demo mode or start fresh.
 */
export async function clearAllAppData(): Promise<void> {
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
  });
}
