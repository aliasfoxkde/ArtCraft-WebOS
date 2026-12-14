// Files app: virtual-disk CRUD (create/rename/delete/upload/download), the
// derived-folder listing, preview dispatch by kind, and the "This device"
// File System Access view. ../src/os/db.js is mocked with an in-memory store
// that honors the real API's shapes (records carry blobs; fileGet returns
// { blob, type }).
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act, fireEvent, cleanup, within } from '@testing-library/react';
import { OSProvider, useOS } from '../src/os/state.jsx';
import { filePut } from '../src/os/db.js';

const h = vi.hoisted(() => ({ files: [], kvEntries: [] }));
const backupApi = vi.hoisted(() => ({
  BACKUP_LOCAL_STORAGE_KEYS: ['webos.notepad.v1'],
  BACKUP_KV_KEYS: ['sqlite.db'],
  createBackupBlob: vi.fn(async () => new Blob(['backup'])),
  readBackupFile: vi.fn(async () => ({
    counts: { files: 2, folders: 1, keyValues: 1, settings: 3 },
    payloadBytes: 0, files: [], kvEntries: [], localStorageEntries: [],
  })),
  restoreBackup: vi.fn(async () => {}),
}));

vi.mock('../src/os/backup.js', () => backupApi);

vi.mock('../src/os/db.js', () => ({
  dbReadState: async () => ({ files: h.files, kvEntries: h.kvEntries }),
  fileList: async () => h.files,
  fileGet: async (path) => {
    const r = h.files.find((f) => f.path === path && !f.dir);
    return r ? { blob: r.blob, type: r.type } : null;
  },
  filePut: vi.fn(async (path, blob, type) => {
    h.files = h.files.filter((f) => f.path !== path && !f.path.startsWith(`${path}/`));
    h.files.push({ path, dir: false, type: type || blob.type || '', size: blob.size, mtime: 1, blob });
  }),
  fileDel: async (path) => { h.files = h.files.filter((f) => f.path !== path); },
  fileDelTree: async (path) => { h.files = h.files.filter((f) => f.path !== path && !f.path.startsWith(`${path}/`)); },
  dirPut: async (path) => {
    if (!h.files.some((f) => f.path === path)) h.files.push({ path, dir: true, mtime: 1 });
  },
}));

import FilesApp from '../src/apps/files/Files.jsx';

let cur;
const Probe = () => {
  // eslint-disable-next-line react-hooks/globals
  cur = useOS();
  return null;
};

const seed = (...recs) => { h.files = recs.map((r) => ({ mtime: 1, ...r })); };
const blobOf = (text, type = 'text/plain') => new Blob([text], { type });
const fileRec = (path, text, type = 'text/plain') => ({
  path, dir: false, type, size: text.length, blob: blobOf(text, type),
});

beforeEach(() => {
  localStorage.clear();
  cleanup();
  document.body.innerHTML = '';
  h.files = [];
  h.kvEntries = [];
  backupApi.createBackupBlob.mockReset().mockResolvedValue(new Blob(['backup']));
  backupApi.readBackupFile.mockReset().mockResolvedValue({
    counts: { files: 2, folders: 1, keyValues: 1, settings: 3 },
    payloadBytes: 0, files: [], kvEntries: [], localStorageEntries: [],
  });
  backupApi.restoreBackup.mockReset().mockResolvedValue(undefined);
  // iframes/pdfs would really fetch; object URLs are asserted, not loaded
  vi.stubGlobal('fetch', () => new Promise(() => {}));
  vi.stubGlobal('confirm', vi.fn());
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test');
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const mountFiles = () => {
  const c = render(
    <OSProvider>
      <Probe />
      <FilesApp />
    </OSProvider>
  );
  return c;
};

const ctxMenu = async (el) => {
  fireEvent.contextMenu(el, { clientX: 10, clientY: 10 });
  await act(async () => {});
};

describe('Files — disk tab', () => {
  it('starts at Home with the empty-state hint', async () => {
    mountFiles();
    expect(await screen.findByText(/Empty — drop files anywhere/)).toBeTruthy();
    expect(screen.getByText('WebOS disk')).toBeTruthy();
    expect(screen.getByTitle('Up one folder').disabled).toBe(true); // already at root
    expect(screen.getByText(/IndexedDB/)).toBeTruthy();
  });

  it('lists files and derives folders from path prefixes; footer counts', async () => {
    seed(
      fileRec('/Home/Docs/a.md', '# hi'),
      fileRec('/Home/notes.txt', 'hello'),
      fileRec('/Home/todo.txt', 'x'),
      { path: '/Home/Pics', dir: true },
    );
    mountFiles();
    await screen.findByTitle('notes.txt — 5 B');
    expect(screen.getByTitle('Docs — folder')).toBeTruthy(); // derived from Docs/a.md
    expect(screen.getByTitle('Pics — folder')).toBeTruthy(); // explicit marker
    // a.md counts as the Docs folder's content, not a Home file
    expect(screen.getByText('2 folders · 2 files')).toBeTruthy();
  });

  it('searches the current folder and filters by media type', async () => {
    seed(fileRec('/Home/photo.png', 'img', 'image/png'), fileRec('/Home/voice.webm', 'voice', 'audio/webm'), fileRec('/Home/clip.mp4', 'video', 'video/mp4'), fileRec('/Home/notes.txt', 'words'), fileRec('/Home/archive.zip', 'data', 'application/zip'));
    mountFiles();
    await screen.findByTitle('photo.png — 3 B');
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search files' }), { target: { value: 'voice' } });
    expect(screen.getByTitle('voice.webm — 5 B')).toBeTruthy();
    expect(screen.queryByTitle('photo.png — 3 B')).toBeNull();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search files' }), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('Filter file types'), { target: { value: 'img' } });
    expect(screen.getByTitle('photo.png — 3 B')).toBeTruthy();
    expect(screen.queryByTitle('voice.webm — 5 B')).toBeNull();
    fireEvent.change(screen.getByLabelText('Filter file types'), { target: { value: 'media' } });
    expect(screen.getByTitle('clip.mp4 — 5 B')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Filter file types'), { target: { value: 'vid' } });
    expect(screen.getByTitle('clip.mp4 — 5 B')).toBeTruthy();
    expect(screen.queryByTitle('photo.png — 3 B')).toBeNull();
    fireEvent.change(screen.getByLabelText('Filter file types'), { target: { value: 'aud' } });
    expect(screen.getByTitle('voice.webm — 5 B')).toBeTruthy();
  });

  it('explains when the current search and type filter match no files', async () => {
    seed(fileRec('/Home/photo.png', 'img', 'image/png'));
    mountFiles();
    await screen.findByTitle('photo.png — 3 B');
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search files' }), { target: { value: 'missing' } });
    expect(await screen.findByText('No files match your search or filter.')).toBeTruthy();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search files' }), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('Filter file types'), { target: { value: 'text' } });
    expect(await screen.findByText('No files match your search or filter.')).toBeTruthy();
  });

  it('opens common media folders from quick navigation and ignores whitespace-only search', async () => {
    seed(
      fileRec('/Home/Photos/photo.png', 'img', 'image/png'),
      fileRec('/Home/Recordings/voice.ogg', 'voice', 'audio/ogg'),
      fileRec('/Home/Documents/notes.txt', 'words'),
    );
    mountFiles();
    const location = screen.getByRole('navigation', { name: 'Location' });
    fireEvent.click(screen.getByRole('button', { name: 'Photos' }));
    expect(await screen.findByTitle('photo.png — 3 B')).toBeTruthy();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search files' }), { target: { value: '   ' } });
    expect(screen.getByTitle('photo.png — 3 B')).toBeTruthy();
    fireEvent.click(within(location).getByRole('button', { name: 'Recordings' }));
    expect(await screen.findByTitle('voice.ogg — 5 B')).toBeTruthy();
    fireEvent.click(within(location).getByRole('button', { name: 'Documents' }));
    fireEvent.change(screen.getByLabelText('Filter file types'), { target: { value: 'text' } });
    expect(await screen.findByTitle('notes.txt — 5 B')).toBeTruthy();
  });

  it('navigates folders via tiles, crumbs and the Up button', async () => {
    seed(fileRec('/Home/Docs/deep.txt', 'x'), fileRec('/Home/Docs/sub/inner.txt', 'y'));
    mountFiles();
    fireEvent.click(await screen.findByTitle('Docs — folder'));
    expect(await screen.findByTitle('deep.txt — 1 B')).toBeTruthy();
    expect(screen.getByText(/in \/Home\/Docs/)).toBeTruthy();
    expect(screen.getByText('sub')).toBeTruthy(); // nested dir derived
    expect(screen.getByTitle('Up one folder').disabled).toBe(false);
    fireEvent.click(screen.getByText('/ Docs')); // crumb back to itself: no-op
    fireEvent.click(screen.getByTitle('Up one folder'));
    expect(await screen.findByTitle('Docs — folder')).toBeTruthy();
  });

  it('opens text files in a dialog preview with their content', async () => {
    seed(fileRec('/Home/notes.txt', 'hello world'));
    mountFiles();
    fireEvent.click(await screen.findByTitle('notes.txt — 11 B'));
    expect(await screen.findByRole('dialog', { name: 'notes.txt' })).toBeTruthy();
    expect(screen.getByText('hello world')).toBeTruthy();
    fireEvent.click(screen.getByText('Close'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('offers "Open in FireCraft" for .fw.png files and hands it the path', async () => {
    seed({
      path: '/Home/design.fw.png', dir: false, type: 'image/png',
      size: 9, mtime: 1, blob: new Blob(['x'], { type: 'image/png' }),
    });
    mountFiles();
    const tile = await screen.findByTitle('design.fw.png — 9 B');
    await ctxMenu(tile);
    fireEvent.click(screen.getByText('Open in FireCraft'));
    await act(async () => {});
    expect(cur.windows[0]?.appId).toBe('firecraft');
    expect(cur.windows[0]?.args?.path).toBe('/Home/design.fw.png');
  });

  it('does not offer "Open in FireCraft" for other files', async () => {
    seed(fileRec('/Home/notes.txt', 'hello'));
    mountFiles();
    const tile = await screen.findByTitle('notes.txt — 5 B');
    await ctxMenu(tile);
    expect(screen.queryByText('Open in FireCraft')).toBeNull();
    expect(screen.getByText('Open in Editor')).toBeTruthy();
  });

  it('opens images in Photos via os.launch, not the inline preview', async () => {
    seed({ path: '/Home/pic.png', dir: false, type: 'image/png', size: 9, mtime: 1, blob: new Blob(['x'], { type: 'image/png' }) });
    mountFiles();
    await act(async () => { cur.install('photos'); }); // store app must exist to launch
    fireEvent.click(await screen.findByTitle('pic.png — 9 B'));
    await act(async () => {});
    expect(cur.windows[0]?.appId).toBe('photos');
    expect(cur.windows[0]?.args?.path).toBe('/Home/pic.png');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('unknown binaries say there is no preview and offer Download', async () => {
    seed(fileRec('/Home/data.bin', '\u0000\u0001', 'application/octet-stream'));
    mountFiles();
    fireEvent.click(await screen.findByTitle('data.bin — 2 B'));
    expect(await screen.findByText('No preview for this type — use Download.')).toBeTruthy();
  });

  it('downloads write an object URL onto a clicked anchor', async () => {
    seed(fileRec('/Home/notes.txt', 'hi'));
    mountFiles();
    fireEvent.click(await screen.findByTitle('Download'));
    await act(async () => {}); // download awaits fileGet before the anchor click
    expect(URL.createObjectURL).toHaveBeenCalled();
    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).toBeNull(); // download is not a preview
  });

  it('keeps the download URL alive briefly, then revokes it', async () => {
    seed(fileRec('/Home/notes.txt', 'hi'));
    mountFiles();
    const download = await screen.findByTitle('Download');
    vi.useFakeTimers();
    try {
      fireEvent.click(download);
      await act(async () => { await Promise.resolve(); });
      expect(URL.revokeObjectURL).not.toHaveBeenCalled();

      await act(async () => { await vi.advanceTimersByTimeAsync(4_999); });
      expect(URL.revokeObjectURL).not.toHaveBeenCalled();

      await act(async () => { await vi.advanceTimersByTimeAsync(1); });
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test');
    } finally {
      vi.useRealTimers();
    }
  });

  it('creates folders and files through the inline form', async () => {
    mountFiles();
    fireEvent.click(screen.getByText('New folder'));
    const input = screen.getByLabelText('New folder name');
    await act(async () => { input.focus(); });
    fireEvent.change(input, { target: { value: 'Reports' } });
    fireEvent.submit(input.closest('form'));
    await screen.findByTitle('Reports — folder');
    expect(h.files.some((f) => f.path === '/Home/Reports' && f.dir)).toBe(true);

    fireEvent.click(screen.getByText('New file'));
    const fin = screen.getByLabelText('New file name');
    fireEvent.change(fin, { target: { value: 'todo.txt' } });
    fireEvent.submit(fin.closest('form'));
    await screen.findByTitle('todo.txt — 0 B');
    expect(h.files.find((f) => f.path === '/Home/todo.txt').type).toBe('text/plain');
  });

  it('rejects invalid or duplicate names without writing', async () => {
    seed(fileRec('/Home/notes.txt', 'hi'));
    mountFiles();
    await screen.findByTitle('notes.txt — 2 B');
    fireEvent.click(screen.getByText('New file'));
    const input = screen.getByLabelText('New file name');
    fireEvent.change(input, { target: { value: '..' } });
    fireEvent.submit(input.closest('form'));
    await act(async () => {});
    expect(h.files.filter((f) => !f.dir)).toHaveLength(1); // nothing written

    fireEvent.click(screen.getByText('New file'));
    const dup = screen.getByLabelText('New file name');
    fireEvent.change(dup, { target: { value: 'notes.txt' } });
    fireEvent.submit(dup.closest('form'));
    await act(async () => {});
    expect(h.files.filter((f) => f.path === '/Home/notes.txt')).toHaveLength(1);
  });

  it('deletes files immediately and closes a preview of the deleted file', async () => {
    seed(fileRec('/Home/notes.txt', 'hi'));
    mountFiles();
    fireEvent.click(await screen.findByTitle('notes.txt — 2 B'));
    await screen.findByRole('dialog', { name: 'notes.txt' });
    fireEvent.click(screen.getByTitle('Delete'));
    await act(async () => {});
    expect(h.files).toHaveLength(0);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('folder deletes are two-step: arm ("sure?") then confirm', async () => {
    seed({ path: '/Home/Docs', dir: true }, fileRec('/Home/Docs/a.txt', 'x'));
    mountFiles();
    await screen.findByTitle('Docs — folder');
    fireEvent.click(screen.getByTitle('Delete folder (and contents)'));
    expect(screen.getByText('sure?')).toBeTruthy(); // armed — nothing deleted yet
    expect(h.files).toHaveLength(2);
    fireEvent.click(screen.getByText('sure?')); // second click inside the arm window
    await act(async () => {});
    expect(h.files).toHaveLength(0); // recursive
  });

  it('keeps file and folder action buttons outside their primary tile buttons', async () => {
    seed({ path: '/Home/Docs', dir: true }, fileRec('/Home/notes.txt', 'hi'));
    mountFiles();
    await screen.findByTitle('Docs — folder');
    const actionButtons = document.querySelectorAll('.f-actions button');
    expect(actionButtons.length).toBeGreaterThan(0);
    for (const action of actionButtons) {
      expect(action.parentElement?.closest('button')).toBeNull();
    }
  });

  it('gives icon-only tile actions explicit accessible names', async () => {
    seed({ path: '/Home/Docs', dir: true }, fileRec('/Home/notes.txt', 'hi'));
    mountFiles();
    await screen.findByTitle('Docs — folder');
    expect(screen.getByRole('button', { name: 'Delete folder Docs' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Download notes.txt' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Delete notes.txt' })).toBeTruthy();
  });

  it('uploads picked files into the current folder', async () => {
    mountFiles();
    const input = document.querySelector('input[type="file"][multiple]');
    const f = new File(['abc'], 'up.txt', { type: 'text/plain' });
    await act(async () => { fireEvent.change(input, { target: { files: [f] } }); });
    expect(h.files[0]).toMatchObject({ path: '/Home/up.txt', size: 3 });
  });

  it('does nothing when the upload picker closes without a selection', async () => {
    mountFiles();
    const input = document.querySelector('input[type="file"][multiple]');
    await act(async () => { fireEvent.change(input, { target: { files: [] } }); });
    expect(h.files).toHaveLength(0);
  });

  it('shows an accessible error when storing an uploaded file fails', async () => {
    mountFiles();
    vi.mocked(filePut).mockRejectedValueOnce(new Error('quota exceeded'));
    const input = document.querySelector('input[type="file"][multiple]');
    const file = new File(['important bytes'], 'download.txt', { type: 'text/plain' });
    await act(async () => { fireEvent.change(input, { target: { files: [file] } }); });

    expect((await screen.findByRole('status')).textContent).toBe('Upload failed: quota exceeded');
    expect(h.files).toHaveLength(0);
  });

  it('enables navigation back up after entering a folder', async () => {
    seed(fileRec('/Home/Docs/notes.txt', 'body'));
    mountFiles();
    fireEvent.click(await screen.findByTitle('Docs — folder'));
    const up = screen.getByTitle('Up one folder');
    expect(up.disabled).toBe(false);
    fireEvent.click(up);
    expect(await screen.findByTitle('Docs — folder')).toBeTruthy();
  });

  it('drag & drop uploads too', async () => {
    mountFiles();
    const grid = document.querySelector('.files');
    const dt = { files: [new File(['zz'], 'dropped.md', { type: 'text/markdown' })] };
    await act(async () => { fireEvent.drop(grid, { dataTransfer: dt }); });
    expect(h.files[0]?.path).toBe('/Home/dropped.md');
  });

  it('renames files through the context menu, preserving contents', async () => {
    seed(fileRec('/Home/notes.txt', 'body'));
    mountFiles();
    await ctxMenu(await screen.findByTitle('notes.txt — 4 B'));
    fireEvent.click(screen.getByText('Rename…'));
    const input = screen.getByLabelText('File name');
    fireEvent.change(input, { target: { value: 'renamed.txt' } });
    fireEvent.submit(input.closest('form'));
    expect(await screen.findByTitle('renamed.txt — 4 B')).toBeTruthy();
    expect(h.files.map((f) => f.path)).toEqual(['/Home/renamed.txt']);
    expect(h.files[0].size).toBe(4);
  });

  it('renames folders by moving every descendant', async () => {
    seed({ path: '/Home/Docs', dir: true }, fileRec('/Home/Docs/a.txt', 'x'), fileRec('/Home/Docs/sub/b.txt', 'y'));
    mountFiles();
    await ctxMenu(await screen.findByTitle('Docs — folder'));
    fireEvent.click(screen.getByText('Rename…'));
    const input = screen.getByLabelText('Folder name');
    fireEvent.change(input, { target: { value: 'Archive' } });
    fireEvent.submit(input.closest('form'));
    await screen.findByTitle('Archive — folder');
    // 'sub' had no explicit marker (dirs derive from file prefixes) — b.txt
    // still lands under the new tree, which is what the disk model needs
    expect(h.files.map((f) => f.path).sort()).toEqual([
      '/Home/Archive', '/Home/Archive/a.txt', '/Home/Archive/sub/b.txt',
    ]);
  });

  it('text files offer "Open in Editor" in the context menu', async () => {
    seed(fileRec('/Home/notes.txt', 'hi'), fileRec('/Home/app.bin', '\u0000', 'application/octet-stream'));
    mountFiles();
    await ctxMenu(await screen.findByTitle('notes.txt — 2 B'));
    fireEvent.click(screen.getByText('Open in Editor'));
    await act(async () => {});
    expect(cur.windows[0]?.appId).toBe('editor');
  });
});


describe('Files — backup toolbar', () => {
  it('exports a WebOS-managed data backup from the Files toolbar', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    mountFiles();
    fireEvent.click(screen.getByText('Backup'));
    await act(async () => {});
    expect(window.confirm.mock.results[0]?.value).toBe(true);
    expect(backupApi.createBackupBlob).toHaveBeenCalledTimes(1);
    expect(window.confirm.mock.calls[0][0]).toContain('Files virtual disk');
    expect(window.confirm.mock.calls[0][0]).toContain('sqlite.db');
    expect(window.confirm.mock.calls[0][0]).toContain('webos.notepad.v1');
    expect(window.confirm.mock.calls[0][0]).toContain('browser credentials/cookies');
    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalled();
    expect(screen.getByRole('status').textContent).toContain('Backup exported');
  });

  it('does not export until the user accepts the data-scope disclosure', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    mountFiles();
    fireEvent.click(screen.getByText('Backup'));
    await act(async () => {});
    expect(window.confirm).toHaveBeenCalled();
    expect(backupApi.createBackupBlob).not.toHaveBeenCalled();
    expect(HTMLAnchorElement.prototype.click).not.toHaveBeenCalled();
    expect(screen.getByRole('status').textContent).toContain('Backup cancelled');
  });

  it('opens the hidden backup file picker from Restore', () => {
    mountFiles();
    const restoreInput = screen.getByLabelText('Select WebOS backup file');
    const click = vi.spyOn(restoreInput, 'click').mockImplementation(() => {});

    fireEvent.click(screen.getByText('Restore'));

    expect(click).toHaveBeenCalledTimes(1);
  });

  it('validates a selected backup and asks before replacing WebOS data', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    backupApi.readBackupFile.mockResolvedValueOnce({
      counts: { files: 2, folders: 1, keyValues: 1, settings: 3 },
      payloadBytes: 27,
      files: [{ path: '/Home/real.txt' }, { path: '/Home/new.txt' }],
      kvEntries: [['sqlite.db', new Uint8Array([1, 2])]],
      localStorageEntries: [['webos.notepad.v1', '{"notes":[]}']],
      excludedLocalStorageKeys: ['webos.future'],
      excludedKvKeys: [],
    });
    seed(fileRec('/Home/real.txt', 'old'), fileRec('/Home/removed.txt', 'old'));
    h.kvEntries = [['sqlite.db', new Uint8Array([9])], ['plugin.private', 'preserve']];
    localStorage.setItem('webos.notepad.v1', '{"notes":["old"]}');
    mountFiles();
    const restoreInput = screen.getByLabelText('Select WebOS backup file');
    const file = new File(['hello'], 'workspace.json', { type: 'application/json' });
    await act(async () => { fireEvent.change(restoreInput, { target: { files: [file] } }); });
    expect(backupApi.readBackupFile).toHaveBeenCalledWith(file);
    expect(window.confirm).toHaveBeenCalled();
    expect(window.confirm.mock.calls[0][0]).toContain('\n\n');
    expect(window.confirm.mock.calls[0][0]).not.toContain('\\n\\n');
    expect(window.confirm.mock.calls[0][0]).toContain('sqlite.db');
    expect(window.confirm.mock.calls[0][0]).toContain('webos.notepad.v1');
    expect(window.confirm.mock.calls[0][0]).toContain('webos.future');
    expect(window.confirm.mock.calls[0][0]).toContain('Archive file: 5 B');
    expect(window.confirm.mock.calls[0][0]).toContain('decoded data: 27 B');
    expect(window.confirm.mock.calls[0][0]).toContain('/Home/real.txt');
    expect(window.confirm.mock.calls[0][0]).toContain('/Home/removed.txt');
    expect(window.confirm.mock.calls[0][0]).toContain('plugin.private');
    expect(backupApi.restoreBackup).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status').textContent).toContain('Restore complete');
  });

  it('does not restore when the user cancels the replacement prompt', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    mountFiles();
    const restoreInput = screen.getByLabelText('Select WebOS backup file');
    await act(async () => {
      fireEvent.change(restoreInput, { target: { files: [new File(['{}'], 'workspace.json')] } });
    });
    expect(backupApi.restoreBackup).not.toHaveBeenCalled();
    expect(screen.getByRole('status').textContent).toContain('Restore cancelled');
  });

  it('surfaces an export error rather than reporting a backup as complete', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    backupApi.createBackupBlob.mockRejectedValueOnce(new Error('storage denied'));
    mountFiles();
    fireEvent.click(screen.getByText('Backup'));
    await act(async () => {});
    expect(screen.getByRole('status').textContent).toContain('storage denied');
  });

  it('surfaces restore write failures after explicit confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    backupApi.restoreBackup.mockRejectedValueOnce(new Error('quota'));
    mountFiles();
    const restoreInput = screen.getByLabelText('Select WebOS backup file');
    await act(async () => {
      fireEvent.change(restoreInput, { target: { files: [new File(['{}'], 'workspace.json')] } });
    });
    expect(backupApi.restoreBackup).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status').textContent).toContain('quota');
  });

  it('surfaces backup validation errors without calling restore', async () => {
    backupApi.readBackupFile.mockRejectedValueOnce(new Error('integrity check failed'));
    mountFiles();
    const restoreInput = screen.getByLabelText('Select WebOS backup file');
    await act(async () => {
      fireEvent.change(restoreInput, { target: { files: [new File(['{}'], 'broken.json')] } });
    });
    expect(backupApi.restoreBackup).not.toHaveBeenCalled();
    expect(screen.getByRole('status').textContent).toContain('integrity check failed');
  });

});
describe('Files — device tab', () => {
  it('says honestly that the File System Access API is missing', async () => {
    mountFiles();
    fireEvent.click(screen.getByText('This device'));
    expect(await screen.findByText(/expose the File System Access API/)).toBeTruthy();
    expect(screen.getByText(/nothing from your disk is uploaded anywhere/)).toBeTruthy();
  });

  it('treats cancelling the device folder picker as a no-op', async () => {
    window.showDirectoryPicker = vi.fn().mockRejectedValue(new DOMException('cancelled', 'AbortError'));
    mountFiles();
    fireEvent.click(screen.getByText('This device'));
    fireEvent.click(await screen.findByText('Choose a folder…'));
    expect(await screen.findByText(/nothing from your disk is uploaded anywhere/)).toBeTruthy();
    expect(screen.queryByText('Choose a folder…')).toBeTruthy();
  });

  it('browses a picked device folder and imports files into the disk', async () => {
    const inner = { kind: 'directory', name: 'sub' };
    const fileHandle = {
      kind: 'file', name: 'real.txt',
      getFile: async () => new File(['from device'], 'real.txt', { type: 'text/plain' }),
    };
    const root = {
      name: 'proj',
      async *entries() { yield ['real.txt', fileHandle]; yield ['sub', inner]; },
    };
    window.showDirectoryPicker = async () => root;
    mountFiles();
    fireEvent.click(screen.getByText('This device'));
    fireEvent.click(await screen.findByText('Choose a folder…'));
    expect(await screen.findByText('real.txt')).toBeTruthy();
    expect(screen.getByText('sub')).toBeTruthy();
    expect(screen.getByText('proj')).toBeTruthy(); // crumb

    fireEvent.click(screen.getByTitle('Import into /Home'));
    await act(async () => {});
    expect(h.files[0]?.path).toBe('/Home/real.txt');
    expect(screen.getByText('WebOS disk').className).toContain('on'); // back to the disk tab
  });
});

describe('Files — context menu surface', () => {
  it('right-clicking the background offers New folder / New file / Upload / Refresh', async () => {
    mountFiles();
    await screen.findByText(/Empty — drop files anywhere/);
    await ctxMenu(document.querySelector('.f-grid'));
    const items = [...document.querySelectorAll('.ctx-item')].map((b) => b.textContent);
    expect(items).toEqual(['New folder', 'New text file', 'Upload files…', 'Refresh/Home']); // Refresh carries the cwd hint
    fireEvent.click([...document.querySelectorAll('.ctx-item')].find((b) => b.textContent === 'New text file'));
    expect(screen.getByLabelText('New file name')).toBeTruthy(); // menu action opens the form
    fireEvent.click(screen.getByText('New folder'));
    expect(screen.getByLabelText('New folder name')).toBeTruthy();
    await ctxMenu(document.querySelector('.f-grid')); // each item click closes the menu
    const inputSpy = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {});
    fireEvent.click([...document.querySelectorAll('.ctx-item')].find((b) => b.textContent === 'Upload files…'));
    expect(inputSpy).toHaveBeenCalledTimes(1);
  });

  it('folder menu: Open navigates; Delete arms then confirms via the menu', async () => {
    seed({ path: '/Home/Docs', dir: true }, fileRec('/Home/Docs/a.txt', 'x'));
    mountFiles();
    await ctxMenu(await screen.findByTitle('Docs — folder'));
    fireEvent.click(screen.getByText('Open'));
    expect(await screen.findByTitle('a.txt — 1 B')).toBeTruthy(); // cwd is now /Home/Docs
    fireEvent.click(screen.getByText('Home'));
    await ctxMenu(await screen.findByTitle('Docs — folder'));
    fireEvent.click(screen.getByText('Delete')); // arms
    expect(h.files).toHaveLength(2); // nothing gone yet
    await ctxMenu(await screen.findByTitle('Docs — folder'));
    fireEvent.click(screen.getByText('Confirm delete'));
    await act(async () => {});
    expect(h.files).toHaveLength(0); // recursive delete confirmed
  });

  it('file menu: Open previews, Download anchors, Delete removes outright', async () => {
    seed(fileRec('/Home/notes.txt', 'body'));
    mountFiles();
    const tile = await screen.findByTitle('notes.txt — 4 B');
    await ctxMenu(tile);
    fireEvent.click(screen.getByText('Open'));
    expect(await screen.findByRole('dialog', { name: 'notes.txt' })).toBeTruthy();
    fireEvent.click(screen.getByText('Close'));
    await ctxMenu(tile);
    fireEvent.click(screen.getByText('Download'));
    await act(async () => {});
    expect(URL.createObjectURL).toHaveBeenCalled();
    await ctxMenu(tile);
    fireEvent.click(screen.getByText('Delete'));
    await act(async () => {});
    expect(h.files).toHaveLength(0);
  });
});

describe('Files — toolbar, crumbs, form-cancel paths', () => {
  it('the Upload button delegates to the hidden file input', async () => {
    mountFiles();
    await screen.findByText(/Empty — drop files anywhere/);
    const spy = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {});
    fireEvent.click(screen.getByText('Upload'));
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('the Home crumb returns to the root from a nested folder', async () => {
    seed(fileRec('/Home/Docs/deep.txt', 'x'));
    mountFiles();
    fireEvent.click(await screen.findByTitle('Docs — folder'));
    expect(screen.getByText(/in \/Home\/Docs/)).toBeTruthy();
    fireEvent.click(screen.getByText('Home'));
    expect(await screen.findByTitle('Docs — folder')).toBeTruthy();
    expect(screen.getByTitle('Up one folder').disabled).toBe(true);
  });

  it('drag over arms the drop affordance; drag leave disarms it', async () => {
    mountFiles();
    const grid = document.querySelector('.files');
    expect(grid.className).not.toContain('drop');
    fireEvent.dragOver(grid);
    expect(grid.className).toContain('drop');
    fireEvent.dragLeave(grid);
    expect(grid.className).not.toContain('drop');
  });

  it('Escape cancels the create form without writing; plain blur commits it', async () => {
    mountFiles();
    fireEvent.click(screen.getByText('New folder'));
    const input = screen.getByLabelText('New folder name');
    fireEvent.change(input, { target: { value: 'Cancelled' } });
    fireEvent.keyDown(input, { key: 'Escape' });
    fireEvent.blur(input);
    expect(screen.queryByLabelText('New folder name')).toBeNull();
    expect(h.files).toHaveLength(0);

    fireEvent.click(screen.getByText('New file'));
    const fin = screen.getByLabelText('New file name');
    fireEvent.change(fin, { target: { value: 'blur-made.txt' } });
    fireEvent.blur(fin); // blur alone is a commit
    expect(await screen.findByTitle('blur-made.txt — 0 B')).toBeTruthy();
    expect(h.files[0].path).toBe('/Home/blur-made.txt');
  });

  it('Escape cancels a file rename; plain blur commits it', async () => {
    seed(fileRec('/Home/notes.txt', 'hi'));
    mountFiles();
    let tile = await screen.findByTitle('notes.txt — 2 B');
    await ctxMenu(tile);
    fireEvent.click(screen.getByText('Rename…'));
    const input = screen.getByLabelText('File name');
    fireEvent.change(input, { target: { value: 'nope.txt' } });
    fireEvent.keyDown(input, { key: 'Escape' });
    fireEvent.blur(input);
    expect(screen.queryByLabelText('File name')).toBeNull();
    expect(h.files[0].path).toBe('/Home/notes.txt');

    tile = screen.getByTitle('notes.txt — 2 B');
    await ctxMenu(tile);
    fireEvent.click(screen.getByText('Rename…'));
    const again = screen.getByLabelText('File name');
    fireEvent.change(again, { target: { value: 'blur-named.txt' } });
    fireEvent.blur(again);
    expect(await screen.findByTitle('blur-named.txt — 2 B')).toBeTruthy();
  });

  it('Escape cancels a folder rename; plain blur commits it', async () => {
    seed({ path: '/Home/Docs', dir: true }, fileRec('/Home/Docs/a.txt', 'x'));
    mountFiles();
    await ctxMenu(await screen.findByTitle('Docs — folder'));
    fireEvent.click(screen.getByText('Rename…'));
    const input = screen.getByLabelText('Folder name');
    fireEvent.change(input, { target: { value: 'Nope' } });
    fireEvent.keyDown(input, { key: 'Escape' });
    fireEvent.blur(input);
    expect(screen.queryByLabelText('Folder name')).toBeNull();
    expect(h.files[0].path).toBe('/Home/Docs');

    await ctxMenu(screen.getByTitle('Docs — folder'));
    fireEvent.click(screen.getByText('Rename…'));
    const again = screen.getByLabelText('Folder name');
    fireEvent.change(again, { target: { value: 'Blur Dir' } });
    fireEvent.blur(again);
    expect(await screen.findByTitle('Blur Dir — folder')).toBeTruthy();
  });
});

describe('Files — device tab navigation', () => {
  const fileHandle = (name, text) => ({
    kind: 'file', name,
    getFile: async () => new File([text], name, { type: 'text/plain' }),
  });
  const dirHandle = (name, kids) => ({
    kind: 'directory', name,
    getDirectoryHandle: async (seg) => kids[seg],
    async *entries() { for (const child of Object.values(kids)) yield [child.name, child]; },
  });

  const proj = dirHandle('proj', {
    'real.txt': fileHandle('real.txt', 'from device'),
    'sub': dirHandle('sub', {
      'deep': dirHandle('deep', { 'leaf.txt': fileHandle('leaf.txt', 'leaf') }),
      'inner.txt': fileHandle('inner.txt', 'inner'),
    }),
  });

  const pick = async () => {
    window.showDirectoryPicker = async () => proj;
    mountFiles();
    fireEvent.click(screen.getByText('This device'));
    fireEvent.click(await screen.findByText('Choose a folder…'));
    await screen.findByText('real.txt');
  };

  it('walks into nested folders and back out via Up', async () => {
    await pick();
    fireEvent.click(screen.getByText('sub'));
    expect(await screen.findByText('inner.txt')).toBeTruthy();
    expect(screen.getByText('/ sub')).toBeTruthy(); // device crumb for the nested path
    fireEvent.click(screen.getByText('deep'));
    expect(await screen.findByText('leaf.txt')).toBeTruthy();
    fireEvent.click(screen.getByTitle('Up one folder')); // devWalk(['sub'])
    expect(await screen.findByText('inner.txt')).toBeTruthy();
    fireEvent.click(screen.getByTitle('Up one folder'));
    expect(await screen.findByText('real.txt')).toBeTruthy();
    expect(screen.getByTitle('Up one folder').disabled).toBe(true);
  });

  it('opening a device file previews it; Import copies it into the disk', async () => {
    await pick();
    fireEvent.click(screen.getByText('real.txt'));
    const dialog = await screen.findByRole('dialog', { name: 'real.txt' });
    expect(dialog.textContent).toContain('from device');
    fireEvent.click(screen.getByText('Import'));
    await act(async () => {});
    expect(h.files[0]).toMatchObject({ path: '/Home/real.txt', size: 11 });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('WebOS disk').className).toContain('on'); // import lands you on the disk
    // and the tabs still swap freely afterwards
    fireEvent.click(screen.getByText('This device'));
    expect(await screen.findByText('real.txt')).toBeTruthy();
    fireEvent.click(screen.getByText('WebOS disk'));
    expect(await screen.findByText(/IndexedDB/)).toBeTruthy();
  });

  it('device view has no background menu — it is read-only', async () => {
    await pick();
    await ctxMenu(document.querySelector('.f-grid')); // data-cm="fbg" on the device tab
    expect(document.querySelector('.ctx-menu')).toBeNull(); // the guard returns no items
  });

  it('the disk preview header offers Download without closing the dialog', async () => {
    seed(fileRec('/Home/notes.txt', 'hello'));
    mountFiles();
    fireEvent.click(await screen.findByTitle('notes.txt — 5 B'));
    const dialog = await screen.findByRole('dialog', { name: 'notes.txt' });
    fireEvent.click([...dialog.querySelectorAll('button')].find((b) => b.textContent === 'Download'));
    await act(async () => {});
    expect(URL.createObjectURL).toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: 'notes.txt' })).toBeTruthy();
  });
});

describe('Files — background menu New folder item', () => {
  it('the menu item itself seeds the folder form with its default name', async () => {
    mountFiles();
    await screen.findByText(/Empty — drop files anywhere/);
    await ctxMenu(document.querySelector('.f-grid'));
    // the toolbar also carries a literal "New folder" button — query menu items only
    fireEvent.click([...document.querySelectorAll('.ctx-item')].find((b) => b.textContent === 'New folder'));
    expect(screen.getByLabelText('New folder name').value).toBe('New folder');
  });
});
