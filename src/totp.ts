import { desktopCrypto, nativeCrypto } from './nativeCrypto';
// RFC 6238 TOTP (Time-based One-Time Password) — 100% Offline via Web Crypto API
// Zero external dependencies. Compatible with Google Authenticator, Authy, GitHub, Discord, etc.

export interface TotpConfig {
  secret: string;
  digits: number;
  period: number;
  algorithm: 'SHA-1' | 'SHA-256' | 'SHA-512';
}

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function normalizeSecret(input: string) {
  const value = input.replace(/[\s-]/g, '').toUpperCase();
  const secret = value.replace(/=+$/, '');
  if (!/^[A-Z2-7]{8,}$/.test(secret) || [1, 3, 6].includes(secret.length % 8)) return null;
  if (value !== secret && (value.length % 8 || value.length - secret.length > 6)) return null;
  return secret;
}

export function parseTotpInput(rawInput: string): TotpConfig | null {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) return null;

  if (trimmed.toLowerCase().startsWith('otpauth://')) {
    try {
      const url = new URL(trimmed);
      if (url.hostname.toLowerCase() !== 'totp' || url.username || url.password || url.port) return null;
      const params = url.searchParams;
      for (const name of ['secret', 'digits', 'period', 'algorithm']) {
        if (params.getAll(name).length > 1) return null;
      }
      const secret = normalizeSecret(params.get('secret') ?? '');
      const digits = params.get('digits') ?? '6';
      const period = params.get('period') ?? '30';
      const algRaw = (params.get('algorithm') ?? 'SHA1').toUpperCase();
      if (!secret || !/^[68]$/.test(digits) || !/^[1-9]\d{0,2}$/.test(period)
        || Number(period) > 120 || !/^SHA-?(1|256|512)$/.test(algRaw)) return null;
      const algorithm: TotpConfig['algorithm'] =
        algRaw === 'SHA256' || algRaw === 'SHA-256'
          ? 'SHA-256'
          : algRaw === 'SHA512' || algRaw === 'SHA-512'
            ? 'SHA-512'
            : 'SHA-1';
      return {
        secret,
        digits: Number(digits),
        period: Number(period),
        algorithm,
      };
    } catch {
      return null;
    }
  }

  const cleaned = normalizeSecret(trimmed);
  if (!cleaned) return null;
  return {
    secret: cleaned,
    digits: 6,
    period: 30,
    algorithm: 'SHA-1',
  };
}

function base32ToBytes(base32: string): Uint8Array {
  const cleaned = base32.replace(/[\s-=]/g, '').toUpperCase();
  let bits = 0;
  let value = 0;
  const out: number[] = [];

  for (let i = 0; i < cleaned.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(cleaned[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

export async function generateTotpCode(
  rawInput: string,
  nowMs = Date.now()
): Promise<{ code: string; remaining: number; period: number } | null> {
  const cfg = parseTotpInput(rawInput);
  if (!cfg) return null;

  const keyBytes = base32ToBytes(cfg.secret);
  if (keyBytes.length === 0) return null;

  const epochSec = Math.floor(nowMs / 1000);
  const counter = Math.floor(epochSec / cfg.period);
  const remaining = cfg.period - (epochSec % cfg.period);

  if (await desktopCrypto()) {
    const code = await nativeCrypto<string>('totp', {
      algorithm: cfg.algorithm, secret: Array.from(keyBytes), counter, digits: cfg.digits
    });
    return { code, remaining, period: cfg.period };
  }

  const counterBuf = new ArrayBuffer(8);
  const view = new DataView(counterBuf);
  view.setUint32(0, Math.floor(counter / 0x100000000), false);
  view.setUint32(4, counter >>> 0, false);

  const cryptoKey = await window.crypto.subtle.importKey(
    'raw',
    keyBytes as BufferSource,
    { name: 'HMAC', hash: cfg.algorithm },
    false,
    ['sign']
  );

  const hmacBuf = await window.crypto.subtle.sign('HMAC', cryptoKey, counterBuf);
  const hmac = new Uint8Array(hmacBuf);
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  const mod = 10 ** cfg.digits;
  const code = String(binary % mod).padStart(cfg.digits, '0');
  return { code, remaining, period: cfg.period };
}

export function formatTotpCode(code: string): string {
  if (code.length === 6) return `${code.slice(0, 3)} ${code.slice(3)}`;
  if (code.length === 8) return `${code.slice(0, 4)} ${code.slice(4)}`;
  return code;
}
