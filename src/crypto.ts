// Zero-Knowledge Architecture Cryptography Core
// Using Web Crypto API for high performance and native security without external dependencies.

// Utility to generate a random initialization vector
export const generateIV = () => window.crypto.getRandomValues(new Uint8Array(12));

// Utility to generate a salt for PBKDF2
export const generateSalt = () => window.crypto.getRandomValues(new Uint8Array(16));

// Derive an AES-GCM key from the master password using PBKDF2
export const deriveKeyFromMasterPassword = async (
  password: string,
  salt: Uint8Array,
  extractable = false
): Promise<CryptoKey> => {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits", "deriveKey"]
  );

  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt as BufferSource,
      iterations: 600000, // OWASP recommended minimum for high security
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    extractable,
    ["encrypt", "decrypt"]
  );
};

const RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

// Generate a 120-bit cryptographic Recovery Key formatted as AEGIS-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX
export const generateRecoveryKey = (): string => {
  const random = window.crypto.getRandomValues(new Uint8Array(24));
  let chars = "";
  for (let i = 0; i < 24; i++) {
    chars += RECOVERY_ALPHABET[random[i] % RECOVERY_ALPHABET.length];
  }
  const groups = chars.match(/.{1,4}/g) || [chars];
  return `AEGIS-${groups.join("-")}`;
};

export const normalizeRecoveryKey = (input: string): string => {
  return input.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
};

export const wrapVaultKeyWithRecoveryKey = async (
  vaultKeyExtractable: CryptoKey,
  recoveryKeyString: string,
  saltBase64?: string
): Promise<{ ciphertext: string; iv: string; salt: string }> => {
  const salt = saltBase64 ? base64ToBytes(saltBase64) : generateSalt();
  const normalized = normalizeRecoveryKey(recoveryKeyString);
  const wrappingKey = await deriveKeyFromMasterPassword(normalized, salt, false);
  const rawVaultKey = new Uint8Array(await window.crypto.subtle.exportKey("raw", vaultKeyExtractable));
  const encrypted = await encryptData(bytesToBase64(rawVaultKey), wrappingKey);
  return {
    ciphertext: encrypted.ciphertext,
    iv: encrypted.iv,
    salt: bytesToBase64(salt),
  };
};

export const unwrapVaultKeyWithRecoveryKey = async (
  wrapped: { ciphertext: string; iv: string; salt: string },
  recoveryKeyString: string
): Promise<CryptoKey> => {
  const salt = base64ToBytes(wrapped.salt);
  const normalized = normalizeRecoveryKey(recoveryKeyString);
  const wrappingKey = await deriveKeyFromMasterPassword(normalized, salt, false);
  const rawBase64 = await decryptData(wrapped.ciphertext, wrapped.iv, wrappingKey);
  const rawBytes = base64ToBytes(rawBase64);
  return window.crypto.subtle.importKey(
    "raw",
    rawBytes as BufferSource,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
};

const bytesToBase64 = (bytes: Uint8Array): string => {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
};

const base64ToBytes = (base64: string): Uint8Array => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

// Derive a PBKDF2-SHA256 hash for local Layer-1 account password verification
export const hashPassword = async (
  password: string,
  saltBase64?: string
): Promise<{ hash: string; salt: string }> => {
  const salt = saltBase64 ? base64ToBytes(saltBase64) : generateSalt();
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );

  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: salt as BufferSource,
      iterations: 600000,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );

  return {
    hash: bytesToBase64(new Uint8Array(derivedBits)),
    salt: bytesToBase64(salt),
  };
};

export const verifyPassword = async (
  password: string,
  expectedHash: string,
  saltBase64: string
): Promise<boolean> => {
  const { hash } = await hashPassword(password, saltBase64);
  if (hash.length !== expectedHash.length) return false;
  let diff = 0;
  for (let i = 0; i < hash.length; i++) {
    diff |= hash.charCodeAt(i) ^ expectedHash.charCodeAt(i);
  }
  return diff === 0;
};

// Encrypt plaintext using the derived AES-GCM key
export const encryptData = async (plaintext: string, key: CryptoKey): Promise<{ ciphertext: string, iv: string }> => {
  const iv = generateIV();
  const enc = new TextEncoder();
  const encryptedBuf = await window.crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    key,
    enc.encode(plaintext)
  );

  // Convert buffer to base64 safely (chunked to avoid call stack overflow on large payloads)
  const ciphertext = bytesToBase64(new Uint8Array(encryptedBuf));
  const ivBase64 = bytesToBase64(iv);

  return { ciphertext, iv: ivBase64 };
};

// Decrypt ciphertext using the derived AES-GCM key
export const decryptData = async (ciphertextBase64: string, ivBase64: string, key: CryptoKey): Promise<string> => {
  try {
    const iv = base64ToBytes(ivBase64);
    const ciphertext = base64ToBytes(ciphertextBase64);

    const decryptedBuf = await window.crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: iv as BufferSource,
      },
      key,
      ciphertext as BufferSource
    );

    const dec = new TextDecoder();
    return dec.decode(decryptedBuf);
  } catch (error) {
    throw new Error("Invalid password or corrupted data.");
  }
};
