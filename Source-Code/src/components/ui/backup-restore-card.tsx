import React, { useState } from 'react';
import { Alert, Platform, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { SurfaceCard } from '@/components/ui/surface-card';
import { TouchButton } from '@/components/ui/touch-button';
import { Spacing } from '@/constants/theme';
import {
  exportBackupZip,
  pickAndValidateBackupZip,
  restoreValidatedBackup,
  type PickedBackup,
} from '@/lib/backup-zip';

type BackupRestoreCardProps = {
  onDataChanged?: () => void;
};

export function BackupRestoreCard({ onDataChanged }: BackupRestoreCardProps) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleExport = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const result = await exportBackupZip();
      setFeedback(
        `Exported ${result.filename} (${result.counts.damages} damages, ${result.counts.photos} photos, ${result.counts.ledgerEntries} ledger entries).`
      );
    } catch (error) {
      setFeedback(
        error instanceof Error ? error.message : 'Failed to create backup ZIP.'
      );
    } finally {
      setBusy(false);
    }
  };

  const confirmAndRestore = async (picked: PickedBackup) => {
    const c = picked.payload.manifest.counts;
    const message =
      `Restoring "${picked.filename}" will OVERWRITE all current rooms, damages, timelines, photos, Go-Bag items, voice notes, and rupee ledger entries on this device.\n\n` +
      `Backup contains: ${c.rooms} rooms, ${c.damages} damages, ${c.photos} photos, ${c.ledgerEntries} ledger entries.\n\n` +
      `Continue and overwrite current data?`;

    if (Platform.OS === 'web') {
      const confirmed =
        typeof window !== 'undefined' ? window.confirm(message) : false;
      if (!confirmed) {
        setFeedback('Restore cancelled. Current data was not changed.');
        return;
      }
      setBusy(true);
      try {
        await restoreValidatedBackup(picked);
        onDataChanged?.();
        setFeedback('Backup restored successfully.');
      } catch (error) {
        setFeedback(
          error instanceof Error ? error.message : 'Restore failed. Data unchanged.'
        );
      } finally {
        setBusy(false);
      }
      return;
    }

    Alert.alert(
      'Overwrite Existing Data?',
      message,
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () =>
            setFeedback('Restore cancelled. Current data was not changed.'),
        },
        {
          text: 'Overwrite & Restore',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              setBusy(true);
              try {
                await restoreValidatedBackup(picked);
                onDataChanged?.();
                setFeedback('Backup restored successfully.');
              } catch (error) {
                setFeedback(
                  error instanceof Error
                    ? error.message
                    : 'Restore failed. Existing data was kept safe.'
                );
              } finally {
                setBusy(false);
              }
            })();
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleRestore = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const picked = await pickAndValidateBackupZip();
      setBusy(false);
      if (!picked) {
        return;
      }
      await confirmAndRestore(picked);
    } catch (error) {
      setBusy(false);
      setFeedback(
        error instanceof Error
          ? error.message
          : 'Could not read or validate backup ZIP.'
      );
    }
  };

  return (
    <SurfaceCard>
      <ThemedText type="heading">Backup &amp; Restore (ZIP)</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Save all data and photos into one ZIP file. Restoring always shows an
        overwrite warning before replacing existing data.
      </ThemedText>

      <View style={{ gap: Spacing.two }}>
        <TouchButton
          label={busy ? 'Working...' : 'Export Backup (.zip)'}
          variant="secondary"
          fullWidth
          disabled={busy}
          onPress={() => void handleExport()}
        />
        <TouchButton
          label="Restore Backup (.zip)"
          variant="outline"
          fullWidth
          disabled={busy}
          onPress={() => void handleRestore()}
        />
      </View>

      {feedback && (
        <ThemedText type="smallBold" themeColor="accentText">
          {feedback}
        </ThemedText>
      )}
    </SurfaceCard>
  );
}
