import { invoke } from '@tauri-apps/api/core';

export type VaultKey = CryptoKey | string;
let desktop: Promise<boolean> | undefined;

// A failed native call must never silently downgrade desktop key handling.
export function desktopCrypto() {
  if (typeof window === 'undefined' || !('__TAURI_INTERNALS__' in window)) return false;
  return desktop ??= invoke<boolean>('desktop_crypto');
}

export function nativeCrypto<T>(op: string, fields: Record<string, unknown> = {}) {
  return invoke<T>('vault_crypto', { request: { ...fields, op } });
}
