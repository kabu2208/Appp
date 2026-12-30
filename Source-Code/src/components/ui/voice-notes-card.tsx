import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { SurfaceCard } from '@/components/ui/surface-card';
import { TouchButton } from '@/components/ui/touch-button';
import { Radius, Spacing, TouchTarget, Typography } from '@/constants/theme';
import { voiceNotesRepository, type VoiceNote } from '@/db';
import { useTheme } from '@/hooks/use-theme';

function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function VoiceNotesCard() {
  const colors = useTheme();
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);

  const [notes, setNotes] = useState<VoiceNote[]>([]);
  const [titleInput, setTitleInput] = useState('');
  const [activeNoteId, setActiveNoteId] = useState<number | null>(null);
  const [activeUri, setActiveUri] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [usingMemoryFallback, setUsingMemoryFallback] = useState(false);

  const player = useAudioPlayer(activeUri);
  const playerStatus = useAudioPlayerStatus(player);

  const loadNotes = useCallback(async () => {
    try {
      const existing = await voiceNotesRepository.list();
      setNotes(existing);
      setUsingMemoryFallback(false);
    } catch {
      setUsingMemoryFallback(true);
    }
  }, []);

  useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

  useEffect(() => {
    if (playerStatus.didJustFinish) {
      setActiveNoteId(null);
    }
  }, [playerStatus.didJustFinish]);

  const startRecording = async () => {
    setFeedback(null);
    try {
      const currentPermission = await AudioModule.getRecordingPermissionsAsync();
      let granted = currentPermission.granted;
      if (!granted) {
        if (!currentPermission.canAskAgain) {
          setFeedback(
            'Microphone permission is blocked in device settings. Enable it to record voice notes.'
          );
          return;
        }
        const requested = await AudioModule.requestRecordingPermissionsAsync();
        granted = requested.granted;
      }
      if (!granted) {
        setFeedback('Microphone permission is required to record a voice note.');
        return;
      }

      await setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: true,
      });

      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
    } catch {
      setFeedback('Could not start audio recording on this device.');
    }
  };

  const stopRecording = async () => {
    setFeedback(null);
    try {
      const durationMs = recorderState.durationMillis ?? 0;
      await audioRecorder.stop();
      const uri = audioRecorder.uri;

      await setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: false,
      });

      if (!uri) {
        setFeedback('Recording stopped, but no audio file was produced.');
        return;
      }

      const noteTitle =
        titleInput.trim() || `Voice Note ${notes.length + 1}`;
      setTitleInput('');

      if (usingMemoryFallback) {
        const created: VoiceNote = {
          id: Date.now(),
          roomId: null,
          title: noteTitle,
          uri,
          durationMs,
          createdAt: new Date().toISOString(),
        };
        setNotes((prev) => [created, ...prev]);
        setFeedback('Voice note saved.');
        return;
      }

      const created = await voiceNotesRepository.create({
        title: noteTitle,
        uri,
        durationMs,
      });
      setNotes((prev) => [created, ...prev]);
      setFeedback('Voice note saved.');
    } catch {
      setFeedback('Failed to save voice note.');
    }
  };

  const handlePlayToggle = (note: VoiceNote) => {
    setFeedback(null);
    if (activeNoteId === note.id && playerStatus.playing) {
      player.pause();
      return;
    }

    if (activeNoteId === note.id && activeUri === note.uri) {
      player.seekTo(0);
      player.play();
      return;
    }

    setActiveNoteId(note.id);
    setActiveUri(note.uri);
    player.replace({ uri: note.uri });
    player.play();
  };

  const handleDeleteNote = async (note: VoiceNote) => {
    if (activeNoteId === note.id) {
      player.pause();
      setActiveNoteId(null);
      setActiveUri(null);
    }

    if (usingMemoryFallback) {
      setNotes((prev) => prev.filter((item) => item.id !== note.id));
      return;
    }

    await voiceNotesRepository.remove(note.id);
    setNotes((prev) => prev.filter((item) => item.id !== note.id));
  };

  return (
    <SurfaceCard>
      <ThemedText type="heading">Voice Notes</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Record quick audio notes with playback and delete.
      </ThemedText>

      <TextInput
        value={titleInput}
        onChangeText={setTitleInput}
        placeholder="Note title (optional)"
        placeholderTextColor={colors.textSecondary}
        accessibilityLabel="Voice note title"
        style={[
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.surfaceElevated,
            borderColor: colors.border,
          },
        ]}
      />

      <TouchButton
        label={
          recorderState.isRecording
            ? `Stop Recording (${formatDuration(recorderState.durationMillis ?? 0)})`
            : 'Record Voice Note'
        }
        variant={recorderState.isRecording ? 'danger' : 'primary'}
        fullWidth
        onPress={() =>
          void (recorderState.isRecording ? stopRecording() : startRecording())
        }
      />

      {feedback && (
        <ThemedText type="smallBold" themeColor="accentText">
          {feedback}
        </ThemedText>
      )}

      {notes.length === 0 ? (
        <ThemedText type="small" themeColor="textSecondary">
          No voice notes recorded yet.
        </ThemedText>
      ) : (
        <View style={styles.list}>
          {notes.map((note) => {
            const isPlayingThis = activeNoteId === note.id && playerStatus.playing;
            return (
              <View
                key={note.id}
                style={[styles.noteRow, { borderColor: colors.border }]}>
                <View style={styles.noteMeta}>
                  <ThemedText type="label">{note.title}</ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary">
                    Duration: {formatDuration(note.durationMs)} • {note.createdAt}
                  </ThemedText>
                </View>

                <View style={styles.noteActions}>
                  <TouchButton
                    label={isPlayingThis ? 'Pause' : 'Play'}
                    variant="secondary"
                    style={styles.actionBtn}
                    onPress={() => handlePlayToggle(note)}
                  />
                  <TouchButton
                    label="Delete"
                    variant="outline"
                    style={styles.actionBtn}
                    onPress={() => void handleDeleteNote(note)}
                  />
                </View>
              </View>
            );
          })}
        </View>
      )}
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  input: {
    ...Typography.body,
    minHeight: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
  },
  list: {
    gap: Spacing.three,
  },
  noteRow: {
    borderTopWidth: 1,
    paddingTop: Spacing.three,
    gap: Spacing.two,
  },
  noteMeta: {
    gap: Spacing.half,
  },
  noteActions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  actionBtn: {
    flex: 1,
  },
});
