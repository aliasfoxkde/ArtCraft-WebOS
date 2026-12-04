/* Local account identity — WebCrypto signup/login, no external services.
   The session is local-only; cross-device continuity is a separate encrypted
   backup file (see accountBackup.js). Nothing leaves the browser. */

const SESSION_KEY = 'webos.account.session';
const ACCOUNT_KEY = 'webos.account';

export const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
export const fromHex = (hex) => new Uint8Array(hex.match(/.{2}/g).map((h) => parseInt(h, 16)));
export const b64 = (buf) => {
  if (typeof Buffer !== 'undefined') return Buffer.from(buf).toString('base64');
  let s = '';
  const bytes = typeof buf === 'string' ? new TextEncoder().encode(buf) : new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
};
export const unb64 = (str) => {
  if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(str, 'base64'));
  const s = atob(str); const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
};

const enc = () => new TextEncoder();
export const randomBytes = (n) => {
  const buf = new Uint8Array(n);
  crypto.getRandomValues(buf);
  return buf;
};

export async function deriveBits(password, saltB64) {
  if (!crypto?.subtle || !crypto?.getRandomValues) {
    throw new Error('WebCrypto is unavailable in this browser — account signup/backup are disabled.');
  }
  const pwd = await crypto.subtle.importKey('raw', enc().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: unb64(saltB64), iterations: 120_000, hash: 'SHA-256' },
    pwd, 256,
  );
  return new Uint8Array(bits);
}

async function hashPassword(password, saltB64) {
  return toHex(await deriveBits(password, saltB64));
}

function saveAccount(rec) {
  try { localStorage.setItem(ACCOUNT_KEY, JSON.stringify(rec)); } catch { /* private mode */ }
}

export function loadAccount() {
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY);
    const rec = raw ? JSON.parse(raw) : null;
    return rec && typeof rec === 'object' && typeof rec.username === 'string' && rec.username ? rec : null;
  } catch {
    return null;
  }
}

export function currentSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    const s = raw ? JSON.parse(raw) : null;
    return s && typeof s === 'object' && typeof s.username === 'string' ? s : null;
  } catch {
    return null;
  }
}

export async function signup(username, password) {
  const name = String(username || '').trim();
  if (!name) throw new Error('Username is required.');
  if (name.length > 64) throw new Error('Username is too long (max 64).');
  if (!password || password.length < 4) throw new Error('Password must be at least 4 characters.');
  if (loadAccount()) throw new Error('An account already exists on this device. Sign in instead.');
  const salt = b64(randomBytes(16));
  const hash = await hashPassword(password, salt);
  const account = { username: name, salt, hash, createdAt: Date.now() };
  saveAccount(account);
  const token = toHex(randomBytes(24));
  try { localStorage.setItem(SESSION_KEY, JSON.stringify({ username: name, token, createdAt: Date.now() })); } catch { /* private mode */ }
  return account;
}

export async function login(username, password) {
  const account = loadAccount();
  if (!account) throw new Error('No account exists on this device — sign up first.');
  if (account.username !== String(username || '').trim()) throw new Error('Unknown username.');
  const hash = await hashPassword(password, account.salt);
  if (hash !== account.hash) throw new Error('Wrong password.');
  const token = toHex(randomBytes(24));
  try { localStorage.setItem(SESSION_KEY, JSON.stringify({ username: account.username, token, createdAt: Date.now() })); } catch { /* private mode */ }
  return account;
}

export function logout() {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* private mode */ }
}

export async function changePassword(currentPassword, newPassword) {
  const account = loadAccount();
  if (!account) throw new Error('No account exists on this device.');
  const cur = await hashPassword(currentPassword, account.salt);
  if (cur !== account.hash) throw new Error('Current password is wrong.');
  if (!newPassword || newPassword.length < 4) throw new Error('Password must be at least 4 characters.');
  const salt = b64(randomBytes(16));
  const hash = await hashPassword(newPassword, salt);
  saveAccount({ ...account, salt, hash, changedAt: Date.now() });
}
