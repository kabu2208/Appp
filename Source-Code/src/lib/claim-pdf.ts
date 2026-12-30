import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import {
  damageTimelineRepository,
  damagesRepository,
  ledgerRepository,
  photosRepository,
  roomsRepository,
  type Damage,
  type DamageTimelineEvent,
  type LedgerEntry,
  type Photo,
  type Room,
} from '@/db';
import { calculateWeightedRecovery } from '@/lib/recovery-progress';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatRupees(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `₹${safe.toFixed(2)}`;
}

export type ClaimReportInput = {
  generatedAt: string;
  rooms: Room[];
  damages: Damage[];
  photos: Photo[];
  ledgerEntries: LedgerEntry[];
  timelineByDamage: Record<number, DamageTimelineEvent[]>;
};

export function buildClaimReportHtml(data: ClaimReportInput): string {
  const recovery = calculateWeightedRecovery(data.damages);

  let totalLoss = 0;
  let totalRepair = 0;
  let totalRelief = 0;
  for (const entry of data.ledgerEntries) {
    if (entry.category === 'loss') totalLoss += entry.amount;
    else if (entry.category === 'repair_spending') totalRepair += entry.amount;
    else totalRelief += entry.amount;
  }

  const roomSections = data.rooms
    .map((room) => {
      const roomDamages = data.damages.filter((d) => d.roomId === room.id);
      const roomPhotos = data.photos.filter((p) => p.roomId === room.id);

      const damagesHtml =
        roomDamages.length === 0
          ? '<p class="muted">No damages recorded in this room.</p>'
          : roomDamages
              .map((damage) => {
                const events = data.timelineByDamage[damage.id] ?? [];
                const damageCost = events.reduce((sum, e) => sum + (e.cost || 0), 0);
                const timelineHtml =
                  events.length === 0
                    ? '<li class="muted">Logged (no extra timeline notes yet)</li>'
                    : events
                        .map(
                          (ev) => `
                            <li>
                              <strong>${escapeHtml(ev.stage.toUpperCase())}</strong>
                              (${escapeHtml(ev.createdAt)}) —
                              Cost: <strong>${formatRupees(ev.cost || 0)}</strong>
                              ${ev.notes ? `<br/><span>${escapeHtml(ev.notes)}</span>` : ''}
                            </li>
                          `
                        )
                        .join('');

                return `
                  <div class="damage-box">
                    <div class="row-between">
                      <strong>${escapeHtml(damage.title)}</strong>
                      <span class="pill">${escapeHtml(damage.severity.toUpperCase())} • ${escapeHtml(damage.status.toUpperCase())}</span>
                    </div>
                    <div class="meta">
                      Logged: ${escapeHtml(damage.createdAt)} | Updated: ${escapeHtml(damage.updatedAt)} | Timeline Cost: ${formatRupees(damageCost)}
                    </div>
                    <ul>${timelineHtml}</ul>
                  </div>
                `;
              })
              .join('');

      const photosHtml =
        roomPhotos.length === 0
          ? ''
          : `
            <div class="photo-grid">
              ${roomPhotos
                .map(
                  (photo) => `
                    <div class="photo-card">
                      <img src="${escapeHtml(photo.uri)}" alt="Damage photo" />
                      <div class="meta">
                        <strong>Captured:</strong> ${escapeHtml(photo.takenAt)}<br/>
                        ${photo.location ? `<strong>Location:</strong> ${escapeHtml(photo.location)}<br/>` : ''}
                        ${photo.sha256 ? `<strong>SHA-256:</strong> ${escapeHtml(photo.sha256)}<br/>` : ''}
                        ${photo.caption ? escapeHtml(photo.caption) : ''}
                      </div>
                    </div>
                  `
                )
                .join('')}
            </div>
          `;

      return `
        <section class="card">
          <h2>${escapeHtml(room.name)} ${room.floor ? `<span class="muted">(${escapeHtml(room.floor)})</span>` : ''}</h2>
          ${damagesHtml}
          ${photosHtml}
        </section>
      `;
    })
    .join('');

  const unassignedPhotos = data.photos.filter((p) => p.roomId === null);
  const generalPhotosHtml =
    unassignedPhotos.length === 0
      ? ''
      : `
        <section class="card">
          <h2>Captured Evidence Photos (General)</h2>
          <div class="photo-grid">
            ${unassignedPhotos
              .map(
                (photo) => `
                  <div class="photo-card">
                    <img src="${escapeHtml(photo.uri)}" alt="Captured evidence" />
                    <div class="meta">
                      <strong>Captured:</strong> ${escapeHtml(photo.takenAt)}<br/>
                      ${photo.location ? `<strong>Location:</strong> ${escapeHtml(photo.location)}<br/>` : ''}
                      ${photo.sha256 ? `<strong>SHA-256:</strong> ${escapeHtml(photo.sha256)}<br/>` : ''}
                      ${photo.caption ? escapeHtml(photo.caption) : ''}
                    </div>
                  </div>
                `
              )
              .join('')}
          </div>
        </section>
      `;

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Claim-Ready Damage Report</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; color: #0F172A; margin: 24px; line-height: 1.45; }
          h1 { color: #1E3A8A; margin-bottom: 4px; }
          h2 { color: #1E3A8A; border-bottom: 1px solid #CBD5E1; padding-bottom: 4px; margin-top: 0; }
          .muted { color: #475569; font-size: 13px; }
          .card { border: 1px solid #CBD5E1; border-radius: 10px; padding: 14px; margin-bottom: 16px; page-break-inside: avoid; }
          .summary-grid { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; }
          .stat { flex: 1; min-width: 140px; background: #F1F5F9; border-radius: 8px; padding: 10px; }
          .damage-box { border-top: 1px solid #E2E8F0; padding-top: 10px; margin-top: 10px; }
          .row-between { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
          .pill { background: #DBEAFE; color: #1E3A8A; font-size: 11px; font-weight: bold; padding: 3px 8px; border-radius: 999px; }
          .meta { font-size: 12px; color: #334155; margin-top: 4px; word-break: break-all; }
          .photo-grid { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 10px; }
          .photo-card { width: 47%; border: 1px solid #CBD5E1; border-radius: 8px; padding: 8px; box-sizing: border-box; }
          .photo-card img { width: 100%; height: 150px; object-fit: cover; border-radius: 6px; }
          ul { margin: 6px 0 0 18px; padding: 0; font-size: 13px; }
          li { margin-bottom: 4px; }
        </style>
      </head>
      <body>
        <h1>Claim-Ready Damage &amp; Recovery Report</h1>
        <p class="muted">Generated: ${escapeHtml(data.generatedAt)}</p>

        <section class="card">
          <h2>Executive Summary &amp; Rupee Ledger</h2>
          <div class="summary-grid">
            <div class="stat"><div class="muted">Total Damages</div><strong>${data.damages.length}</strong></div>
            <div class="stat"><div class="muted">Weighted Recovery</div><strong>${recovery.percentage}%</strong></div>
            <div class="stat"><div class="muted">Estimated Loss</div><strong>${formatRupees(totalLoss)}</strong></div>
            <div class="stat"><div class="muted">Repair Spending</div><strong>${formatRupees(totalRepair)}</strong></div>
            <div class="stat"><div class="muted">Relief / Insurance</div><strong>${formatRupees(totalRelief)}</strong></div>
            <div class="stat"><div class="muted">Net Impact</div><strong>${formatRupees(totalLoss + totalRepair - totalRelief)}</strong></div>
          </div>
        </section>

        ${roomSections}
        ${generalPhotosHtml}
      </body>
    </html>
  `;
}

export async function generateAndShareClaimPdf(): Promise<{
  uri: string | null;
  shared: boolean;
}> {
  const [rooms, damages, photos, ledgerEntries] = await Promise.all([
    roomsRepository.list().catch(() => []),
    damagesRepository.list().catch(() => []),
    photosRepository.list().catch(() => []),
    ledgerRepository.list().catch(() => []),
  ]);

  const timelineByDamage: Record<number, DamageTimelineEvent[]> = {};
  await Promise.all(
    damages.map(async (damage) => {
      timelineByDamage[damage.id] = await damageTimelineRepository
        .listByDamage(damage.id)
        .catch(() => []);
    })
  );

  const html = buildClaimReportHtml({
    generatedAt: new Date().toISOString(),
    rooms,
    damages,
    photos,
    ledgerEntries,
    timelineByDamage,
  });

  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return { uri: null, shared: true };
  }

  const { uri } = await Print.printToFileAsync({ html });
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Share Claim-Ready PDF',
      UTI: 'com.adobe.pdf',
    });
    return { uri, shared: true };
  }

  return { uri, shared: false };
}
