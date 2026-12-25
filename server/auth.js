import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const N = 2 ** 15,
  r = 8,
  p = 3,
  LEN = 32;
const maxmem = 128 * N * r * 2;

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await derive(password, salt, LEN, { N, r, p, maxmem });
  return ['scrypt', N, r, p, salt.toString('base64'), hash.toString('base64')].join('$');
}

export async function checkPassword(password, stored) {
  const [, n, rr, pp, salt, hash] = stored.split('$');
  const want = Buffer.from(hash, 'base64');
  const got = await derive(password, Buffer.from(salt, 'base64'), want.length, { N: +n, r: +rr, p: +pp, maxmem });
  return timingSafeEqual(got, want);
}

// Compared against when the name is unknown, so both cases take the same time.
export const DECOY = await hashPassword(randomBytes(16).toString('hex'));

/** Account names may use any script. Returns null when the name is not acceptable. */
export function cleanName(raw) {
  if (typeof raw !== 'string') return null;
  // Khmer keyboards insert zero-width spaces: drop them, or two names could look identical.
  const name = raw
    .normalize('NFKC')
    .replace(/[\u200b-\u200d\u2060\ufeff]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const size = [...name].length;
  if (size < 2 || size > 20 || !/^[\p{L}\p{N}][\p{L}\p{M}\p{N}_. -]*$/u.test(name)) return null;
  return { name, key: name.toLowerCase() };
}

export const goodPassword = (s) => typeof s === 'string' && s.length >= 8 && s.length <= 128;

export const newToken = () => randomBytes(32).toString('base64url');
export const hashToken = (t) => createHash('sha256').update(t).digest('hex');

/** Counts events per key inside a time window. */
export function limiter(max, windowMs) {
  const hits = new Map();
  const live = (key) => {
    const h = hits.get(key);
    return h && h.until > Date.now() ? h : null;
  };
  setInterval(() => {
    for (const key of hits.keys()) if (!live(key)) hits.delete(key);
  }, windowMs).unref();
  return {
    blocked: (key) => (live(key)?.n ?? 0) >= max,
    hit(key) {
      const h = live(key);
      if (h) h.n++;
      else hits.set(key, { n: 1, until: Date.now() + windowMs });
    },
    clear: (key) => hits.delete(key),
  };
}
