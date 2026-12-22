import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { loadLocal } from '../scripts/load-local.mjs';

globalThis.window = globalThis;
const { generateTotpCode, parseTotpInput } = await loadLocal('src/totp.ts');
const uri = 'otpauth://totp/example?secret=JBSWY3DPEHPK3PXP';
for (const algorithm of ['SHA1', 'SHA256', 'SHA512']) {
  for (const period of [15, 30, 60]) {
    for (const digits of [6, 8]) {
      const input = uri + '&' + new URLSearchParams({ algorithm, period, digits });
      const step = period * 1000;
      for (const ms of [0, step - 1, step, step + 1, 59000, 20000000000000]) {
        test([algorithm, period, digits, ms].join('/'), async () => {
          const counter = Buffer.alloc(8);
          counter.writeBigUInt64BE(BigInt(Math.floor(ms / step)));
          const digest = createHmac(algorithm, Buffer.from('48656c6c6f21deadbeef', 'hex')).update(counter).digest();
          const value = digest.readUInt32BE(digest.at(-1) & 15) & 0x7fffffff;
          assert.deepEqual(await generateTotpCode(input, ms), {
            code: String(value).padStart(digits, '0').slice(-digits),
            remaining: Math.ceil((step - ms % step) / 1000), period
          });
        });
      }
    }
  }
}
for (const invalid of ['', '12345678', 'ABCDEFGH=', 'ABCDEFGHI', 'ABCDEFGHIJK', 'ABC!DEFG',
  uri.replace('totp', 'hotp'), uri.replace('totp', 'user@totp'), uri.replace('totp', 'totp:80'),
  ...['algorithm=MD5','digits=7','digits=8a','period=0','period=121','period=30s','secret=ABCDEFGH',
    'period=1&period=2','algorithm=','digits='].map(s => uri + '&' + s)]) {
  test('reject ' + invalid, () => assert.equal(parseTotpInput(invalid), null));
}
test('RFC 6238 appendix B at 59 seconds', async () => {
  const code = await generateTotpCode('otpauth://totp/test?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&digits=8', 59000);
  assert.equal(code.code, '94287082');
});
