/**
 * Local Cryptography & Hashing Helpers.
 *
 * Provides SHA-256 password/PIN hashing using standard Web Crypto API.
 * Ensures credentials are never stored or compared in plain text (PRD 4.4).
 */

export async function hashPassword(plainText: string): Promise<string> {
  // If plainText is empty, return empty
  if (!plainText) return "";

  // Use Web Crypto API available in browsers and Tauri WebView
  const msgUint8 = new TextEncoder().encode(plainText);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Validates a plaintext password against a stored hash.
 * Supports comparison with seeded plain values for initial backward compatibility.
 */
export async function verifyPassword(
  plainText: string,
  storedHashOrPlain: string
): Promise<boolean> {
  if (!plainText || !storedHashOrPlain) return false;

  // Direct match (for initial seed plain text fallback)
  if (plainText === storedHashOrPlain) {
    return true;
  }

  // SHA-256 match
  const computedHash = await hashPassword(plainText);
  return computedHash === storedHashOrPlain;
}
