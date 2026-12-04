/* Cross-device backup: preferences + environment travel as one encrypted file.
   Format (base64): { magic, version, salt, iv, payload } where payload =
   AES-GCM-256({ prefs, meta: { appVersion, createdAt, deviceHint } }).
   Credentials NEVER export — the backup carries layout, files and preferences,
   not passwords. On import, preferences are applied only after the passphrase
   verifies; a mismatch aborts before touching any state. */

import { b64, unb64, randomBytes } from './account.js';

const BACKUP_MAGIC = 'webos-backup';
const BACKUP_VERSION = 1;
const PRIVATE_PREFERENCE_KEYS = new Set(['webos.account', 'webos.account.session']);
const isExportablePreference = (key, value) => key.startsWith('webos.')
  && !PRIVATE_PREFERENCE_KEYS.has(key)
  && typeof value === 'string';

export function collectPreferences() {
  const prefs = {};
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith('webos.')) continue;
      if (key === 'webos.account' || key === 'webos.account.session') continue;
      prefs[key] = localStorage.getItem(key);
    }
  } catch { /* private mode */ }
  return prefs;
}

export function applyPreferences(prefs) {
  if (!prefs || typeof prefs !== 'object' || Array.isArray(prefs)) throw new Error('Backup contains no preferences.');
  const entries = Object.entries(prefs).filter(([k, v]) => isExportablePreference(k, v));
  if (!entries.length) throw new Error('Backup contains no preferences.');
  for (const [k, v] of entries) {
    try { localStorage.setItem(k, v); } catch { /* private mode */ }
  }
  return entries.length;
}

export async function createBackup(prefs, passphrase, meta = {}) {
  const entries = Object.entries(prefs || {}).filter(([k, v]) => isExportablePreference(k, v));
  if (!entries.length) throw new Error('No preferences to back up.');
  if (!passphrase || passphrase.length < 4) throw new Error('Backup passphrase must be at least 4 characters.');
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = await deriveBackupKey(passphrase, salt);
  const plain = new TextEncoder().encode(JSON.stringify({
    prefs: Object.fromEntries(entries),
    meta: { appVersion: meta.appVersion || null, createdAt: Date.now(), deviceHint: meta.deviceHint || null },
  }));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain);
  return b64(JSON.stringify({ magic: BACKUP_MAGIC, version: BACKUP_VERSION, salt: b64(salt), iv: b64(iv), payload: b64(ct) }));
}

async function deriveBackupKey(passphrase, salt) {
  if (!crypto?.subtle) throw new Error('WebCrypto is unavailable in this browser — backup is disabled.');
  const enc = new TextEncoder();
  const pwd = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 120_000, hash: 'SHA-256' },
    pwd,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function parseBackup(fileText, passphrase) {
  let envelope;
  try {
    envelope = JSON.parse(textDecode(unb64(String(fileText || ''))));
  } catch {
    throw new Error('Backup file is not a valid WebOS backup.');
  }
  if (!envelope || envelope.magic !== BACKUP_MAGIC || !envelope.version || !envelope.salt || !envelope.iv || !envelope.payload) {
    throw new Error('Backup file is not a valid WebOS backup.');
  }
  if (envelope.version !== BACKUP_VERSION) throw new Error(`Unsupported backup version ${envelope.version}.`);
  const salt = unb64(envelope.salt);
  const iv = unb64(envelope.iv);
  const payload = unb64(envelope.payload);
  const key = await deriveBackupKey(passphrase, salt);
  let plainText;
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, payload);
    plainText = textDecode(plain);
  } catch {
    throw new Error('Wrong passphrase — backup could not be decrypted.');
  }
  let parsed;
  try { parsed = JSON.parse(plainText); } catch { throw new Error('Backup payload is corrupt.'); }
  if (!parsed || typeof parsed !== 'object' || !parsed.prefs || typeof parsed.prefs !== 'object') {
    throw new Error('Backup payload is corrupt.');
  }
  return { prefs: parsed.prefs, meta: parsed.meta || {} };
}

function textDecode(buf) { return new TextDecoder().decode(buf); }
