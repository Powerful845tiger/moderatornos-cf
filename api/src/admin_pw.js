import bcrypt from 'bcryptjs';
import { pwProblem } from './policy.js';
import { first } from './admin_db.js';

// bcrypt reads only 72 bytes, so long passwords are hashed with SHA-256 first (marked p1$). Plain bcrypt hashes still verify.
export const pre = async (pw) => {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pw)));
  let s = '';
  for (const x of d) s += String.fromCharCode(x);
  return btoa(s);
};
export const sha1hex = async (t) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(t)))]
    .map((x) => x.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
// Have I Been Pwned range lookup. Only the first 5 characters of the SHA-1 are sent.
export const hibpRange = async (prefix) => {
  try {
    const r = await fetch('https://api.pwnedpasswords.com/range/' + prefix, {
      headers: { 'add-padding': 'true', 'user-agent': 'moderatornos-admin' },
      signal: AbortSignal.timeout(3000),
    });
    return r.ok ? await r.text() : null;
  } catch {
    return null;
  }
};
export const pwnedCount = async (pw) => {
  const h = await sha1hex(pw);
  const t = await hibpRange(h.slice(0, 5));
  if (t === null) return null;
  for (const line of t.split('\n')) {
    const [suf, n] = line.trim().split(':');
    if (suf === h.slice(5)) return Number(n) || 0;
  }
  return 0;
};
// If the service is down the local rules still apply.
export const pwFull = async (pw, user) => {
  const pe = pwProblem(pw, user);
  if (pe) return pe;
  const n = await pwnedCount(pw);
  return n > 0 ? 'That password appears in known data breaches. Choose a different one.' : null;
};
export const pwHash = async (pw) => 'p1$' + (await bcrypt.hash(await pre(pw), 10));
export const pwCheck = async (pw, h) =>
  h.startsWith('p1$') ? bcrypt.compare(await pre(pw), h.slice(3)) : bcrypt.compare(pw, h);
export const DUMMY = '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5BeR4lGwxZ5Bq2yVYk8xV6y9Zf1uK';
