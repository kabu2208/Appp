import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export function isValidExpiryDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T09:00:00`);
  return !Number.isNaN(date.getTime());
}

export function getExpiryStatus(expiryDate: string | null): 'expired' | 'soon' | 'ok' | 'none' {
  if (!expiryDate || !isValidExpiryDate(expiryDate)) {
    return 'none';
  }
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const expiry = new Date(`${expiryDate}T00:00:00`).getTime();
  const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'expired';
  if (diffDays <= 14) return 'soon';
  return 'ok';
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return true;
  }
  if (!current.canAskAgain) {
    return false;
  }
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function scheduleExpiryReminder(
  itemTitle: string,
  expiryDate: string,
  daysBefore = 7
): Promise<string | null> {
  if (Platform.OS === 'web' || !isValidExpiryDate(expiryDate)) {
    return null;
  }

  const granted = await requestNotificationPermission();
  if (!granted) {
    return null;
  }

  const expiry = new Date(`${expiryDate}T09:00:00`);
  const triggerDate = new Date(expiry.getTime() - daysBefore * 24 * 60 * 60 * 1000);
  const now = Date.now();

  // If already inside the reminder window, remind in 60 seconds so the user still gets notified.
  const finalDate =
    triggerDate.getTime() > now + 10_000
      ? triggerDate
      : new Date(now + 60_000);

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Go-Bag Expiry Reminder',
      body: `${itemTitle} expires on ${expiryDate}. Replace or check it soon.`,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: finalDate,
    },
  });
}

export async function cancelReminder(reminderId: string | null): Promise<void> {
  if (Platform.OS === 'web' || !reminderId) {
    return;
  }
  await Notifications.cancelScheduledNotificationAsync(reminderId).catch(() => {
    // Ignore if notification already fired or was removed
  });
}
