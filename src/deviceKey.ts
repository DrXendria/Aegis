import { invoke } from '@tauri-apps/api/core';
import { deriveKeyFromMasterPassword } from './crypto';
import { deriveSaltForAccountId, readVaultFile, verifyOrInitMasterKey, type LocalAccount } from './localStore';

const marker = (accountId: string) => `aegis_device_key_${accountId}`;
export const hasDeviceKey = (id: string) => localStorage.getItem(marker(id)) === 'enabled';

export async function forgetDeviceKey(accountId: string) {
  if (!hasDeviceKey(accountId)) return;
  localStorage.removeItem(marker(accountId));
  await invoke('device_key', { action: 'remove', accountId }).catch(() => {});
}

export async function enrollDeviceKey(accountId: string, password: string) {
  if (hasDeviceKey(accountId)) return;
  const key = await deriveKeyFromMasterPassword(password, deriveSaltForAccountId(accountId), true);
  if (typeof key === "string") throw new Error("Mobile device key required");
  const bytes = new Uint8Array(await crypto.subtle.exportKey('raw', key));
  try {
    await invoke('device_key', { action: 'enroll', accountId, value: btoa(String.fromCharCode(...bytes)) });
    localStorage.setItem(marker(accountId), 'enabled');
  } finally {
    bytes.fill(0);
  }
}

export async function unlockWithDevice(account: LocalAccount) {
  const accountId = account.id;
  const value = await invoke<string | null>('device_key', { action: 'retrieve', accountId });
  if (!value) throw new Error('Device key unavailable');
  const bytes = Uint8Array.from(atob(value), c => c.charCodeAt(0));
  try {
    const key = await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt']);
    const vault = await readVaultFile(accountId);
    if (!vault || !(await verifyOrInitMasterKey(account, key)).valid) {
      await forgetDeviceKey(accountId);
      throw new Error('Device key no longer matches the vault');
    }
    return key;
  } finally {
    bytes.fill(0);
  }
}
