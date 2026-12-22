import {
  decryptData,
  deriveKeyFromMasterPassword,
  encryptData,
  generateRecoveryKey,
  hashPassword,
  normalizeRecoveryKey,
  unwrapVaultKeyWithRecoveryKey,
  verifyPassword,
  wrapVaultKeyWithRecoveryKey,
} from './crypto';
import type { CustomCategory } from './categories';

export interface LocalAccount {
  id: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  recoveryHash?: string;
  recoverySalt?: string;
  userName?: string;
  language?: string;
  createdAt: number;
}

export interface EncryptedEntryDoc {
  v: 2;
  ciphertext: string;
  iv: string;
  updatedAt: number;
}

export interface VaultRecoveryBlock {
  ciphertext: string;
  iv: string;
  salt: string;
  createdAt: number;
}

export interface LocalVaultFile {
  appName: 'Aegis Vault';
  format: 'aegis-local-v2';
  accountId: string;
  keyCheck?: { ciphertext: string; iv: string };
  recovery?: VaultRecoveryBlock;
  userName: string;
  baseCurrency: string;
  language?: string;
  autoLockMinutes?: number;
  customCategories: CustomCategory[];
  entries: Record<string, EncryptedEntryDoc>;
  recentOperations?: string[];
  updatedAt: number;
}

const ERROR_CODE_TO_I18N: Record<string, string> = {
  ERR_STORE_DAMAGED: 'toast_vault_read_err',
  ERR_INVALID_EMAIL: 'err_invalid_email',
  ERR_PASS_SHORT: 'err_pass_short',
  ERR_EMAIL_EXISTS: 'err_email_exists',
  ERR_ACCOUNT_NOT_FOUND: 'err_account_not_found',
  ERR_WRONG_PROFILE_PASS: 'err_wrong_profile_pass',
  ERR_EMAIL_IN_USE: 'err_email_in_use',
  ERR_VAULT_NOT_FOUND: 'err_vault_not_found',
  ERR_WRONG_VAULT_PASS: 'err_wrong_vault_pass',
  INVALID_CREDENTIAL: 'login_err_invalid',
  NO_RECOVERY_KEY: 'rec_err_not_set',
  INVALID_RECOVERY_KEY: 'rec_err_invalid',
};

export function getLocalizedStoreError(
  err: unknown,
  t: (key: string) => string,
  fallbackKey: string
): string {
  const msg = err instanceof Error ? err.message : String(err || '');
  const mappedKey = ERROR_CODE_TO_I18N[msg];
  if (mappedKey) return t(mappedKey);
  return msg || t(fallbackKey);
}

const ACCOUNTS_FILE = 'accounts.json';
const SESSION_KEY = 'aegis_active_account_id';
const KEY_CHECK_SENTINEL = 'AEGIS_KEY_VALID_V2';

const vaultFilename = (accountId: string) => `vault_${accountId}.aegis`;

const isTauriRuntime = () =>
  typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

async function readLocalText(filename: string): Promise<string | null> {
  if (isTauriRuntime()) {
    const { invoke } = await import('@tauri-apps/api/core');
    return invoke<string | null>('read_local_file', { filename });
  }
  restoreInterruptedChange();
  return localStorage.getItem(`aegis_fs_${filename}`);
}

const recoveredFiles = new Set<string>();

async function writeLocalText(filename: string, content: string): Promise<void> {
  if (isTauriRuntime()) {
    const { invoke } = await import('@tauri-apps/api/core');
    await invoke<void>('write_local_file', { filename, content, preserveBackup: recoveredFiles.has(filename) });
    recoveredFiles.delete(filename);
    return;
  }
  const existing = localStorage.getItem(`aegis_fs_${filename}`);
  if (existing && !recoveredFiles.has(filename)) {
    localStorage.setItem(`aegis_fs_${filename}.bak`, existing);
  }
  localStorage.setItem(`aegis_fs_${filename}`, content);
  recoveredFiles.delete(filename);
}

export async function getVaultStorageDir(): Promise<string | null> {
  if (!isTauriRuntime()) return null;
  try {
    const { invoke } = await import('@tauri-apps/api/core');
    return await invoke<string>('get_vault_data_dir');
  } catch {
    return null;
  }
}

async function readAccounts(): Promise<LocalAccount[]> {
  return await readValidatedFile<LocalAccount[]>(ACCOUNTS_FILE, value =>
    Array.isArray(value) && value.every(a => a && typeof a.id === 'string' && typeof a.email === 'string')
  ) ?? [];
}

async function readValidatedFile<T>(filename: string, valid: (value: any) => boolean): Promise<T | null> {
  const primary = await readLocalText(filename);
  let found = false;
  for (const name of [filename, filename + '.bak']) {
    const raw = name === filename ? primary : await readLocalText(name);
    if (raw === null) continue;
    found = true;
    try {
      const value = JSON.parse(raw);
      if (valid(value)) {
        if (name !== filename) recoveredFiles.add(filename);
        else recoveredFiles.delete(filename);
        return value;
      }
    } catch {
      // Only malformed data can fall back to the previous version.
    }
  }
  if (found) throw new Error('ERR_STORE_DAMAGED');
  return null;
}

async function writeAccounts(accounts: LocalAccount[]): Promise<void> {
  await writeLocalText(ACCOUNTS_FILE, JSON.stringify(accounts, null, 2));
}

export async function getActiveAccount(): Promise<LocalAccount | null> {
  const activeId = localStorage.getItem(SESSION_KEY);
  if (!activeId) return null;
  const accounts = await readAccounts();
  return accounts.find((a) => a.id === activeId) || null;
}

export async function registerLocalAccount(
  emailInput: string,
  password: string
): Promise<LocalAccount> {
  const email = emailInput.trim().toLowerCase();
  if (!email || !email.includes('@')) {
    throw new Error('ERR_INVALID_EMAIL');
  }
  if (password.length < 6) {
    throw new Error('ERR_PASS_SHORT');
  }

  const accounts = await readAccounts();
  if (accounts.some((a) => a.email === email)) {
    throw new Error('ERR_EMAIL_EXISTS');
  }

  const { hash, salt } = await hashPassword(password);
  const id =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

  const newAccount: LocalAccount = {
    id,
    email,
    passwordHash: hash,
    passwordSalt: salt,
    userName: email.split('@')[0],
    createdAt: Date.now(),
  };

  await writeAccounts([...accounts, newAccount]);
  localStorage.setItem(SESSION_KEY, newAccount.id);
  return newAccount;
}

export async function signInLocalAccount(
  emailInput: string,
  password: string
): Promise<LocalAccount> {
  const email = emailInput.trim().toLowerCase();
  const accounts = await readAccounts();
  const account = accounts.find((a) => a.email === email);
  if (!account) {
    throw new Error('INVALID_CREDENTIAL');
  }

  const valid = await verifyPassword(password, account.passwordHash, account.passwordSalt);
  if (!valid) {
    throw new Error('INVALID_CREDENTIAL');
  }

  localStorage.setItem(SESSION_KEY, account.id);
  return account;
}

export function signOutLocalAccount(): void {
  localStorage.removeItem(SESSION_KEY);
}

export async function updateLocalAccountMeta(
  accountId: string,
  patch: { userName?: string; language?: string }
): Promise<void> {
  const accounts = await readAccounts();
  const updated = accounts.map((a) =>
    a.id === accountId ? { ...a, ...patch } : a
  );
  await writeAccounts(updated);
}

export async function readVaultFile(accountId: string): Promise<LocalVaultFile | null> {
  return readValidatedFile<LocalVaultFile>(vaultFilename(accountId), v =>
    v?.format === 'aegis-local-v2' && v.accountId === accountId &&
    typeof v.keyCheck?.ciphertext === 'string' && v.keyCheck.ciphertext.length > 0 &&
    typeof v.keyCheck.iv === 'string' && v.keyCheck.iv.length > 0 &&
    (v.recentOperations === undefined || (Array.isArray(v.recentOperations) &&
      v.recentOperations.every((id: unknown) => typeof id === 'string'))) &&
    v.entries && typeof v.entries === 'object' && !Array.isArray(v.entries) &&
    Object.values<EncryptedEntryDoc>(v.entries).every(doc =>
      typeof doc?.ciphertext === 'string' && doc.ciphertext.length > 0 &&
      typeof doc.iv === 'string' && doc.iv.length > 0)
  );
}

// Persist receipts together with the entry. A retry after a lost reply must
// not overwrite a later edit or recreate an entry the user has deleted.
export function applyEntryWrite(
  vault: LocalVaultFile, id: string, doc: EncryptedEntryDoc, operationId?: string
): LocalVaultFile | null {
  const receipts = vault.recentOperations ?? [];
  if (operationId && receipts.includes(operationId)) return null;
  return {
    ...vault,
    entries: { ...vault.entries, [id]: doc },
    ...(operationId ? { recentOperations: [...receipts.slice(-255), operationId] } : {}),
    updatedAt: Date.now(),
  };
}

export async function writeVaultFile(
  accountId: string,
  vault: LocalVaultFile
): Promise<void> {
  const filename = vaultFilename(accountId);
  const payload: LocalVaultFile = {
    ...vault,
    appName: 'Aegis Vault',
    format: 'aegis-local-v2',
    accountId,
    updatedAt: Date.now(),
  };
  await writeLocalText(filename, JSON.stringify(payload, null, 2));
}

const JOURNAL_KEY = 'aegis_fs_transaction';

function restoreInterruptedChange() {
  const raw = localStorage.getItem(JOURNAL_KEY);
  if (raw === null) return;
  const { filename, previous } = JSON.parse(raw);
  if (typeof filename !== 'string' || !/^vault_[a-zA-Z0-9_-]+\.aegis$/.test(filename) ||
      !Array.isArray(previous) || previous.length !== 4 ||
      !previous.every(x => x === null || typeof x === 'string')) throw new Error('ERR_STORE_DAMAGED');
  const keys = transactionKeys(filename);
  // Free space before restoring the original records.
  for (const [i, key] of keys.entries()) {
    if (previous[i] === null && localStorage.getItem(key) !== null) localStorage.removeItem(key);
  }
  for (const [i, key] of keys.entries()) {
    if (previous[i] !== null && localStorage.getItem(key) !== previous[i]) localStorage.setItem(key, previous[i]);
  }
  localStorage.removeItem(JOURNAL_KEY);
}

function transactionKeys(filename: string) {
  return [ACCOUNTS_FILE, filename].flatMap(name => [`aegis_fs_${name}`, `aegis_fs_${name}.bak`]);
}

async function commitAccountChange(accountId: string, accounts: LocalAccount[], vault: LocalVaultFile | null) {
  const filename = vaultFilename(accountId);
  const change = {
    filename, accounts: JSON.stringify(accounts),
    vault: vault ? JSON.stringify({ ...vault, updatedAt: Date.now() }) : null,
    preserveIndex: recoveredFiles.has(ACCOUNTS_FILE),
    preserveVault: recoveredFiles.has(filename),
  };
  if (isTauriRuntime()) {
    const { invoke } = await import('@tauri-apps/api/core');
    await invoke('commit_account_change', { change });
  } else {
    restoreInterruptedChange();
    const keys = transactionKeys(filename);
    const previous = keys.map(key => localStorage.getItem(key));
    localStorage.setItem(JOURNAL_KEY, JSON.stringify({ filename, previous }));
    try {
      if (!change.preserveIndex && previous[0]) localStorage.setItem(keys[1], previous[0]);
      localStorage.setItem(keys[0], change.accounts);
      if (change.vault === null) {
        localStorage.setItem(keys[1], change.accounts);
        localStorage.removeItem(keys[3]);
        localStorage.removeItem(keys[2]);
      } else {
        if (!change.preserveVault && previous[2]) localStorage.setItem(keys[3], previous[2]);
        localStorage.setItem(keys[2], change.vault);
      }
      localStorage.removeItem(JOURNAL_KEY);
    } catch (error) {
      restoreInterruptedChange();
      throw error;
    }
  }
  recoveredFiles.delete(ACCOUNTS_FILE);
  recoveredFiles.delete(filename);
}

async function saveRecoveryChange(vault: LocalVaultFile, recoveryKey: string) {
  const auth = await hashPassword(normalizeRecoveryKey(recoveryKey));
  const accounts = await readAccounts();
  if (!accounts.some(a => a.id === vault.accountId)) throw new Error('ERR_ACCOUNT_NOT_FOUND');
  await commitAccountChange(vault.accountId, accounts.map(a => a.id === vault.accountId
    ? { ...a, recoveryHash: auth.hash, recoverySalt: auth.salt }
    : a), vault);
}

export async function verifyOrInitMasterKey(
  account: LocalAccount,
  cryptoKey: CryptoKey,
  masterPasswordForInit?: string
): Promise<{ valid: boolean; recoveryKey?: string }> {
  const existing = await readVaultFile(account.id);
  if (!existing && account.recoveryHash) throw new Error('ERR_VAULT_NOT_FOUND');
  if (existing && existing.keyCheck) {
    try {
      const check = await decryptData(
        existing.keyCheck.ciphertext,
        existing.keyCheck.iv,
        cryptoKey
      );
      if (check !== KEY_CHECK_SENTINEL) {
        return { valid: false };
      }
    } catch {
      return { valid: false };
    }
    // Seamlessly upgrade older vaults that don't have a Recovery Key yet
    if (!existing.recovery && masterPasswordForInit) {
      const recoveryKey = generateRecoveryKey();
      const salt = deriveSaltForAccountId(account.id);
      const extractableKey = await deriveKeyFromMasterPassword(masterPasswordForInit, salt, true);
      const wrapped = await wrapVaultKeyWithRecoveryKey(extractableKey, recoveryKey);
      const recovery: VaultRecoveryBlock = { ...wrapped, createdAt: Date.now() };

      await saveRecoveryChange({ ...existing, recovery }, recoveryKey);
      return { valid: true, recoveryKey };
    }
    return { valid: true };
  }

  // First unlock for this local account: initialize vault + 120-bit Recovery Key
  const keyCheck = await encryptData(KEY_CHECK_SENTINEL, cryptoKey);
  let recoveryKey: string | undefined;
  let recovery: VaultRecoveryBlock | undefined = existing?.recovery;

  if (!recovery && masterPasswordForInit) {
    recoveryKey = generateRecoveryKey();
    const salt = deriveSaltForAccountId(account.id);
    const extractableKey = await deriveKeyFromMasterPassword(masterPasswordForInit, salt, true);
    const wrapped = await wrapVaultKeyWithRecoveryKey(extractableKey, recoveryKey);
    recovery = { ...wrapped, createdAt: Date.now() };
  }

  const initialVault: LocalVaultFile = existing
    ? { ...existing, keyCheck, recovery }
    : {
        appName: 'Aegis Vault',
        format: 'aegis-local-v2',
        accountId: account.id,
        keyCheck,
        recovery,
        userName: account.userName || account.email.split('@')[0],
        baseCurrency: 'TRY',
        language: account.language,
        customCategories: [],
        entries: {},
        updatedAt: Date.now(),
      };

  if (recoveryKey) await saveRecoveryChange(initialVault, recoveryKey);
  else await writeVaultFile(account.id, initialVault);
  return { valid: true, recoveryKey };
}

async function rekeyEntries(entries: LocalVaultFile['entries'], oldKey: CryptoKey, newKey: CryptoKey) {
  const reencryptedEntries: Record<string, EncryptedEntryDoc> = {};

  for (const [entryId, doc] of Object.entries(entries)) {
    const outerJson = await decryptData(doc.ciphertext, doc.iv, oldKey);
    const parsed = JSON.parse(outerJson);
    if (typeof parsed?.title !== 'string' || (parsed.id && parsed.id !== entryId)) throw new Error('ERR_STORE_DAMAGED');
    delete parsed.plaintextPassword;

    if (parsed.encryptedPassword?.ciphertext && parsed.encryptedPassword?.iv) {
      const plainSecret = await decryptData(
        parsed.encryptedPassword.ciphertext,
        parsed.encryptedPassword.iv,
        oldKey
      );
      parsed.encryptedPassword = await encryptData(plainSecret, newKey);
    }

    const newOuter = await encryptData(JSON.stringify(parsed), newKey);
    reencryptedEntries[entryId] = {
      v: 2,
      ciphertext: newOuter.ciphertext,
      iv: newOuter.iv,
      updatedAt: Date.now(),
    };
  }

  return reencryptedEntries;
}

export const BACKUP_FORMAT = 'aegis-encrypted-v3';

export async function createBackup(vault: Pick<LocalVaultFile, 'accountId' | 'entries' | 'customCategories'>, key: CryptoKey) {
  const { accountId, entries, customCategories } = vault;
  const payload = JSON.stringify({
    accountId, format: BACKUP_FORMAT, customCategories, encryptedEntries: entries,
    totalEntries: Object.keys(entries).length, exportedAt: new Date().toISOString(),
  });
  const sealed = await encryptData(payload, key);
  return JSON.stringify({ format: BACKUP_FORMAT, accountId, ...sealed });
}

export async function readBackup(raw: string, key: CryptoKey) {
  const envelope = JSON.parse(raw);
  let data = envelope;
  if (envelope?.format === BACKUP_FORMAT) {
    data = JSON.parse(await decryptData(envelope.ciphertext, envelope.iv, key));
    if (data.accountId !== envelope.accountId || data.format !== BACKUP_FORMAT) throw new Error('ERR_STORE_DAMAGED');
  } else if (envelope?.format !== 'aegis-encrypted-v2') {
    throw new Error('Unsupported backup version');
  }
  const entries: LocalVaultFile['entries'] = data.encryptedEntries;
  if (!entries || Array.isArray(entries) || typeof entries !== 'object' ||
      Object.keys(entries).length !== data.totalEntries) throw new Error('ERR_STORE_DAMAGED');
  const customCategories: CustomCategory[] = (data.customCategories ?? []).map((c: CustomCategory | string) => {
    if (typeof c === 'string') return { id: c, name: c };
    if (typeof c?.id !== 'string' || typeof c.name !== 'string') throw new Error('ERR_STORE_DAMAGED');
    return c;
  });
  return { entries, customCategories };
}

// Portable transfer produces an import file only. Never changes either vault.
export async function transferBackup(raw: string, originalPassword: string,
  target: LocalVaultFile, targetPassword: string, legacyAccountId?: string) {
  const envelope = JSON.parse(raw);
  const sourceId = envelope.format === BACKUP_FORMAT ? envelope.accountId : legacyAccountId;
  if (typeof sourceId !== 'string' || !sourceId || !target.keyCheck || target.format !== 'aegis-local-v2')
    throw new Error('Missing source account ID or invalid destination vault');
  const sourceKey = await deriveKeyFromMasterPassword(originalPassword, deriveSaltForAccountId(sourceId));
  const source = await readBackup(raw, sourceKey);
  const destKey = await deriveKeyFromMasterPassword(targetPassword, deriveSaltForAccountId(target.accountId));
  if (await decryptData(target.keyCheck.ciphertext, target.keyCheck.iv, destKey) !== KEY_CHECK_SENTINEL)
    throw new Error('ERR_WRONG_VAULT_PASS');
  const entries = await rekeyEntries(source.entries, sourceKey, destKey);
  return createBackup({ accountId: target.accountId, entries, customCategories: source.customCategories }, destKey);
}

export async function recoverMasterPasswordWithRecoveryKey(
  accountId: string,
  recoveryKeyInput: string,
  newMasterPassword: string
): Promise<{ newKey: CryptoKey; updatedVault: LocalVaultFile }> {
  if (newMasterPassword.length < 6) {
    throw new Error('ERR_PASS_SHORT');
  }

  const vault = await readVaultFile(accountId);
  if (!vault || !vault.recovery) {
    throw new Error('NO_RECOVERY_KEY');
  }

  let oldKey: CryptoKey;
  try {
    oldKey = await unwrapVaultKeyWithRecoveryKey(vault.recovery, recoveryKeyInput);
    if (vault.keyCheck) {
      const check = await decryptData(vault.keyCheck.ciphertext, vault.keyCheck.iv, oldKey);
      if (check !== KEY_CHECK_SENTINEL) {
        throw new Error('INVALID_RECOVERY_KEY');
      }
    }
  } catch {
    throw new Error('INVALID_RECOVERY_KEY');
  }

  const salt = deriveSaltForAccountId(accountId);
  const newKey = await deriveKeyFromMasterPassword(newMasterPassword, salt, false);
  const newKeyExtractable = await deriveKeyFromMasterPassword(newMasterPassword, salt, true);
  const reencryptedEntries = await rekeyEntries(vault.entries, oldKey, newKey);
  const newKeyCheck = await encryptData(KEY_CHECK_SENTINEL, newKey);
  const newWrapped = await wrapVaultKeyWithRecoveryKey(newKeyExtractable, recoveryKeyInput);

  const updatedVault: LocalVaultFile = {
    ...vault,
    keyCheck: newKeyCheck,
    recovery: { ...newWrapped, createdAt: Date.now() },
    entries: reencryptedEntries,
    updatedAt: Date.now(),
  };

  await writeVaultFile(accountId, updatedVault);
  return { newKey, updatedVault };
}

export async function resetLocalAccountPasswordWithRecoveryKey(
  emailInput: string,
  recoveryKeyInput: string,
  newAccountPassword: string
): Promise<LocalAccount> {
  const email = emailInput.trim().toLowerCase();
  if (newAccountPassword.length < 6) {
    throw new Error('ERR_PASS_SHORT');
  }

  const accounts = await readAccounts();
  const current = accounts.find((a) => a.email === email);
  if (!current || !current.recoveryHash || !current.recoverySalt) {
    throw new Error('NO_RECOVERY_KEY');
  }

  const valid = await verifyPassword(
    normalizeRecoveryKey(recoveryKeyInput),
    current.recoveryHash,
    current.recoverySalt
  );
  if (!valid) {
    throw new Error('INVALID_RECOVERY_KEY');
  }

  const { hash, salt } = await hashPassword(newAccountPassword);
  const updatedAccount: LocalAccount = {
    ...current,
    passwordHash: hash,
    passwordSalt: salt,
  };

  await writeAccounts(accounts.map((a) => (a.id === current.id ? updatedAccount : a)));
  localStorage.setItem(SESSION_KEY, updatedAccount.id);
  return updatedAccount;
}

export function deriveSaltForAccountId(accountId: string): Uint8Array {
  const encoder = new TextEncoder();
  const salt = new Uint8Array(16);
  const uidBytes = encoder.encode(accountId);
  for (let i = 0; i < Math.min(16, uidBytes.length); i++) {
    salt[i] = uidBytes[i];
  }
  return salt;
}

export async function changeLocalAccountEmail(
  accountId: string,
  newEmailInput: string,
  currentAccountPassword: string
): Promise<LocalAccount> {
  const newEmail = newEmailInput.trim().toLowerCase();
  if (!newEmail || !newEmail.includes('@')) {
    throw new Error('ERR_INVALID_EMAIL');
  }

  const accounts = await readAccounts();
  const current = accounts.find((a) => a.id === accountId);
  if (!current) throw new Error('ERR_ACCOUNT_NOT_FOUND');

  const valid = await verifyPassword(currentAccountPassword, current.passwordHash, current.passwordSalt);
  if (!valid) throw new Error('ERR_WRONG_PROFILE_PASS');

  if (accounts.some((a) => a.id !== accountId && a.email === newEmail)) {
    throw new Error('ERR_EMAIL_IN_USE');
  }

  const updatedAccount: LocalAccount = { ...current, email: newEmail };
  await writeAccounts(accounts.map((a) => (a.id === accountId ? updatedAccount : a)));
  return updatedAccount;
}

export async function changeLocalAccountPassword(
  accountId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  if (newPassword.length < 6) {
    throw new Error('ERR_PASS_SHORT');
  }

  const accounts = await readAccounts();
  const current = accounts.find((a) => a.id === accountId);
  if (!current) throw new Error('ERR_ACCOUNT_NOT_FOUND');

  const valid = await verifyPassword(currentPassword, current.passwordHash, current.passwordSalt);
  if (!valid) throw new Error('ERR_WRONG_PROFILE_PASS');

  const { hash, salt } = await hashPassword(newPassword);
  const updated = accounts.map((a) =>
    a.id === accountId ? { ...a, passwordHash: hash, passwordSalt: salt } : a
  );
  await writeAccounts(updated);
}

export async function regenerateRecoveryKeyForVault(
  accountId: string,
  currentVaultPassword: string
): Promise<{ recoveryKey: string; updatedVault: LocalVaultFile }> {
  const vault = await readVaultFile(accountId);
  if (!vault) throw new Error('ERR_VAULT_NOT_FOUND');

  const salt = deriveSaltForAccountId(accountId);
  const currentKey = await deriveKeyFromMasterPassword(currentVaultPassword, salt, true);

  if (vault.keyCheck) {
    try {
      const check = await decryptData(vault.keyCheck.ciphertext, vault.keyCheck.iv, currentKey);
      if (check !== KEY_CHECK_SENTINEL) {
        throw new Error('ERR_WRONG_VAULT_PASS');
      }
    } catch {
      throw new Error('ERR_WRONG_VAULT_PASS');
    }
  }

  const recoveryKey = generateRecoveryKey();
  const wrapped = await wrapVaultKeyWithRecoveryKey(currentKey, recoveryKey);
  const recovery: VaultRecoveryBlock = { ...wrapped, createdAt: Date.now() };

  const updatedVault = { ...vault, recovery };
  await saveRecoveryChange(updatedVault, recoveryKey);
  return { recoveryKey, updatedVault };
}

export async function changeLocalMasterPassword(
  accountId: string,
  currentMasterPassword: string,
  newMasterPassword: string
): Promise<{ newKey: CryptoKey; updatedVault: LocalVaultFile; newRecoveryKey: string }> {
  if (newMasterPassword.length < 6) {
    throw new Error('ERR_PASS_SHORT');
  }

  const vault = await readVaultFile(accountId);
  if (!vault) throw new Error('ERR_VAULT_NOT_FOUND');

  const salt = deriveSaltForAccountId(accountId);
  const oldKey = await deriveKeyFromMasterPassword(currentMasterPassword, salt);

  if (vault.keyCheck) {
    try {
      const check = await decryptData(vault.keyCheck.ciphertext, vault.keyCheck.iv, oldKey);
      if (check !== KEY_CHECK_SENTINEL) {
        throw new Error('ERR_WRONG_VAULT_PASS');
      }
    } catch {
      throw new Error('ERR_WRONG_VAULT_PASS');
    }
  }

  const newKey = await deriveKeyFromMasterPassword(newMasterPassword, salt, false);
  const newKeyExtractable = await deriveKeyFromMasterPassword(newMasterPassword, salt, true);
  const reencryptedEntries = await rekeyEntries(vault.entries, oldKey, newKey);
  const newKeyCheck = await encryptData(KEY_CHECK_SENTINEL, newKey);
  const newRecoveryKey = generateRecoveryKey();
  const newWrapped = await wrapVaultKeyWithRecoveryKey(newKeyExtractable, newRecoveryKey);
  const updatedVault: LocalVaultFile = {
    ...vault,
    keyCheck: newKeyCheck,
    recovery: { ...newWrapped, createdAt: Date.now() },
    entries: reencryptedEntries,
    updatedAt: Date.now(),
  };

  await saveRecoveryChange(updatedVault, newRecoveryKey);
  return { newKey, updatedVault, newRecoveryKey };
}

export async function deleteLocalAccount(
  accountId: string,
  currentAccountPassword: string
): Promise<void> {
  const accounts = await readAccounts();
  const current = accounts.find((a) => a.id === accountId);
  if (!current) throw new Error('ERR_ACCOUNT_NOT_FOUND');

  const valid = await verifyPassword(currentAccountPassword, current.passwordHash, current.passwordSalt);
  if (!valid) throw new Error('ERR_WRONG_PROFILE_PASS');

  const remaining = accounts.filter((a) => a.id !== accountId);
  await commitAccountChange(accountId, remaining, null);
  localStorage.removeItem(`aegis_local_backup_${accountId}`);
  localStorage.removeItem(`aegis_disk_backup_${accountId}`);
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem('aegis_master');
}
