// RFC 6238 TOTP (Time-based One-Time Password) — 100% Offline via Web Crypto API
// Zero external dependencies. Compatible with Google Authenticator, Authy, GitHub, Discord, etc.

export interface TotpConfig {
  secret: string;
  digits: number;
  period: number;
  algorithm: 'SHA-1' | 'SHA-256' | 'SHA-512';
}

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function parseTotpInput(rawInput: string): TotpConfig | null {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) return null;

  if (trimmed.toLowerCase().startsWith('otpauth://')) {
    try {
      const url = new URL(trimmed);
      const secret = (url.searchParams.get('secret') || '').replace(/[\s-]/g, '').toUpperCase();
      if (!secret) return null;
      const digitsRaw = parseInt(url.searchParams.get('digits') || '6', 10);
      const periodRaw = parseInt(url.searchParams.get('period') || '30', 10);
      const algRaw = (url.searchParams.get('algorithm') || 'SHA1').toUpperCase();
      const algorithm: TotpConfig['algorithm'] =
        algRaw === 'SHA256' || algRaw === 'SHA-256'
          ? 'SHA-256'
          : algRaw === 'SHA512' || algRaw === 'SHA-512'
            ? 'SHA-512'
            : 'SHA-1';
      return {
        secret,
        digits: digitsRaw === 8 ? 8 : 6,
        period: periodRaw > 0 && periodRaw <= 120 ? periodRaw : 30,
        algorithm,
      };
    } catch {
      return null;
    }
  }

  const cleaned = trimmed.replace(/[\s-]/g, '').toUpperCase().replace(/=+$/, '');
  if (cleaned.length < 8) return null;
  for (let i = 0; i < cleaned.length; i++) {
    if (!BASE32_ALPHABET.includes(cleaned[i])) return null;
  }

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
