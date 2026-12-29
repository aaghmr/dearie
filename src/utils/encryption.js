/**
 * Client-side AES-GCM 256-bit End-to-End Encryption helpers.
 * Uses the Web Crypto API built directly into modern browsers.
 */

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

const toBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

const fromBase64 = (base64) => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

/**
 * Derives an AES-GCM 256-bit CryptoKey from a password and salt using PBKDF2.
 */
export async function deriveKey(password, saltBase64) {
  const salt = saltBase64
    ? fromBase64(saltBase64)
    : crypto.getRandomValues(new Uint8Array(16));

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );

  return { key, saltBase64: toBase64(salt) };
}

/**
 * Encrypts a JSON-serializable object into a base64 payload + IV.
 */
export async function encryptPayload(data, key) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = textEncoder.encode(JSON.stringify(data));
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded
  );
  return {
    iv: toBase64(iv),
    data: toBase64(cipherBuffer)
  };
}

/**
 * Decrypts a base64 payload + IV back into its original JS object.
 */
export async function decryptPayload(encrypted, key) {
  if (!encrypted || !encrypted.iv || !encrypted.data) return null;
  const iv = fromBase64(encrypted.iv);
  const cipherBytes = fromBase64(encrypted.data);
  const plainBuffer = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    cipherBytes
  );
  return JSON.parse(textDecoder.decode(plainBuffer));
}
