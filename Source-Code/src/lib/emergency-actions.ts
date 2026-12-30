import * as Location from 'expo-location';
import * as SecureStore from 'expo-secure-store';
import * as SMS from 'expo-sms';
import { Alert, Linking, Platform } from 'react-native';

export type EmergencyNumber = {
  number: string;
  label: string;
  description: string;
};

export const INDIA_EMERGENCY_NUMBERS: readonly EmergencyNumber[] = [
  {
    number: '112',
    label: 'Call 112',
    description: 'National Emergency Number (All-in-one)',
  },
  {
    number: '101',
    label: 'Call 101',
    description: 'Fire Services',
  },
  {
    number: '108',
    label: 'Call 108',
    description: 'Ambulance / Medical Emergency',
  },
  {
    number: '1078',
    label: 'Call 1078',
    description: 'NDMA Disaster Management Helpline',
  },
];

export type FamilyContact = {
  id: string;
  name: string;
  phone: string;
};

const FAMILY_CONTACTS_KEY = 'slate_signal_family_contacts';
let webContactsMemory: FamilyContact[] = [];

export async function loadFamilyContacts(): Promise<FamilyContact[]> {
  try {
    let raw: string | null = null;
    if (Platform.OS === 'web') {
      raw = typeof window !== 'undefined' ? window.localStorage.getItem(FAMILY_CONTACTS_KEY) : null;
      if (!raw) return webContactsMemory;
    } else {
      raw = await SecureStore.getItemAsync(FAMILY_CONTACTS_KEY);
    }
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is FamilyContact =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as FamilyContact).id === 'string' &&
        typeof (item as FamilyContact).name === 'string' &&
        typeof (item as FamilyContact).phone === 'string'
    );
  } catch {
    return [];
  }
}

export async function saveFamilyContacts(contacts: FamilyContact[]): Promise<void> {
  const serialized = JSON.stringify(contacts);
  try {
    if (Platform.OS === 'web') {
      webContactsMemory = contacts;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(FAMILY_CONTACTS_KEY, serialized);
      }
      return;
    }
    await SecureStore.setItemAsync(FAMILY_CONTACTS_KEY, serialized);
  } catch {
    // Keep going even if storage fails
  }
}

export async function dialEmergencyNumber(number: string, label: string): Promise<void> {
  const url = `tel:${number}`;
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
      return;
    }
  } catch {
    // Fall through to alert
  }
  Alert.alert(label, `Dial ${number} from your phone dialer.`);
}

export async function getCurrentLocationSummary(): Promise<string> {
  try {
    const current = await Location.getForegroundPermissionsAsync();
    let granted = current.granted;
    if (!granted) {
      if (!current.canAskAgain) {
        return 'Location permission denied in system settings.';
      }
      const requested = await Location.requestForegroundPermissionsAsync();
      granted = requested.granted;
    }
    if (!granted) {
      return 'Location permission not granted.';
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    const lat = position.coords.latitude.toFixed(5);
    const lon = position.coords.longitude.toFixed(5);
    return `${lat}, ${lon} (https://maps.google.com/?q=${lat},${lon})`;
  } catch {
    return 'Location unavailable right now.';
  }
}

export function buildSafetySmsBody(params: {
  hasHazard: boolean;
  allAnswered: boolean;
  flaggedHazards: string[];
  locationText: string | null;
}): string {
  let safetyLine = 'Safety check not completed yet — please check on me.';
  if (params.hasHazard) {
    safetyLine = `UNSAFE / DO NOT ENTER. Hazards: ${params.flaggedHazards.join(', ')}.`;
  } else if (params.allAnswered) {
    safetyLine = 'I am currently SAFE.';
  }

  const locationLine = params.locationText
    ? `Location: ${params.locationText}`
    : 'Location: Not attached yet.';

  return `Emergency Update: ${safetyLine}\n${locationLine}`;
}

export async function openSafetySmsDraft(
  recipients: string[],
  body: string
): Promise<'opened' | 'unavailable'> {
  try {
    const available = await SMS.isAvailableAsync();
    if (available) {
      await SMS.sendSMSAsync(recipients, body);
      return 'opened';
    }
  } catch {
    // Fall through to sms: URI fallback
  }

  const separator = Platform.OS === 'ios' ? '&' : '?';
  const addresses = recipients.join(',');
  const uri = `sms:${addresses}${separator}body=${encodeURIComponent(body)}`;
  try {
    const canOpen = await Linking.canOpenURL(uri);
    if (canOpen) {
      await Linking.openURL(uri);
      return 'opened';
    }
  } catch {
    // Fall through to alert
  }

  return 'unavailable';
}
