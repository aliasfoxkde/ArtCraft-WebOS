import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { webcrypto } from 'node:crypto';

let db;
let backup;
let nativeFileReader;

beforeEach(async () => {
  nativeFileReader = window.FileReader;
  window.FileReader = class TestFileReader {
    readAsDataURL(value) {
      value.arrayBuffer().then((buffer) => {
        this.result = `data:application/octet-stream;base64,${Buffer.from(buffer).toString('base64')}`;
        this.onload?.();
      }, (error) => {
        this.error = error;
        this.onerror?.();
      });
    }
  };
  vi.resetModules();
  indexedDB = new IDBFactory(); // eslint-disable-line no-global-assign
  vi.stubGlobal('crypto', webcrypto);
  localStorage.clear();
  db = await import('../src/os/db.js');
  backup = await import('../src/os/backup.js');
});

afterEach(() => {
  window.FileReader = nativeFileReader;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const blob = (value, type = 'text/plain') => new Blob([value], { type });
const archiveOf = async () => backup.createBackupBlob();
const reSign = async (archive) => {
  const unsigned = { ...archive };
  delete unsigned.integrity;
  const bytes = new TextEncoder().encode(JSON.stringify(unsigned));
  const hash = await webcrypto.subtle.digest('SHA-256', bytes);
  archive.integrity = {
    algorithm: 'SHA-256',
    digest: [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, '0')).join(''),
  };
  return new Blob([JSON.stringify(archive)], { type: 'application/json' });
};

describe('WebOS data backup', () => {
  it('roundtrips valid relative Files paths created by screen capture', async () => {
    const { saveSnippet } = await import('../src/apps/snippet/CaptureOverlay.jsx');
    const capturePath = await saveSnippet(blob('png-bytes', 'image/png'));

    const exported = await backup.createBackupBlob();
    const decoded = await backup.readBackupFile(exported);
    expect(decoded.files[0].path).toBe(`/${capturePath}`);
    await db.dbApplyState({ files: [] });
    await backup.restoreBackup(decoded);

    const restored = await db.fileGet(`/${capturePath}`);
    expect(restored.path).toBe(`/${capturePath}`);
    expect(await restored.blob.text()).toBe('png-bytes');
  });

  it('rejects stored paths that collide after canonicalization', async () => {
    await db.filePut('Pictures/capture.png', blob('relative'));
    await db.filePut('/Pictures/capture.png', blob('absolute'));

    await expect(backup.createBackupBlob()).rejects.toThrow('duplicate file path after normalization');
  });

  it('reads multi-megabyte file payloads from a valid archive', async () => {
    const bytes = new Uint8Array(4 * 1024 * 1024);
    for (let index = 0; index < bytes.length; index += 1) bytes[index] = index % 251;
    await db.filePut('/Home/large.bin', new Blob([bytes]), 'application/octet-stream');

    const restored = await backup.readBackupFile(await archiveOf());
    const file = restored.files.find((entry) => entry.path === '/Home/large.bin');

    expect(file.blob.size).toBe(bytes.length);
    expect(new Uint8Array(await file.blob.slice(0, 5).arrayBuffer())).toEqual(bytes.slice(0, 5));
    const restoredBytes = new Uint8Array(await file.blob.arrayBuffer());
    const expectedHash = new Uint8Array(await webcrypto.subtle.digest('SHA-256', bytes));
    const restoredHash = new Uint8Array(await webcrypto.subtle.digest('SHA-256', restoredBytes));
    expect(restoredHash).toEqual(expectedHash);
  });

  it('excludes browser session history and preserves it in the current profile on restore', async () => {
    const browserSession = JSON.stringify({
      tabs: [{ url: 'https://private.example/path?token=secret' }],
      history: [{ url: 'https://private.example/visited' }],
    });
    localStorage.setItem('webos.browser.session', browserSession);

    const exported = await archiveOf();
    const serialized = await exported.text();
    const restored = await backup.readBackupFile(exported);

    expect(serialized).not.toContain('private.example');
    expect(serialized).not.toContain('secret');
    expect(restored.excludedLocalStorageKeys).toContain('webos.browser.session');

    localStorage.setItem('webos.browser.session', 'newer session');
    await backup.restoreBackup(restored);
    expect(localStorage.getItem('webos.browser.session')).toBe('newer session');
  });

  it('reports browser encoding failures without returning a partial archive', async () => {
    await db.kvSet('sqlite.db', new Uint8Array([1, 2, 255]));
    window.FileReader.prototype.readAsDataURL = function () {
      this.error = new Error('reader failed');
      this.onerror?.();
    };
    await expect(archiveOf()).rejects.toThrow('reader failed');

    window.FileReader.prototype.readAsDataURL = function () { this.onerror?.(); };
    await expect(archiveOf()).rejects.toThrow('Binary data could not be encoded');
  });

  it('roundtrips large binary data through the browser encoder', async () => {
    const bytes = Uint8Array.from({ length: 0x7ffe * 33 }, (_, index) => index % 251);
    await db.kvSet('sqlite.db', bytes);

    const exported = await archiveOf();
    const restored = await backup.readBackupFile(exported);
    await backup.restoreBackup(restored);

    expect([...await db.kvGet('sqlite.db')]).toEqual([...bytes]);
  });

  it('exports and restores WebOS-owned settings, kv values, files and folder markers', async () => {
    await db.dirPut('/Home/Docs');
    await db.filePut('/Home/Docs/hello.txt', blob('hello'));
    await db.kvSet('sqlite.db', new Uint8Array([1, 2, 255]));
    await db.kvSet('plugin.private', { token: 'must-not-be-exported' });
    localStorage.setItem('webos.notepad.v1', JSON.stringify({ notes: [{ id: 1 }] }));
    localStorage.setItem('webos.auth.refresh-token', 'must-not-be-exported');
    localStorage.setItem('outside.origin', 'leave me alone');

    const exported = await archiveOf();
    expect(exported.type).toBe('application/vnd.artcraft.webos-backup+json');
    const restored = await backup.readBackupFile(exported);
    expect(restored.counts).toEqual({ files: 1, folders: 1, keyValues: 1, settings: 1 });
    expect(restored.excludedLocalStorageKeys).toEqual(['webos.auth.refresh-token']);
    expect(restored.excludedKvKeys).toEqual(['plugin.private']);
    const serialized = await exported.text();
    expect(serialized).not.toContain('must-not-be-exported');

    // Simulate a different/current profile that contains unregistered keys.
    // Restoring owned data must not delete or overwrite those records.
    await db.dbApplyState({
      kvEntries: [['plugin.private', { keep: true }], ['auth.refresh_token', 'keep']],
      files: [],
    });
    localStorage.removeItem('webos.notepad.v1');
    localStorage.setItem('webos.auth.refresh-token', 'keep');
    delete restored.counts;
    expect(await backup.restoreBackup(restored)).toEqual({ files: 1, folders: 1, keyValues: 1, settings: 1 });

    expect([...await db.kvGet('sqlite.db')]).toEqual([1, 2, 255]);
    expect(await db.kvGet('plugin.private')).toEqual({ keep: true });
    expect(await db.kvGet('auth.refresh_token')).toBe('keep');
    expect(localStorage.getItem('webos.auth.refresh-token')).toBe('keep');
    expect(await (await db.fileGet('/Home/Docs/hello.txt')).blob.text()).toBe('hello');
    expect((await db.fileGet('/Home/Docs')).dir).toBe(true);
    expect(JSON.parse(localStorage.getItem('webos.notepad.v1')).notes[0].id).toBe(1);
    expect(localStorage.getItem('outside.origin')).toBe('leave me alone');
  });

  it('roundtrips supported binary database encodings', async () => {
    const values = [
      new Blob(['blob']),
      Uint8Array.from([1, 2]).buffer,
      new Uint8Array([1, 2]),
      new Uint8ClampedArray([1, 2]),
      new Int8Array([1, 2]),
      new Uint16Array([1, 2]),
      new Int16Array([1, 2]),
      new Uint32Array([1, 2]),
      new Int32Array([1, 2]),
      new Float32Array([1, 2]),
      new Float64Array([1, 2]),
    ];

    for (const value of values) {
      await db.kvSet('sqlite.db', value);
      const decoded = await backup.readBackupFile(await archiveOf());
      const restored = decoded.kvEntries[0][1];
      expect(restored.constructor).toBe(value.constructor);
      if (restored instanceof Blob) expect(await restored.text()).toBe('blob');
      else expect([...new Uint8Array(restored.buffer ?? restored)]).toEqual([...new Uint8Array(value.buffer ?? value)]);
    }
  });

  it('roundtrips JSON values and supports manifests written before exclusion lists', async () => {
    for (const value of [[], { nested: ['json'] }]) {
      await db.kvSet('sqlite.db', value);
      const decoded = await backup.readBackupFile(await archiveOf());
      expect(decoded.kvEntries[0][1]).toEqual(value);
    }

    const archive = JSON.parse(await (await archiveOf()).text());
    delete archive.manifest.excludedLocalStorageKeys;
    delete archive.manifest.excludedKvKeys;
    const decoded = await backup.readBackupFile(await reSign(archive));
    expect(decoded.excludedLocalStorageKeys).toEqual([]);
    expect(decoded.excludedKvKeys).toEqual([]);
  });

  it('exports sorted supported settings and normalized file metadata', async () => {
    localStorage.setItem('webos.notepad.v1', 'notes');
    localStorage.setItem('webos.persona', 'persona');
    await db.dbApplyState({ kvEntries: [], files: [
      { path: '/Home/z.txt', blob: blob('z'), type: '', size: 1, mtime: 3 },
      { path: '/Home/a.bin', blob: new Blob(['a']), type: '', size: 1, mtime: 0 },
      { path: '/Home/empty', dir: true, mtime: 0 },
    ] });

    const archive = JSON.parse(await (await archiveOf()).text());
    expect(archive.storage.localStorage.map(([key]) => key)).toEqual(['webos.notepad.v1', 'webos.persona']);
    expect(archive.storage.files.find(({ path }) => path === '/Home/a.bin')).toMatchObject({
      type: 'application/octet-stream', mtime: 0,
    });
    expect(archive.storage.files.find(({ path }) => path === '/Home/empty')).toMatchObject({ dir: true, mtime: 0 });
  });

  it('rejects unsupported integrity metadata even when the archive is re-signed', async () => {
    const archive = JSON.parse(await (await archiveOf()).text());
    const signed = JSON.parse(await (await reSign(archive)).text());
    signed.integrity.algorithm = 'SHA-1';
    await expect(backup.readBackupFile(new Blob([JSON.stringify(signed)]))).rejects.toThrow('integrity metadata is missing or invalid');
  });

  it('rejects malformed binary database encodings before restore', async () => {
    await db.kvSet('sqlite.db', new Blob(['data']));
    const source = JSON.parse(await (await archiveOf()).text());
    const cases = [
      [
        (value) => { value.type = 42; },
        'invalid Blob MIME type',
      ],
      [
        (value) => { value.kind = 'typed-array'; value.type = 'BigInt64Array'; },
        'unsupported typed-array type',
      ],
      [
        (value) => { value.kind = 'typed-array'; value.type = 'Uint16Array'; value.data = 'AQ=='; },
        'misaligned typed array',
      ],
      [
        (value) => { value.kind = 'future-encoding'; },
        'unsupported stored-value encoding',
      ],
    ];

    for (const [mutate, message] of cases) {
      const archive = structuredClone(source);
      mutate(archive.storage.kv[0].value);
      await expect(backup.readBackupFile(await reSign(archive))).rejects.toThrow(message);
    }
  });

  it('rejects a tampered payload before writing any data', async () => {
    await db.kvSet('keep', 'original');
    const archive = JSON.parse(await (await archiveOf()).text());
    archive.storage.kv.push({ key: 'injected', value: { kind: 'json', value: true } });
    await expect(backup.readBackupFile(new Blob([JSON.stringify(archive)]))).rejects.toThrow('integrity check failed');
    expect(await db.kvGet('keep')).toBe('original');
    expect(await db.kvGet('injected')).toBeUndefined();
  });

  it('rejects unsupported schema versions before accepting archive contents', async () => {
    const archive = JSON.parse(await (await archiveOf()).text());
    archive.schemaVersion = 2;
    await expect(backup.readBackupFile(new Blob([JSON.stringify(archive)]))).rejects.toThrow('version is not supported');
  });

  it('rejects malformed binary data even when the edited archive is re-signed', async () => {
    await db.filePut('/Home/test.txt', blob('safe'));
    const archive = JSON.parse(await (await archiveOf()).text());
    archive.storage.files.find((item) => !item.dir).data = 'not base64!';
    const altered = await reSign(archive);
    await expect(backup.readBackupFile(altered)).rejects.toThrow('malformed Base64');
  });

  it('rejects traversal paths even when the archive checksum is valid', async () => {
    await db.filePut('/Home/test.txt', blob('safe'));
    const archive = JSON.parse(await (await archiveOf()).text());
    archive.storage.files.find((item) => !item.dir).path = '/Home/../escape.txt';
    const altered = await reSign(archive);
    await expect(backup.readBackupFile(altered)).rejects.toThrow('unsafe file path');
  });

  it('rejects non-canonical relative paths in imported backups', async () => {
    await db.filePut('/Pictures/capture.png', blob('png-bytes', 'image/png'));
    const archive = JSON.parse(await (await archiveOf()).text());
    archive.storage.files[0].path = 'Pictures/capture.png';

    await expect(backup.readBackupFile(await reSign(archive))).rejects.toThrow('duplicate or unsafe file path');
  });

  it('rejects control characters in stored paths even when the archive checksum is valid', async () => {
    const archive = JSON.parse(await (await archiveOf()).text());
    archive.storage.files.push({ path: '/Home/unsafe\u0001name.txt', dir: true, mtime: 1 });
    const altered = await reSign(archive);
    await expect(backup.readBackupFile(altered)).rejects.toThrow('unsafe file path');
  });

  it('rejects empty path segments, trailing separators and backslashes', async () => {
    const archive = JSON.parse(await (await archiveOf()).text());
    archive.storage.files.push(
      { path: '/Home//double.txt', dir: true, mtime: 1 },
      { path: '/Home/trailing/', dir: true, mtime: 1 },
      { path: '/Home/back\\\\slash', dir: true, mtime: 1 },
    );
    const altered = await reSign(archive);
    await expect(backup.readBackupFile(altered)).rejects.toThrow('unsafe file path');
  });

  it('rejects an invalid timestamp in the signed manifest', async () => {
    const archive = JSON.parse(await (await archiveOf()).text());
    archive.manifest.createdAt = 'not-a-date';
    const altered = await reSign(archive);
    await expect(backup.readBackupFile(altered)).rejects.toThrow('invalid export timestamp');
  });

  it('refuses to export a stored path that is not canonical', async () => {
    await db.filePut('/Home//unsafe.txt', blob('unsafe'));
    await expect(archiveOf()).rejects.toThrow('cannot be represented safely');
  });

  it('rejects archive files above the hard input limit without reading them', async () => {
    const oversized = { size: backup.MAX_ARCHIVE_BYTES + 1, text: vi.fn() };
    await expect(backup.readBackupFile(oversized)).rejects.toThrow('180 MiB import limit');
    expect(oversized.text).not.toHaveBeenCalled();
  });

  it('rolls the IndexedDB and localStorage state back if settings cannot be restored', async () => {
    await db.kvSet('sqlite.db', 'new');
    localStorage.setItem('webos.persona', 'new');
    const restored = await backup.readBackupFile(await archiveOf());

    await db.dbApplyState({ kvEntries: [['sqlite.db', 'old']], files: [{ path: '/Home/old.txt', blob: blob('old'), type: 'text/plain', size: 3, mtime: 1 }] });
    localStorage.clear();
    localStorage.setItem('webos.persona', 'old');
    const originalSet = localStorage.setItem.bind(localStorage);
    let rejectOnce = true;
    vi.spyOn(localStorage, 'setItem').mockImplementation((key, value) => {
      if (key === 'webos.persona' && rejectOnce) {
        rejectOnce = false;
        throw {};
      }
      return originalSet(key, value);
    });

    await expect(backup.restoreBackup(restored)).rejects.toThrow('previous WebOS data was restored');
    expect(await db.kvGet('sqlite.db')).toBe('old');
    expect((await db.fileList()).map((item) => item.path)).toEqual(['/Home/old.txt']);
    expect(localStorage.getItem('webos.persona')).toBe('old');
  });

  it('reports when a failed restore cannot complete its settings rollback', async () => {
    await db.kvSet('sqlite.db', 'new');
    localStorage.setItem('webos.persona', 'new');
    const restored = await backup.readBackupFile(await archiveOf());
    await db.dbApplyState({ kvEntries: [['sqlite.db', 'old']], files: [] });
    localStorage.clear();
    localStorage.setItem('webos.persona', 'old');
    vi.spyOn(localStorage, 'setItem').mockImplementation((key) => {
      if (key === 'webos.persona') throw {};
    });

    await expect(backup.restoreBackup(restored)).rejects.toThrow('automatic rollback also failed');
    expect(await db.kvGet('sqlite.db')).toBe('old');
    expect(localStorage.getItem('webos.persona')).toBeNull();
  });

  it('refuses unsupported structured-clone types for an allowlisted key', async () => {
    await db.kvSet('sqlite.db', new Map([['x', 1]]));
    await expect(archiveOf()).rejects.toThrow('unsupported type');
  });

  it('rejects importing an unapproved IndexedDB key even with a valid checksum', async () => {
    const archive = JSON.parse(await (await archiveOf()).text());
    archive.storage.kv.push({ key: 'auth.refresh_token', value: { kind: 'json', value: 'stolen' } });
    const altered = await reSign(archive);
    await expect(backup.readBackupFile(altered)).rejects.toThrow('unsupported database key');
  });
});
