import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const PIN_HASH_KEY = 'slate_signal_lock_pin_hash';
const BIOMETRICS_ENABLED_KEY = 'slate_signal_lock_biometrics';

// In-memory fallback for web environments without SecureStore
const memoryFallback = new Map<string, string>();

async function readItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return typeof window !== 'undefined' ? window.localStorage.getItem(key) : memoryFallback.get(key) ?? null;
    } catch {
      return memoryFallback.get(key) ?? null;
    }
  }
  return SecureStore.getItemAsync(key);
}

async function writeItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch {
      // fall through to memory fallback
    }
    memoryFallback.set(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
        return;
      }
    } catch {
      // fall through to memory fallback
    }
    memoryFallback.delete(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export async function hashPin(pin: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `slate-signal:${pin}`);
}

export async function savePinHash(pin: string): Promise<void> {
  const hash = await hashPin(pin);
  await writeItem(PIN_HASH_KEY, hash);
}

export async function getStoredPinHash(): Promise<string | null> {
  return readItem(PIN_HASH_KEY);
}

export async function clearStoredPinHash(): Promise<void> {
  await deleteItem(PIN_HASH_KEY);
}

export async function verifyStoredPin(pin: string): Promise<boolean> {
  const stored = await getStoredPinHash();
  if (!stored) return false;
  const candidate = await hashPin(pin);
  return candidate === stored;
}

export async function saveBiometricsEnabled(enabled: boolean): Promise<void> {
  await writeItem(BIOMETRICS_ENABLED_KEY, enabled ? '1' : '0');
}

export async function getBiometricsEnabled(): Promise<boolean> {
  const val = await readItem(BIOMETRICS_ENABLED_KEY);
  return val === '1';
}
