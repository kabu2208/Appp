import * as Crypto from 'expo-crypto';
import * as Location from 'expo-location';

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Computes a SHA-256 fingerprint of the photo's bytes when readable,
 * falling back to a SHA-256 digest of its URI and capture timestamp.
 */
export async function computePhotoSha256(
  uri: string,
  takenAt: string
): Promise<string> {
  try {
    const response = await fetch(uri);
    const buffer = await response.arrayBuffer();
    const digestBytes = await Crypto.digest(
      Crypto.CryptoDigestAlgorithm.SHA256,
      new Uint8Array(buffer)
    );
    return toHex(new Uint8Array(digestBytes));
  } catch {
    return Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      `${uri}|${takenAt}`
    );
  }
}

export async function getOptionalPhotoLocation(
  includeLocation: boolean
): Promise<string | null> {
  if (!includeLocation) {
    return null;
  }

  try {
    const existing = await Location.getForegroundPermissionsAsync();
    let granted = existing.granted;
    if (!granted && existing.canAskAgain) {
      const requested = await Location.requestForegroundPermissionsAsync();
      granted = requested.granted;
    }
    if (!granted) {
      return null;
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    const lat = position.coords.latitude.toFixed(5);
    const lon = position.coords.longitude.toFixed(5);
    return `${lat}, ${lon}`;
  } catch {
    return null;
  }
}
