import * as LocalAuthentication from 'expo-local-authentication';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, Platform } from 'react-native';

import {
  clearStoredPinHash,
  getBiometricsEnabled,
  getStoredPinHash,
  saveBiometricsEnabled,
  savePinHash,
  verifyStoredPin,
} from '@/lib/lock-storage';

type AppLockContextValue = {
  isHydrated: boolean;
  /** True when either a PIN or biometrics lock is configured. */
  isEnabled: boolean;
  hasPin: boolean;
  biometricsEnabled: boolean;
  biometricsAvailable: boolean;
  /** True when the lock overlay should currently guard non-emergency screens. */
  isLocked: boolean;
  /** True when the user entered Safety/Emergency mode to bypass the lock. */
  emergencyBypass: boolean;
  setPin: (pin: string) => Promise<void>;
  removePin: () => Promise<void>;
  setBiometricsEnabled: (enabled: boolean) => Promise<boolean>;
  unlockWithPin: (pin: string) => Promise<boolean>;
  unlockWithBiometrics: () => Promise<boolean>;
  lockApp: () => void;
  /** Immediately bypasses the lock so safety and emergency screens are never blocked. */
  enterEmergencyBypass: () => void;
  exitEmergencyBypass: () => void;
};

const AppLockContext = createContext<AppLockContextValue | null>(null);

export function AppLockProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [hasPin, setHasPin] = useState(false);
  const [biometricsEnabled, setBiometricsEnabledState] = useState(false);
  const [biometricsAvailable, setBiometricsAvailable] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [emergencyBypass, setEmergencyBypass] = useState(false);
  const appStateRef = useRef<string>(AppState.currentState ?? 'active');

  const isEnabled = hasPin || biometricsEnabled;

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const [storedHash, storedBio] = await Promise.all([
          getStoredPinHash(),
          getBiometricsEnabled(),
        ]);

        let bioReady = false;
        if (Platform.OS !== 'web') {
          const [hasHardware, isEnrolled] = await Promise.all([
            LocalAuthentication.hasHardwareAsync(),
            LocalAuthentication.isEnrolledAsync(),
          ]);
          bioReady = hasHardware && isEnrolled;
        }

        if (!active) return;

        const pinPresent = Boolean(storedHash);
        const bioActive = Boolean(storedBio && bioReady);
        setHasPin(pinPresent);
        setBiometricsAvailable(bioReady);
        setBiometricsEnabledState(bioActive);
        setIsLocked(pinPresent || bioActive);
      } finally {
        if (active) {
          setIsHydrated(true);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Re-lock on background -> foreground, unless in Emergency/Safety bypass mode.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      const wasBackground = appStateRef.current.match(/inactive|background/);
      if (wasBackground && nextState === 'active' && isEnabled && !emergencyBypass) {
        setIsLocked(true);
      }
      appStateRef.current = nextState;
    });

    return () => subscription.remove();
  }, [isEnabled, emergencyBypass]);

  const setPin = useCallback(async (pin: string) => {
    if (!/^\d{4}$/.test(pin)) {
      throw new Error('PIN must be exactly 4 digits.');
    }
    await savePinHash(pin);
    setHasPin(true);
  }, []);

  const removePin = useCallback(async () => {
    await clearStoredPinHash();
    setHasPin(false);
    if (!biometricsEnabled) {
      setIsLocked(false);
      setEmergencyBypass(false);
    }
  }, [biometricsEnabled]);

  const setBiometricsEnabled = useCallback(
    async (enabled: boolean): Promise<boolean> => {
      if (enabled && !biometricsAvailable) {
        return false;
      }
      if (enabled && Platform.OS !== 'web') {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Confirm fingerprint to enable unlock',
          cancelLabel: 'Cancel',
          disableDeviceFallback: false,
        });
        if (!result.success) {
          return false;
        }
      }
      await saveBiometricsEnabled(enabled);
      setBiometricsEnabledState(enabled);
      if (!enabled && !hasPin) {
        setIsLocked(false);
        setEmergencyBypass(false);
      }
      return true;
    },
    [biometricsAvailable, hasPin]
  );

  const unlockWithPin = useCallback(async (pin: string): Promise<boolean> => {
    const valid = await verifyStoredPin(pin);
    if (valid) {
      setIsLocked(false);
      setEmergencyBypass(false);
    }
    return valid;
  }, []);

  const unlockWithBiometrics = useCallback(async (): Promise<boolean> => {
    if (!biometricsAvailable || !biometricsEnabled || Platform.OS === 'web') {
      return false;
    }
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Unlock Slate Signal',
      cancelLabel: 'Use PIN or Emergency',
      disableDeviceFallback: false,
    });
    if (result.success) {
      setIsLocked(false);
      setEmergencyBypass(false);
      return true;
    }
    return false;
  }, [biometricsAvailable, biometricsEnabled]);

  const lockApp = useCallback(() => {
    if (isEnabled && !emergencyBypass) {
      setIsLocked(true);
    }
  }, [isEnabled, emergencyBypass]);

  const enterEmergencyBypass = useCallback(() => {
    setEmergencyBypass(true);
    setIsLocked(false);
  }, []);

  const exitEmergencyBypass = useCallback(() => {
    setEmergencyBypass(false);
  }, []);

  const value = useMemo<AppLockContextValue>(
    () => ({
      isHydrated,
      isEnabled,
      hasPin,
      biometricsEnabled,
      biometricsAvailable,
      isLocked,
      emergencyBypass,
      setPin,
      removePin,
      setBiometricsEnabled,
      unlockWithPin,
      unlockWithBiometrics,
      lockApp,
      enterEmergencyBypass,
      exitEmergencyBypass,
    }),
    [
      isHydrated,
      isEnabled,
      hasPin,
      biometricsEnabled,
      biometricsAvailable,
      isLocked,
      emergencyBypass,
      setPin,
      removePin,
      setBiometricsEnabled,
      unlockWithPin,
      unlockWithBiometrics,
      lockApp,
      enterEmergencyBypass,
      exitEmergencyBypass,
    ]
  );

  return <AppLockContext.Provider value={value}>{children}</AppLockContext.Provider>;
}

export function useAppLock(): AppLockContextValue {
  const ctx = useContext(AppLockContext);
  if (!ctx) {
    throw new Error('useAppLock must be used inside <AppLockProvider>');
  }
  return ctx;
}
