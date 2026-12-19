// Full-system polish + functional sweep for ArtCraft WebOS.
// Boots the built dist, drives EVERY first-party surface (shell, plugin
// apps, settings sections, App Store, external embeds, persistence),
// screenshots each, and attributes console errors to the phase that caused
// them. Verdict: per-phase PASS/FAIL + overall.
//
// One phase goes past the pixels: `state-assertions` reads the shell's
// internal state over CDP — the window registry in the OS reducer and the
// records in the IndexedDB database the shell persists to — so a surface
// that renders the right pixels over the wrong state still fails.
//
// Lives in packaging/e2e/ so it survives scratch GC. Build first
// (cd webos && npm run build), then from the repo root:
//   node packaging/e2e/webos-sweep.mjs
// Env overrides: WEBOS_DIR (shell checkout), CHROME, SWEEP_SHOTS, SWEEP_PORT,
// and SWEEP_BASE_URL for disposable-profile smoke runs against a deployed site.
import { mkdtempSync, rmSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchFirecraftReleaseMetadata } from './firecraft-release-metadata.js';
import { formatSweepResult } from './log-format.js';
import { waitForPageTarget } from './targets.js';
import { createCdpClient } from './cdp-client.js';
import { parseSweepArgs, shouldRunSweepPhase } from './phase-selection.js';
import { resolveSweepTarget } from './sweep-target.js';

const PLUGIN_ORDER = ['terminal', 'calc', 'notepad', 'editor', 'files', 'browser', 'taskmgr', 'photos', 'video', 'weather', 'chat'];
const EMBED_PHASES = [['cadcraft', 12000], ['photocraft', 12000], ['firecraft', 15000], ['youtube', 5000]];
const PHASE_NAMES = [
  'boot-welcome', 'keyboard-files', 'shell-startmenu', 'shell-calendar', 'shell-contextmenu', 'shell-window-mgmt',
  ...PLUGIN_ORDER.map((appId) => `app-${appId}`),
  'editor-byte-roundtrip', 'files-photos-roundtrip', 'browser-download-to-files',
  'settings-sections', 'settings-appearance-live', 'store-install',
  ...EMBED_PHASES.map(([id]) => `embed-${id}`),
  'firecraft-launch-ready', 'firecraft-open-with', 'state-assertions', 'backup-restore-profile',
  'mobile-layout', 'notification-center', 'window-tiling', 'taskbar-groups', 'offline-reconnect', 'persistence',
];
let selection;
try {
  selection = parseSweepArgs(process.argv.slice(2), PHASE_NAMES);
} catch (error) {
  console.error(`sweep: ${error.message}`);
  console.error('Usage: node packaging/e2e/webos-sweep.mjs [--phase <name>]');
  process.exit(2);
}
if (selection.help) {
  console.log('Usage: node packaging/e2e/webos-sweep.mjs [--phase <name>]');
  console.log('Without --phase, the complete sweep runs. A selected phase runs with boot-welcome as desktop setup.');
  console.log(`Phases: ${PHASE_NAMES.join(', ')}`);
  process.exit(0);
}

const PORT = Number(process.env.SWEEP_PORT || 4219);
const SHOTS = process.env.SWEEP_SHOTS || '/var/tmp/sweep-shots';
let SWEEP_TARGET;
try {
  SWEEP_TARGET = resolveSweepTarget({ baseUrl: process.env.SWEEP_BASE_URL, port: PORT });
} catch (error) {
  console.error(`sweep: ${error.message}`);
  process.exit(2);
}
mkdirSync(SHOTS, { recursive: true });

/* ---- serve dist/ ---- */
// WEBOS_DIR defaults to the webos/ checkout that ships next to this script,
// so the sweep runs in CI (where the checkout path is unknown) as well as
// locally. Override with WEBOS_DIR=... when pointing at a different tree.
const REPO_ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const WEBOS_DIR = process.env.WEBOS_DIR || join(REPO_ROOT, 'webos');
const initSqlJs = (await import(join(WEBOS_DIR, 'node_modules/sql.js/dist/sql-wasm.js'))).default;
const SQL = await initSqlJs({ locateFile: (file) => join(WEBOS_DIR, 'node_modules/sql.js/dist', file) });
if (!existsSync(join(WEBOS_DIR, 'dist', 'index.html'))) {
  console.error(`sweep: no build at ${join(WEBOS_DIR, 'dist', 'index.html')} — run "npm run build" in webos/ first`);
  process.exit(2);
}

let srv = null;
if (SWEEP_TARGET.mode === 'local') {
  srv = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1',
    '--port', String(PORT), '--strictPort', '--bypass-lock'],
  { cwd: WEBOS_DIR, detached: true, stdio: 'pipe' });
}
let targetReady = false;
for (let i = 0; i < 40; i++) {
  try {
    const response = await fetch(`${SWEEP_TARGET.baseUrl}/`);
    if (response.ok) { targetReady = true; break; }
  } catch {}
  await new Promise((r) => setTimeout(r, 500));
}
if (!targetReady) {
  console.error(`sweep: target did not become available: ${SWEEP_TARGET.baseUrl}`);
  if (srv) { try { process.kill(-srv.pid, 'SIGKILL'); } catch {} }
  process.exit(2);
}

/* ---- chromium ---- */
const CHROME_CANDIDATES = [
  process.env.CHROME,
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
].filter(Boolean);
const CHROME = CHROME_CANDIDATES.find((c) => existsSync(c));
if (!CHROME) {
  console.error(`sweep: no browser found — looked at ${CHROME_CANDIDATES.join(', ')}. `
    + 'Set CHROME=/path/to/chromium.');
  process.exit(2);
}
console.log(`sweep: browser ${CHROME}`);
const profile = mkdtempSync(join(tmpdir(), 'sweep-'));
const chr = spawn(CHROME, [
  '--headless=new', '--remote-debugging-port=0', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--enable-webgl', '--ignore-gpu-blocklist',
  '--disable-dev-shm-usage', '--no-first-run', '--window-size=1440,900',
  // CI containers run as root with no user namespaces; the sandbox cannot be
  // entered there, so disable it explicitly.
  '--no-sandbox',
  `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'pipe' });
// Chromium announces its DevTools endpoint on stderr, but the line does not
// necessarily arrive in the FIRST chunk — on a CI runner the first chunk is
// usually a dbus/GL warning. Keep reading until the endpoint shows up.
let stderr = '';
const wsPort = await new Promise((resolve, reject) => {
  const activePortFile = join(profile, 'DevToolsActivePort');
  const resolvePort = (port) => {
    clearTimeout(timer);
    clearInterval(portFilePoll);
    resolve(port);
  };
  const timer = setTimeout(
    () => {
      clearInterval(portFilePoll);
      reject(new Error(`chromium did not report a DevTools port\n${stderr.slice(-500)}`));
    },
    // 60s: under concurrent load (coverage runs, CI pipelines) a cold
    // Chromium start has been observed to exceed 30s before announcing
    // the endpoint — the retry-then-pass flake on 2026-10-25.
    60000,
  );
  const portFilePoll = setInterval(() => {
    try {
      const port = readFileSync(activePortFile, 'utf8').split('\n')[0].trim();
      if (/^\d+$/.test(port)) resolvePort(port);
    } catch { /* Chromium has not written its DevTools port file yet. */ }
  }, 100);
  chr.stderr.on('data', (d) => {
    stderr += d;
    const m = stderr.match(/DevTools listening on (ws:\/\/\S+)/);
    if (!m) return;
    try { resolvePort(new URL(m[1]).port); } catch (e) {
      clearTimeout(timer);
      clearInterval(portFilePoll);
      reject(e);
    }
  });
});
const target = await waitForPageTarget(async () =>
  (await fetch(`http://127.0.0.1:${wsPort}/json/list`)).json());
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

let curPhase = 'boot';
let curSubstep = '';
const errors = [];
const { send, waitForProtocolEvent } = createCdpClient(ws, {
  getCurrentPhase: () => curPhase,
  onRuntimeError: (error) => errors.push(error),
});
await send('Page.enable'); await send('Runtime.enable');
// FireCraft bridge capture — inject once before first navigation so all phases can use it
await send('Page.addScriptToEvaluateOnNewDocument', { source: `
  window.__fcBridge = [];
  window.addEventListener('message', (e) => {
    if (e.data?.source === 'firecraft') window.__fcBridge.push(e.data);
  });
  window.__sendToFirecraft = (msg) => {
    const f = document.querySelector('.win iframe');
    if (f && f.contentWindow) f.contentWindow.postMessage(msg, '*');
  };
` });

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const evalJs = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.exception?.description
    || r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'eval failed');
  return r.result.value;
};
let firecraftVersionVerified = false;
const verifyFireCraftRelease = async () => {
  if (firecraftVersionVerified) return;
  if (!expectedFirecraftVersion) throw new Error('FireCraft version is missing from the registry');
  const release = await fetchFirecraftReleaseMetadata('https://firecraft-web.pages.dev/');
  console.log(`FireCraft deployed release: ${release.version}; registry expects ${expectedFirecraftVersion} (${release.commit})`);
  if (release.version !== expectedFirecraftVersion) {
    throw new Error(`FireCraft release mismatch: deployed ${release.version}, registry expects ${expectedFirecraftVersion}`);
  }
  firecraftVersionVerified = true;
};
let shotN = 0;
const shot = async (name) => {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  const { writeFileSync } = await import('node:fs');
  writeFileSync(join(SHOTS, `${String(++shotN).padStart(2, '0')}-${name}.png`),
    Buffer.from(r.data, 'base64'));
};
const poll = async (expr, ms = 30000, step = 400) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (await evalJs(expr).catch(() => false)) return true;
    await wait(step);
  }
  return false;
};
// Regression class (P14.1/P14.2): an assertion on DOM/async state must poll,
// never one-shot after a fixed wait() — a slow React mount or fetch fails the run.
const assertPoll = async (expr, msg, ms = 8000) => {
  if (!await poll(expr, ms)) throw new Error(msg);
};
const verifyNotepadAutosaveError = async (screenshotName, expectedWidth) => {
  try {
    await evalJs(`(() => {
      if (window.__sweepOriginalStorageSetItem) throw new Error('storage failure harness is already active');
      window.__sweepOriginalStorageSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function(key, value) {
        if (key === 'webos.notepad.v1') throw new DOMException('quota full', 'QuotaExceededError');
        return window.__sweepOriginalStorageSetItem.call(this, key, value);
      };
      const field = document.querySelector('.win textarea[aria-label="Note text"]');
      if (!field) throw new Error('Notepad editor did not mount');
      const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
      set.call(field, 'Autosave failure viewport check');
      field.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    })()`);
    await assertPoll(`!!document.querySelector('.np-msg-error')`, 'Notepad did not show the storage failure status');
    const layout = await evalJs(`(() => {
      const footer = document.querySelector('.np-status');
      const status = document.querySelector('.np-msg-error');
      const mobileNotes = document.querySelector('.np-mobile-notes');
      const saveButton = document.querySelector('.np-btn');
      if (!footer || !status || !mobileNotes || !saveButton) return null;
      const f = footer.getBoundingClientRect();
      const s = status.getBoundingClientRect();
      const b = saveButton.getBoundingClientRect();
      const mobileToggle = mobileNotes.getBoundingClientRect();
      const buttonTarget = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      return {
        viewport: window.innerWidth,
        horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        statusWithinFooter: s.left >= f.left - 1 && s.right <= f.right + 1 && s.top >= f.top - 1 && s.bottom <= f.bottom + 1,
        statusTextFits: status.scrollWidth <= status.clientWidth + 1,
        saveButtonReachable: b.width > 0 && b.height > 0 && b.left >= 0 && b.right <= window.innerWidth && b.top >= 0 && b.bottom <= window.innerHeight && (buttonTarget === saveButton || saveButton.contains(buttonTarget)),
        mobileNotesToggleVisible: ${expectedWidth > 600} || mobileToggle.width > 0,
        floatingFabHidden: ${expectedWidth > 600} || !document.querySelector('#home-fab'),
      };
    })()`);
    if (!layout || layout.viewport !== expectedWidth || layout.horizontalOverflow || !layout.statusWithinFooter || !layout.statusTextFits || !layout.saveButtonReachable || !layout.mobileNotesToggleVisible || !layout.floatingFabHidden) {
      throw new Error(`Notepad autosave error layout failed at ${expectedWidth}px: ${JSON.stringify(layout)}`);
    }
    await shot(screenshotName);
  } finally {
    await evalJs(`(() => {
      if (!window.__sweepOriginalStorageSetItem) return false;
      Storage.prototype.setItem = window.__sweepOriginalStorageSetItem;
      delete window.__sweepOriginalStorageSetItem;
      return true;
    })()`);
  }
};
const settleAnim = () => evalJs(`getAnimations().forEach(a => a.finish()); true`).catch(() => true);
const clickAt = async (x, y, button = 'left') => {
  for (const t of ['mousePressed', 'mouseReleased'])
    await send('Input.dispatchMouseEvent', { type: t, x, y, button, clickCount: 1, buttons: button === 'left' ? 1 : 2 });
};
const pressTab = async () => {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
};
const pressEnter = async () => {
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await send('Input.dispatchKeyEvent', { type: 'char', key: 'Enter', text: '\r', unmodifiedText: '\r' });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
};
const tabUntil = async (condition, maxTabs = 120) => {
  for (let count = 0; count < maxTabs; count++) {
    if (await evalJs(condition)) return;
    await pressTab();
  }
  throw new Error(`keyboard focus did not reach target: ${condition}`);
};
const centerOf = async (sel) => evalJs(`(() => {
  const b = document.querySelector(${JSON.stringify(sel)})?.getBoundingClientRect();
  return b ? [b.x + b.width / 2, b.y + b.height / 2] : null;
})()`);
const ensureNetworkPanelOpen = async () => {
  if (await evalJs(`!!document.querySelector('.net-pop')`)) return;
  await clickAt(...(await centerOf('.tray-btn[data-tray="net"]')));
};
const typeText = async (text) => { await send('Input.insertText', { text }); };
const downloadFromFiles = async (filename) => {
  const downloadDir = join(profile, 'downloads');
  mkdirSync(downloadDir, { recursive: true });
  await send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir });
  const fileTile = `.f-grid .f-tile-main[title^=${JSON.stringify(filename)}]`;
  await assertPoll(`!!document.querySelector(${JSON.stringify(fileTile)})`, `Files did not show ${filename}`);
  await evalJs(`document.querySelector(${JSON.stringify(fileTile)})?.closest('.f-tile')?.querySelector('[title="Download"]')?.click()`);
  const downloadedPath = join(downloadDir, filename);
  for (let attempt = 0; attempt < 80 && (!existsSync(downloadedPath) || existsSync(`${downloadedPath}.crdownload`)); attempt++) await wait(100);
  if (!existsSync(downloadedPath) || existsSync(`${downloadedPath}.crdownload`)) throw new Error(`Files download did not complete ${filename}`);
  const bytes = readFileSync(downloadedPath);
  rmSync(downloadDir, { recursive: true, force: true });
  return bytes;
};
const installBackupDbHarness = () => evalJs(`window.__sweepBackupDb = (() => {
  let connection;
  const open = () => connection || (connection = new Promise((resolve, reject) => {
    const request = indexedDB.open('webos', 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains('kv')) request.result.createObjectStore('kv');
      if (!request.result.objectStoreNames.contains('files')) request.result.createObjectStore('files', { keyPath: 'path' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }));
  const write = async (store, value, key) => {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      const objectStore = tx.objectStore(store);
      if (key === undefined) objectStore.put(value); else objectStore.put(value, key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('write aborted'));
    });
  };
  const read = async (store, key) => {
    const db = await open();
    return new Promise((resolve, reject) => {
      const request = db.transaction(store, 'readonly').objectStore(store).get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  };
  const clear = async () => {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['kv', 'files'], 'readwrite');
      tx.objectStore('kv').clear();
      tx.objectStore('files').clear();
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('clear aborted'));
    });
  };
  return { write, read, clear };
})(); true`);

/* results */
const results = [];
const phase = async (name, fn) => {
  if (!shouldRunSweepPhase(selection, name)) {
    skip(name, `not selected by --phase ${selection.phase}`);
    return;
  }
  curPhase = name;
  curSubstep = '';
  const before = errors.length;
  try { await fn(); results.push({ phase: name, ok: true, note: '' }); }
  catch (e) {
    const detail = name === 'backup-restore-profile' && curSubstep ? ` [${curSubstep}]` : '';
    results.push({ phase: name, ok: false, note: `${String(e.message).slice(0, 260)}${detail}` });
  }
  const newErrs = errors.slice(before).filter((e) => e.phase === name);
  if (newErrs.length) results.push({ phase: name, ok: false, note: `${newErrs.length} page errors: ${newErrs[0].text?.slice(0, 160)}` });
};
const skip = (name, why) => results.push({ phase: name, ok: true, skipped: true, note: `SKIPPED — ${why}` });

// The FireCraft phases below drive the DEPLOYED app (firecraft-web.pages.dev),
// so they need the public internet. On a runner without egress they are
// skipped rather than failed — a CI gate must not depend on a third party's
// deploy being up. Targeted runs check reachability only when selecting one
// of these phases.
let firecraftReachable = false;
let expectedFirecraftVersion = null;
const checksDeployedFirecraft = selection.phase === null
  || ['firecraft-launch-ready', 'firecraft-open-with'].includes(selection.phase);
if (checksDeployedFirecraft) {
  const registry = readFileSync(join(WEBOS_DIR, 'src/os/registry.js'), 'utf8');
  expectedFirecraftVersion = registry.match(/id:\s*'firecraft'[^}]*version:\s*'([^']+)'/)?.[1] ?? null;
  try {
    const ctl = AbortSignal.timeout(8000);
    const r = await fetch('https://firecraft-web.pages.dev/', { signal: ctl, redirect: 'follow' });
    firecraftReachable = r.status < 500;
  } catch { firecraftReachable = false; }
  console.log(`firecraft-web.pages.dev reachable: ${firecraftReachable}`);
}

await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `${SWEEP_TARGET.baseUrl}/` });
await poll(`!!document.querySelector('#start-btn')`, 60000);
await settleAnim();

/* ================ A. boot + welcome ================ */
await phase('boot-welcome', async () => {
  // Cold-start flake (2026-11-01): polling #start-btn does not guarantee the
  // welcome overlay has mounted yet — assert with a poll, not a one-shot.
  if (!await poll(`!!document.querySelector('.wl-enter')`, 15000)) throw new Error('welcome landing missing');
  await shot('welcome');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 });
  await assertPoll(`document.activeElement?.classList.contains('wl-enter')`, 'welcome keyboard focus did not wrap to Enter WebOS');
  const limits = await evalJs(`document.querySelector('.wl-storage')?.textContent.toLowerCase() || ''`);
  for (const phrase of ['browser profile', 'clearing site data', 'network connection', 'browser credentials']) {
    if (!limits.includes(phrase)) throw new Error(`welcome storage/network disclosure missing: ${phrase}`);
  }
  await pressEnter();
  await assertPoll(`!document.querySelector('.welcome')`, 'Welcome did not close after Enter WebOS');
  await settleAnim();
  await assertPoll(`document.querySelectorAll('#icon-grid .desk-icon').length > 0`, 'desktop icons did not render after entering WebOS');
  await shot('desktop');
  await assertPoll(`!!document.querySelector('#taskbar')`, 'taskbar missing after enter');
});

/* ================ A2. keyboard-only Files create and preview workflow ================ */
await phase('keyboard-files', async () => {
  await tabUntil(`document.activeElement?.id === 'start-btn'`);
  await pressEnter();
  await assertPoll(`document.activeElement?.getAttribute('aria-label') === 'Search apps and settings'`, 'Start search did not receive keyboard focus');
  await send('Input.insertText', { text: 'Files' });
  await pressEnter();
  await assertPoll(`!!document.querySelector('.win[aria-label="Files"] .f-grid')`, 'keyboard search did not launch Files');
  await shot('keyboard-files-launched');

  await tabUntil(`document.activeElement?.classList.contains('f-btn') && document.activeElement.textContent.trim() === 'New folder'`);
  await pressEnter();
  await assertPoll(`!!document.querySelector('[aria-label="New folder name"]')`, 'New folder did not open from the keyboard');
  await send('Input.insertText', { text: 'keyboard-work' });
  await pressEnter();
  await assertPoll(`!!document.querySelector('.f-grid .f-tile-main[title="keyboard-work — folder"]')`, 'keyboard folder creation did not finish');

  await tabUntil(`document.activeElement?.getAttribute('title') === 'keyboard-work — folder'`);
  await pressEnter();
  await assertPoll(`document.querySelector('.f-crumbs')?.textContent.includes('keyboard-work')`, 'keyboard activation did not enter the folder');
  await tabUntil(`document.activeElement?.classList.contains('f-btn') && document.activeElement.textContent.trim() === 'New file'`);
  await pressEnter();
  await assertPoll(`!!document.querySelector('[aria-label="New file name"]')`, 'New file did not open from the keyboard');
  await send('Input.insertText', { text: 'keyboard-note.txt' });
  await pressEnter();
  await assertPoll(`!!document.querySelector('.f-grid .f-tile-main[title^="keyboard-note.txt"]')`, 'keyboard file creation did not finish');

  await tabUntil(`document.activeElement?.getAttribute('title')?.startsWith('keyboard-note.txt')`);
  await pressEnter();
  await assertPoll(`!!document.querySelector('.f-preview[role="dialog"][aria-label="keyboard-note.txt"]')`, 'keyboard activation did not open the file preview');
  await shot('keyboard-files-preview');
  await tabUntil(`document.activeElement?.closest('.f-preview') && document.activeElement.textContent.trim() === 'Close'`, 12);
  await pressEnter();
  await assertPoll(`!document.querySelector('.f-preview')`, 'keyboard activation did not close the preview');

  await tabUntil(`document.activeElement?.classList.contains('close') && !!document.activeElement.closest('.win[aria-label="Files"]')`);
  await pressEnter();
  await assertPoll(`!document.querySelector('.win[aria-label="Files"]')`, 'keyboard activation did not close Files');
});

/* ================ B. shell: start menu, calendar, context menu ================ */
await phase('shell-startmenu', async () => {
  await clickAt(...(await centerOf('#start-btn')));
  await poll(`!!document.querySelector('.start-menu, .sm')`, 5000);
  await shot('start-menu');
  // search-driven launch surface
  await evalJs(`(() => {
    const q = document.querySelector('[aria-label="Search apps and settings"]');
    if (!q) throw new Error('start search input missing');
    q.focus();
    return true;
  })()`);
  await typeText('calc');
  await assertPoll(`document.querySelectorAll('.sm-results .sm-app, .sm-item').length > 0`, 'start search returned no hits for calc');
  const hits = await evalJs(`document.querySelectorAll('.sm-results .sm-app, .sm-item').length`);
  if (!hits) throw new Error('start search returned no hits for calc');
  await shot('start-search');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await wait(300);
});
await phase('shell-calendar', async () => {
  const ck = await centerOf('#clock');
  if (!ck) throw new Error('#clock not found');
  await clickAt(...ck);
  await poll(`!!document.querySelector('.calendar, .cal')`, 5000);
  await shot('calendar');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await wait(300);
});
await phase('shell-contextmenu', async () => {
  await clickAt(700, 500, 'right');
  await poll(`!!document.querySelector('.ctx-menu, .context-menu, [role="menu"]')`, 5000);
  await shot('desktop-context-menu');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await wait(300);
});
await phase('shell-window-mgmt', async () => {
  await evalJs(`__os.launch('notepad')`);
  await poll(`!!document.querySelector('.win')`, 5000);
  // maximize
  await evalJs(`(() => { const b=[...document.querySelectorAll('.win .tb-btn')].find(b=>/max|□|▢/.test(b.title+b.className)); b?.click(); return true; })()`);
  await wait(400);
  await assertPoll(`(() => { const w = document.querySelector('.win'); const r = w && w.getBoundingClientRect(); return r && r.width > 1300; })()`, 'window did not maximize');
  const maximized = true;
  await shot('window-maximized');
  // minimize via titlebar button
  await evalJs(`(() => { const b=[...document.querySelectorAll('.win .tb-btn')].find(b=>/min|–/.test(b.title+b.className)); b?.click(); return true; })()`);
  await wait(400);
  await assertPoll(`(() => { const w = document.querySelector('.win'); return !w || w.getBoundingClientRect().width < 50 || w.style.display === 'none'; })()`, 'window did not minimize');
  const minimized = true;
  await shot('window-minimized');
  await evalJs(`__os.focus ? __os.focus(document.querySelector('.win')?.id || '', true) : true`);
  await wait(300);
  // close via api
  await evalJs(`(() => { const w = document.querySelector('.win'); __os.close(w?.dataset?.id || ''); return true; })()`);
  await wait(400);
  await assertPoll(`document.querySelectorAll('.win').length === 0`, 'window did not close');
  await shot('window-closed');
  results.push({ phase: 'shell-window-mgmt', ok: true, note: `maximized=${maximized} minimized=${minimized}` });
});

/* ================ C. plugin apps ================ */
const PLUGIN_CHECKS = {
  terminal: async () => {
    await poll(`!!document.querySelector('.xterm-host, .terminal')`, 8000);
    await evalJs(`document.querySelector('.xterm-host, .terminal').click()`);
    await wait(400);
    await typeText('echo sweep-alive-42');
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await wait(1200);
    const rows = await evalJs(`document.querySelectorAll('.xterm-rows > div').length`);
    const text = await evalJs(`document.querySelector('.xterm-rows')?.textContent || ''`);
    if (!text.includes('sweep-alive-42')) throw new Error(`terminal echo missing (rows=${rows})`);
  },
  calc: async () => {
    await poll(`!!document.querySelector('.calc')`, 8000);
    for (const k of ['7', '×', '6', '='])
      await evalJs(`[...document.querySelectorAll('.calc .key')].find(b => b.textContent.trim() === ${JSON.stringify(k)})?.click()`);
    await wait(300);
    const disp = await evalJs(`(document.querySelector('.calc-entry')?.value ?? document.querySelector('.calc-display')?.textContent) || ''`);
    if (!disp.includes('42')) throw new Error(`calc result wrong: "${disp.slice(0, 60)}"`);
  },
  notepad: async () => {
    await poll(`!!document.querySelector('.win textarea, .np-area, .notepad textarea')`, 8000);
    const noteTitle = 'sweep-note-12345.md';
    const noteText = 'sweep note round trip 12345';
    await evalJs(`(() => {
      const title = document.querySelector('.np-title');
      const titleSet = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      titleSet.call(title, ${JSON.stringify(noteTitle)});
      title.dispatchEvent(new Event('input', { bubbles: true }));
      const t = document.querySelector('.np-text');
      const textSet = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      textSet.call(t, ${JSON.stringify(noteText)});
      t.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    })()`);
    await wait(700); // debounce autosave
    await assertPoll(`JSON.stringify(localStorage).includes(${JSON.stringify(noteText)})`, 'notepad autosave missing from localStorage', 4000);
    await evalJs(`document.querySelector('.np-btn[title^="Copy this note"]')?.click()`);
    await assertPoll(`document.querySelector('.np-msg')?.textContent.includes('saved ${noteTitle} → Files')`, 'notepad export did not report success');
    await evalJs(`(() => { [...document.querySelectorAll('.win')].forEach(w => __os.close(w.dataset.id)); __os.launch('files'); return true; })()`);
    await assertPoll(`!!document.querySelector('.f-grid')`, 'Files did not open for the exported note');
    const exported = await downloadFromFiles(noteTitle);
    if (!exported.equals(Buffer.from(noteText))) throw new Error('Notepad export bytes differ from the note text');
    await evalJs(`(() => { [...document.querySelectorAll('.win')].forEach(w => __os.close(w.dataset.id)); __os.launch('notepad'); return true; })()`);
    await assertPoll(`document.querySelector('.np-title')?.value === ${JSON.stringify(noteTitle)} && document.querySelector('.np-text')?.value === ${JSON.stringify(noteText)}`, 'notepad note did not persist after close and reopen');
    await send('Page.navigate', { url: `${SWEEP_TARGET.baseUrl}/` });
    await assertPoll(`!!document.querySelector('#taskbar')`, 'desktop did not return after reloading the Notes workflow', 30000);
    await evalJs(`__os.launch('notepad')`);
    await assertPoll(`document.querySelector('.np-title')?.value === ${JSON.stringify(noteTitle)} && document.querySelector('.np-text')?.value === ${JSON.stringify(noteText)}`, 'notepad note did not survive a full page reload');
    await shot('notepad-after-reload');
    await verifyNotepadAutosaveError('notepad-autosave-error-desktop', 1440);
    await evalJs(`document.querySelector('.win').style.width = '480px'`);
    await assertPoll(`getComputedStyle(document.querySelector('.np-mobile-notes')).display !== 'none'`, 'notepad narrow window did not switch to its compact controls');
    await shot('notepad-narrow-window');
    await evalJs(`document.querySelector('.np-mobile-notes').click()`);
    await assertPoll(`getComputedStyle(document.querySelector('.np-side')).display !== 'none'`, 'notepad narrow-window notes list did not open');
    await evalJs(`document.querySelector('.np-item').click()`);
    await assertPoll(`getComputedStyle(document.querySelector('.np-main')).display !== 'none'`, 'notepad narrow-window editor did not return after note selection');
    await evalJs(`document.querySelector('.win').style.width = ''`);
  },
  editor: async () => {
    if (!await poll(`!!document.querySelector('.cm-content')`, 10000)) throw new Error('CodeMirror never mounted');
    await evalJs(`document.querySelector('.cm-content').focus()`);
    await wait(200);
    await typeText('// sweep edit');
    await wait(600);
    await assertPoll(`!!document.querySelector('.cm-editor') && document.querySelector('.cm-editor').textContent.includes('sweep edit')`, 'editor did not accept typing');
  },
  files: async () => {
    await poll(`!!document.querySelector('.f-grid')`, 8000);
    await assertPoll(`(() => {
      const controls = [...document.querySelectorAll('.f-bar .f-tabs button, .f-bar [data-backup-controls] button, .f-bar .f-search, .f-bar .f-filter, .f-bar > .f-btn')];
      const rects = controls.map((control) => control.getBoundingClientRect());
      return rects.every((a, index) => rects.slice(index + 1).every((b) => (
        a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top
      )));
    })()`, 'Files toolbar controls overlap');
    const n0 = await evalJs(`document.querySelectorAll('.f-grid .f-tile').length`);
    await evalJs(`[...document.querySelectorAll('.f-btn')].find(b => b.textContent === 'New folder')?.click()`);
    await wait(300);
    await shot('files-new-folder-form');
    await evalJs(`(() => {
      const i = document.querySelector('[aria-label="New folder name"]');
      if (!i) throw new Error('create-folder input missing');
      i.focus();
      const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      set.call(i, 'sweep-dir');
      i.dispatchEvent(new Event('input', { bubbles: true }));
      i.blur(); // commits on blur
      return true;
    })()`);
    await wait(500);
    await assertPoll(`document.querySelectorAll('.f-grid .f-tile').length > ${n0}`, `folder count did not grow (${n0} -> …)`);
    await evalJs(`document.querySelector('.f-grid .f-tile-main[title="sweep-dir — folder"]')?.click()`);
    await assertPoll(`document.querySelector('.f-crumbs')?.textContent.includes('sweep-dir')`, 'Files did not enter the new folder');
    const importText = 'ArtCraft WebOS Files import/export bytes 12345\nsecond line\n';
    const sourcePath = join(profile, 'sweep-import.txt');
    writeFileSync(sourcePath, importText);
    await send('Page.setInterceptFileChooserDialog', { enabled: true });
    try {
      const chooserOpened = waitForProtocolEvent('Page.fileChooserOpened');
      chooserOpened.catch(() => {}); // Mark rejection handled if picker activation fails before awaiting it.
      await evalJs(`document.querySelector('.f-btn.primary')?.click()`);
      const chooser = await chooserOpened;
      if (!chooser.backendNodeId) throw new Error('Files picker did not expose its file input');
      await send('DOM.setFileInputFiles', { backendNodeId: chooser.backendNodeId, files: [sourcePath] });
    } finally {
      await send('Page.setInterceptFileChooserDialog', { enabled: false });
    }
    await assertPoll(`!!document.querySelector('.f-grid .f-tile-main[title^="sweep-import.txt"]')`, 'Files did not import the selected text file');
    await shot('files-imported-organized');
    const downloaded = await downloadFromFiles('sweep-import.txt');
    if (!downloaded.equals(Buffer.from(importText))) throw new Error('Files downloaded bytes differ from the imported file');
  },
  browser: async () => {
    await poll(`!!document.querySelector('[aria-label="Address and search bar"]')`, 8000);
    await evalJs(`(() => {
      const a = document.querySelector('[aria-label="Address and search bar"]');
      const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      set.call(a, 'example.com');
      a.dispatchEvent(new Event('input', { bubbles: true }));
      a.focus();
      a.closest('form').requestSubmit();
      return true;
    })()`);
    await wait(6000); // remote load
    await assertPoll(`/example/i.test(document.querySelector('.bw-strip')?.textContent || '')`, 'browser tab did not navigate');
  },
  taskmgr: async () => {
    await wait(800);
    await assertPoll(`/Processes|Performance|Startup & storage/i.test(([...document.querySelectorAll('.win')].find(w => w.getAttribute('aria-label') === 'Task Manager')?.textContent) || '')`, 'taskmgr shows no tabs');
  },
  photos: async () => { await poll(`!!document.querySelector('.win img, .ph-grid, .photos')`, 8000); },
  video: async () => { await poll(`!!document.querySelector('.win video, .video, .vp')`, 8000); },
  weather: async () => {
    await wait(2500); // forecast fetch
    await assertPoll(`(document.querySelector('.win')?.textContent || '').trim().length > 0`, 'weather window empty');
  },
  chat: async () => {
    await wait(1200);
    await assertPoll(`(document.querySelector('.win')?.textContent || '').trim().length > 0`, 'chat window empty');
    await evalJs(`document.querySelector('.c-tabs button[aria-pressed="false"]')?.click()`);
    await assertPoll(`!!document.querySelector('.pa-panel')`, 'Page Agent panel did not open from the Chat workspace');
    await shot('app-page-agent');
  },
};
for (const appId of PLUGIN_ORDER) {
  await phase(`app-${appId}`, async () => {
    const opened = await evalJs(`(() => { __os.launch(${JSON.stringify(appId)}); return true; })()`);
    if (!opened) throw new Error('launch dispatch failed');
    await poll(`document.querySelectorAll('.win').length >= 1 && [...document.querySelectorAll('.win')].some(w => (${JSON.stringify(appId)}).length && w.getBoundingClientRect().width > 100)`, 12000);
    await wait(700);
    await settleAnim();
    await shot(`app-${appId}`);
    const check = PLUGIN_CHECKS[appId];
    if (check) await check();
    // close every window this app opened
    await evalJs(`(() => { [...document.querySelectorAll('.win')].forEach(w => __os.close(w.dataset.id)); return true; })()`);
    await wait(400);
  });
}

await phase('editor-byte-roundtrip', async () => {
  const filename = 'editor-roundtrip.txt';
  const expectedText = 'ArtCraft Editor byte round-trip 12345\nsecond line';
  const readEditorText = async () => (
    await evalJs(`[...document.querySelectorAll('.cm-content > .cm-line')].map((line) => line.textContent)`)
  ).join('\n');

  await evalJs(`__os.launch('files')`);
  await assertPoll(`!!document.querySelector('.f-grid')`, 'Files did not open for the Editor byte round-trip');
  await evalJs(`[...document.querySelectorAll('.f-btn')].find((button) => button.textContent.trim() === 'New file')?.click()`);
  await assertPoll(`!!document.querySelector('[aria-label="New file name"]')`, 'Files did not show the new-file name field');
  await evalJs(`(() => {
    const input = document.querySelector('[aria-label="New file name"]');
    const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    set.call(input, ${JSON.stringify(filename)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.blur();
    return true;
  })()`);
  await assertPoll(`!!document.querySelector('.f-grid .f-tile-main[title^=${JSON.stringify(filename)}]')`, 'Files did not create the Editor round-trip file');

  const fileTile = `.f-grid .f-tile-main[title^=${JSON.stringify(filename)}]`;
  await clickAt(...(await centerOf(fileTile)), 'right');
  await assertPoll(`!![...document.querySelectorAll('.ctx-item')].find((button) => button.textContent.trim() === 'Open in Editor')`, 'Files did not offer Open in Editor');
  await evalJs(`[...document.querySelectorAll('.ctx-item')].find((button) => button.textContent.trim() === 'Open in Editor')?.click()`);
  await assertPoll(`!!document.querySelector('.cm-content')`, 'Editor did not open the Files entry');
  await assertPoll(`document.querySelector('[role="tab"][aria-selected="true"] .ed-name')?.textContent.includes(${JSON.stringify(filename)})`, 'Editor did not finish loading the Files entry');
  await evalJs(`document.querySelector('.cm-content').focus()`);
  await typeText(expectedText);
  if (await readEditorText() !== expectedText) throw new Error('Editor did not accept the complete round-trip text');
  await evalJs(`[...document.querySelectorAll('.ed-toolbar button')].find((button) => button.textContent.trim() === 'Save')?.click()`);
  await assertPoll(`document.querySelector('.ed-msg')?.textContent.includes('saved ${filename} → Files')`, 'Editor did not report saving to Files');

  await send('Page.navigate', { url: `${SWEEP_TARGET.baseUrl}/` });
  await assertPoll(`!!document.querySelector('#taskbar')`, 'Desktop did not return after reloading the Editor workflow', 30000);
  if (await evalJs(`!!document.querySelector('.wl-enter')`)) {
    await evalJs(`document.querySelector('.wl-enter').click()`);
    await assertPoll(`!!document.querySelector('#taskbar')`, 'Welcome did not enter WebOS after reloading the Editor workflow');
  }
  await evalJs(`__os.launch('files')`);
  await assertPoll(`!!document.querySelector('.f-grid')`, 'Files did not reopen after the Editor workflow reload');
  await assertPoll(`!!document.querySelector('.f-grid .f-tile-main[title^=${JSON.stringify(filename)}]')`, 'Editor round-trip file did not persist in Files');
  await clickAt(...(await centerOf(fileTile)), 'right');
  await assertPoll(`!![...document.querySelectorAll('.ctx-item')].find((button) => button.textContent.trim() === 'Open in Editor')`, 'Files did not offer Open in Editor after reload');
  await evalJs(`[...document.querySelectorAll('.ctx-item')].find((button) => button.textContent.trim() === 'Open in Editor')?.click()`);
  await assertPoll(`!!document.querySelector('.cm-content')`, 'Editor did not reopen the persisted Files entry');
  const reopenedText = await readEditorText();
  if (reopenedText !== expectedText) throw new Error(`Editor text after reload differs: ${JSON.stringify(reopenedText)}`);

  const downloaded = await downloadFromFiles(filename);
  if (!downloaded.equals(Buffer.from(expectedText))) throw new Error('Editor-saved Files bytes differ after reload and reopen');
  await evalJs(`([...document.querySelectorAll('.win')].forEach((windowElement) => __os.close(windowElement.dataset.id)), true)`);
});

await phase('files-photos-roundtrip', async () => {
  const filename = 'photos-roundtrip.png';
  const pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAACAAAAAYCAYAAACbU/80AAAAN0lEQVR42u3OMREAMAzDQEEs7IIIF7ccPGTRoFX3BNLELRMgQIAAAesAzv8UZagSIECAAAHrgAc5SrIbJNLuAAAAAABJRU5ErkJggg==';
  const expectedBytes = Buffer.from(pngBase64, 'base64');

  await installBackupDbHarness();
  await evalJs(`(async () => {
    const bytes = Uint8Array.from(atob(${JSON.stringify(pngBase64)}), (character) => character.charCodeAt(0));
    const blob = new Blob([bytes], { type: 'image/png' });
    await window.__sweepBackupDb.write('files', {
      path: ${JSON.stringify(`/Home/${filename}`)},
      blob,
      type: 'image/png',
      size: bytes.byteLength,
      mtime: Date.now(),
    });
    return true;
  })()`);

  await evalJs(`(() => { [...document.querySelectorAll('.win')].forEach((win) => __os.close(win.dataset.id)); __os.launch('files'); return true; })()`);
  const fileSelector = `.f-grid .f-tile-main[title^=${JSON.stringify(filename)}]`;
  await assertPoll(`!!document.querySelector(${JSON.stringify(fileSelector)})`, 'Files did not show the Photos round-trip image');
  await evalJs(`document.querySelector(${JSON.stringify(fileSelector)})?.click()`);
  await assertPoll(`!!document.querySelector('.ph-canvas[aria-label=${JSON.stringify(filename)}]')`, 'Photos did not load the image opened from Files');
  await assertPoll(`document.querySelector('.ph-meta')?.textContent.includes('32×24')`, 'Photos did not decode the opened image dimensions');
  await shot('files-photos-image-open');

  await evalJs(`document.querySelector('.photos button[title="Write edits back to the file in Files"]')?.click()`);
  await assertPoll(`document.querySelector('.ph-status')?.textContent.includes('saved ${filename} → Files')`, 'Photos did not report saving the opened image');
  await evalJs(`(() => { [...document.querySelectorAll('.win')].forEach((win) => __os.close(win.dataset.id)); __os.launch('files'); return true; })()`);
  await assertPoll(`!!document.querySelector('.f-grid')`, 'Files did not reopen after saving the Photos image');

  const savedBytes = await downloadFromFiles(filename);
  if (!savedBytes.equals(expectedBytes)) throw new Error('Photos round-trip changed the original PNG bytes');
});

await phase('browser-download-to-files', async () => {
  const filename = 'browser-import.txt';
  const expectedBytes = Buffer.from('Browser download to Files byte round-trip\nwith exact bytes.\n');
  const fixture = createServer((request, response) => {
    if (request.url === '/download/browser-import.txt') {
      response.writeHead(200, {
        'content-type': 'text/plain; charset=utf-8',
        'content-disposition': `attachment; filename="${filename}"`,
        'content-length': expectedBytes.length,
      });
      response.end(expectedBytes);
      return;
    }
    if (request.url === '/') {
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      response.end('<!doctype html><meta charset="utf-8"><style>body{font:24px sans-serif;display:grid;place-items:center;height:90vh}a{padding:2rem;border:2px solid}</style><a href="/download/browser-import.txt">Download sample file</a>');
      return;
    }
    response.writeHead(404).end();
  });
  await new Promise((resolve, reject) => {
    fixture.once('error', reject);
    fixture.listen(0, '127.0.0.1', resolve);
  });
  const fixtureUrl = `http://127.0.0.1:${fixture.address().port}/`;
  const downloadDir = join(profile, 'Downloads');
  try {
    mkdirSync(downloadDir, { recursive: true });
    await send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir });
    await evalJs(`__os.launch('browser', { url: ${JSON.stringify(fixtureUrl)} }); true`);
    await assertPoll(`!!document.querySelector('.bw-content iframe')`, 'Browser did not mount the cross-origin fixture');
    await assertPoll(`document.querySelector('.bw-content iframe')?.src === ${JSON.stringify(fixtureUrl)}`, 'Browser iframe did not retain the fixture origin');
    const frameRect = await evalJs(`(() => { const r = document.querySelector('.bw-content iframe').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })()`);
    await assertPoll(`(() => { try { void document.querySelector('.bw-content iframe').contentWindow.document; return false; } catch (error) { return error.name === 'SecurityError'; } })()`, 'Browser parent could access the cross-origin page DOM');
    await clickAt(frameRect[0] + frameRect[2] / 2, frameRect[1] + frameRect[3] / 2);
    const downloadedPath = join(downloadDir, filename);
    for (let attempt = 0; attempt < 120 && (!existsSync(downloadedPath) || existsSync(`${downloadedPath}.crdownload`)); attempt++) await wait(100);
    if (!existsSync(downloadedPath) || existsSync(`${downloadedPath}.crdownload`)) throw new Error('Browser download did not complete');
    const sourceBytes = readFileSync(downloadedPath);
    if (!sourceBytes.equals(expectedBytes)) throw new Error('Browser download bytes differ from the fixture');
    await evalJs(`document.querySelector('.bw-files-btn')?.click()`);
    await assertPoll(`!!document.querySelector('.f-grid')`, 'Browser Files action did not open Files');
    await send('Page.setInterceptFileChooserDialog', { enabled: true });
    try {
      const chooserOpened = waitForProtocolEvent('Page.fileChooserOpened');
      chooserOpened.catch(() => {});
      await evalJs(`document.querySelector('.f-btn.primary')?.click()`);
      const chooser = await chooserOpened;
      if (!chooser.backendNodeId) throw new Error('Files upload picker did not expose its file input');
      await send('DOM.setFileInputFiles', { backendNodeId: chooser.backendNodeId, files: [downloadedPath] });
    } finally {
      await send('Page.setInterceptFileChooserDialog', { enabled: false });
    }
    await assertPoll(`!!document.querySelector('.f-grid .f-tile-main[title^=${JSON.stringify(filename)}]')`, 'Files did not import the browser download');
    await shot('browser-download-files-imported');
    rmSync(downloadDir, { recursive: true, force: true });
    const savedBytes = await downloadFromFiles(filename);
    if (!savedBytes.equals(expectedBytes)) throw new Error('Files import changed the browser download bytes');
  } finally {
    await new Promise((resolve) => fixture.close(resolve));
  }
});

/* ================ D. settings: all 10 sections ================ */
await phase('settings-sections', async () => {
  await evalJs(`__os.launch('settings')`);
  await poll(`!!document.querySelector('.set-rail')`, 8000);
  const sections = await evalJs(`[...document.querySelectorAll('.set-rail button, .set-rail a')].map(b => b.textContent.trim())`);
  for (const label of sections) {
    await evalJs(`[...document.querySelectorAll('.set-rail button, .set-rail a')].find(b => b.textContent.trim() === ${JSON.stringify(label)})?.click()`);
    await wait(500);
    await shot(`settings-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`);
  }
  const n = sections.length;
  if (n < 10) throw new Error(`expected >=10 settings sections, found ${n}: ${sections.join(', ')}`);
});
await phase('settings-appearance-live', async () => {
  await evalJs(`[...document.querySelectorAll('.set-rail button')].find(b => b.textContent.includes('Appearance'))?.click()`);
  await wait(500);
  const setAppearance = async (mode) => {
    const selected = await evalJs(`(() => {
      const group = document.querySelector('[role="radiogroup"][aria-label="Color appearance"]');
      const button = [...(group?.querySelectorAll('[role="radio"]') || [])].find(b => b.textContent.trim() === ${JSON.stringify(mode)});
      group?.scrollIntoView({ block: 'center' });
      button?.click();
      return Boolean(button);
    })()`);
    if (!selected) throw new Error(`color appearance control is missing ${mode}`);
    await wait(120);
    return evalJs(`getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()`);
  };
  const darkPaper = await setAppearance('Dark');
  if (darkPaper !== '#202020') throw new Error(`Dark appearance resolved to ${darkPaper}`);
  await shot('theme-mode-dark');
  const lightPaper = await setAppearance('Light');
  if (lightPaper !== '#f3f3f3') throw new Error(`Light appearance resolved to ${lightPaper}`);
  await shot('theme-mode-light');
  const systemPaper = await setAppearance('System');
  const systemExpected = await evalJs(`matchMedia('(prefers-color-scheme: dark)').matches ? '#202020' : '#f3f3f3'`);
  if (systemPaper !== systemExpected) throw new Error(`System appearance resolved to ${systemPaper}, expected ${systemExpected}`);
  await shot('theme-mode-system');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] });
  await evalJs(`document.querySelector('[role="radiogroup"][aria-label="Color appearance"] [role="radio"]')?.focus()`);
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab' });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab' });
  const forcedColors = await evalJs(`(() => {
    const taskbar = getComputedStyle(document.querySelector('#taskbar'));
    const control = document.activeElement;
    const controlStyle = getComputedStyle(control);
    const wallpaper = document.querySelector('#wallpaper, #fx-wallpaper');
    return {
      active: matchMedia('(forced-colors: active)').matches,
      backdrop: taskbar.backdropFilter,
      surface: taskbar.backgroundColor,
      focusVisible: control.matches(':focus-visible'),
      focusStyle: controlStyle.outlineStyle,
      focusWidth: parseFloat(controlStyle.outlineWidth),
      wallpaper: wallpaper ? getComputedStyle(wallpaper).display : 'none',
    };
  })()`);
  if (!forcedColors.active || forcedColors.backdrop !== 'none' || forcedColors.surface === 'rgba(0, 0, 0, 0)'
      || !forcedColors.focusVisible || forcedColors.focusStyle === 'none' || forcedColors.focusWidth < 2
      || forcedColors.wallpaper !== 'none') {
    throw new Error(`forced-colors shell fallback mismatch: ${JSON.stringify(forcedColors)}`);
  }
  await shot('forced-colors-shell');
  await send('Emulation.setEmulatedMedia', { features: [] });
  const before = await evalJs(`document.body.style.background`);
  const clicked = await evalJs(`(() => {
    const btn = document.querySelector('.preset-row button.preset:not(.on)');
    if (!btn) return false;
    btn.click();
    return btn.textContent.trim();
  })()`);
  if (!clicked) throw new Error('no inactive builtin theme preset found');
  await wait(600);
  const after = await evalJs(`document.body.style.background`);
  if (before === after) throw new Error(`theme preset switch (${clicked}) did not change body background`);
  await shot('theme-switched');
});

/* ================ E. App Store: install + uninstall ================ */
await phase('store-install', async () => {
  await evalJs(`__os.launch('store')`);
  await poll(`!!document.querySelector('.win')`, 6000);
  await wait(800);
  await shot('store');
  // install Globe (first store app)
  await evalJs(`__os.install('globe')`);
  await wait(700); // re-render assigns the fresh api to window.__os
  const installed = await evalJs(`__os.apps.some(a => a.id === 'globe')`);
  const onDesktop = await evalJs(`[...document.querySelectorAll('#icon-grid .desk-icon')].some(i => /globe/i.test(i.textContent || i.title || ''))`);
  if (!installed) throw new Error('install(globe) did not land in apps');
  if (!onDesktop) throw new Error('installed Globe did not appear on the desktop');
  await shot('store-installed-globe');
  await evalJs(`([...document.querySelectorAll('.store-cats .chip')].find(button => button.textContent.trim() === 'Installed'))?.click()`);
  await assertPoll(`document.querySelectorAll('.store-card').length === 1 && document.querySelector('.store-card strong')?.textContent === 'Globe'`, 'Installed filter did not show the installed Globe listing');
  await shot('store-installed-filter');
  // uninstall to prove the reverse path
  await evalJs(`__os.uninstall('globe')`);
  await wait(400);
  const gone = await evalJs(`!__os.apps.some(a => a.id === 'globe')`);
  if (!gone) throw new Error('uninstall(globe) failed');
  await assertPoll(`document.querySelectorAll('.store-card').length === 0 && document.querySelector('.store-grid')?.textContent.includes('No apps installed yet')`, 'Installed filter did not empty after uninstall');
  await evalJs(`(() => { [...document.querySelectorAll('.win')].forEach(w => __os.close(w.dataset.id)); return true; })()`);
});

/* ================ F. external embeds + FireCraft bridge ================ */
for (const [id, waitMs] of EMBED_PHASES) {
  await phase(`embed-${id}`, async () => {
    // Cross-origin Store apps are deliberately no longer preinstalled. The
    // smoke must follow the same explicit install path as a fresh-profile user.
    if (id === 'youtube' && !await evalJs(`__os.apps.some(a => a.id === 'youtube')`)) {
      await evalJs(`__os.install('youtube')`);
      await assertPoll(`__os.apps.some(a => a.id === 'youtube')`, 'Store-only YouTube did not install');
    }
    await evalJs(`__os.launch(${JSON.stringify(id)})`);
    await poll(`document.querySelectorAll('.win').length >= 1`, 8000);
    await wait(waitMs);
    await shot(`embed-${id}`);
    const state = await evalJs(`(() => {
      const w = [...document.querySelectorAll('.win')].pop();
      const f = w?.querySelector('iframe');
      const panel = w?.textContent || '';
      return {
        iframe: !!f,
        // cross-origin iframes report about:blank until loaded; loaded check is best-effort
        src: f?.src || '',
        launchPanel: /open|launch|tab|forbid/i.test(panel),
        text: panel.slice(0, 120),
      };
    })()`);
    await evalJs(`(() => { [...document.querySelectorAll('.win')].forEach(w => __os.close(w.dataset.id)); return true; })()`);
    await wait(400);
    if (!state.iframe && !state.launchPanel) throw new Error(`no iframe or launch panel for ${id}: ${state.text}`);
  });
}

/* FireCraft live-host smoke: icon launch → bridge ready → iframe URL → open-with response. */
if (!shouldRunSweepPhase(selection, 'firecraft-launch-ready')) skip('firecraft-launch-ready', `not selected by --phase ${selection.phase}`);
else if (!firecraftReachable) skip('firecraft-launch-ready', 'firecraft-web.pages.dev unreachable');
else await phase('firecraft-launch-ready', async () => {
  await verifyFireCraftRelease();
  await evalJs(`(() => {
    const icons = [...document.querySelectorAll('.desk-icon')];
    const fc = icons.find((n) => (n.textContent || '').includes('FireCraft'));
    if (!fc) throw new Error('FireCraft icon missing from desktop');
    fc.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  })()`);
  await poll(`document.querySelectorAll('.win iframe').length >= 1`, 8000);
  await wait(2000); // wasm boot
  // FireCraft's documented ready reply is uncorrelated; the shell validates
  // its source window and exact origin before marking the frame ready.
  let fired = false;
  for (let i = 0; i < 60; i++) {
    const msgs = await evalJs('window.__fcBridge || []').catch(() => []);
    const readyReceived = await evalJs(`Boolean(document.querySelector('.win iframe[data-firecraft-ready-received="true"]'))`);
    if (readyReceived && msgs.some((m) => m.type === 'ready' && m.ok === true)) { fired = true; break; }
    await wait(500);
  }
  if (!fired) {
    const probeId = 'webos-sweep-ping-probe';
    await evalJs(`window.__sendToFirecraft({ source: 'webos-host', requestId: '${probeId}', type: 'ping' })`);
    await wait(1500);
    const diagnostics = await evalJs(`(() => {
      const frame = document.querySelector('.win iframe');
      const messages = window.__fcBridge || [];
      return { pingAttempts: frame?.dataset.firecraftPingAttempts ?? 'missing',
        readyReceived: frame?.dataset.firecraftReadyReceived === 'true',
        probeReady: messages.some((message) => message.type === 'ready' && message.ok === true),
        messageTypes: messages.map((message) => message.type ?? 'correlated-reply') };
    })()`);
    const frameTree = await send('Page.getFrameTree');
    const frameUrls = [];
    const collectFrames = (node) => {
      if (node?.frame?.url) frameUrls.push(node.frame.url);
      for (const child of node?.childFrames ?? []) collectFrames(child);
    };
    collectFrames(frameTree.frameTree);
    const targets = (await fetch(`http://127.0.0.1:${wsPort}/json/list`).then((response) => response.json()))
      .map(({ type, url, title }) => ({ type, url, title }));
    const firecraftTarget = (await fetch(`http://127.0.0.1:${wsPort}/json/list`).then((response) => response.json()))
      .find(({ type, url }) => type === 'iframe' && url.includes('firecraft-web.pages.dev'));
    let iframeDiagnostic = null;
    if (firecraftTarget) {
      const { sessionId } = await send('Target.attachToTarget', { targetId: firecraftTarget.id, flatten: true });
      const pageState = await send('Runtime.evaluate', {
        expression: '({ href: location.href, readyState: document.readyState, title: document.title, canvasCount: document.querySelectorAll("canvas").length })',
        returnByValue: true,
      }, sessionId);
      await send('Runtime.evaluate', {
        expression: `window.__webosPingEvents = []; addEventListener('message', (event) => window.__webosPingEvents.push({ source: event.data?.source, type: event.data?.type, requestId: event.data?.requestId, parent: event.source === parent }));`,
        returnByValue: true,
      }, sessionId);
      await evalJs(`window.__sendToFirecraft({ source: 'webos-host', requestId: '${probeId}-frame-observed', type: 'ping' })`);
      await wait(500);
      const observed = await send('Runtime.evaluate', {
        expression: 'window.__webosPingEvents',
        returnByValue: true,
      }, sessionId);
      iframeDiagnostic = { state: pageState.result.value, receivedPingEvents: observed.result.value };
      await send('Target.detachFromTarget', { sessionId });
    }
    console.error(`FireCraft E2E diagnostic: ${JSON.stringify({ ...diagnostics, frameUrls, targets, iframeDiagnostic })}`);
    throw new Error(`FireCraft handshake failed after ${diagnostics.pingAttempts} pings; ready=${diagnostics.readyReceived}; probeReady=${diagnostics.probeReady}; messages=[${diagnostics.messageTypes.join(',')}]; frames=[${frameUrls.join(',')}]`);
  }
  // Verify iframe src
  const src = await evalJs(`document.querySelector('.win iframe')?.src || ''`);
  if (!src.includes('firecraft-web.pages.dev')) throw new Error(`unexpected iframe src: ${src}`);
  await shot('firecraft-ready');
  await evalJs(`(() => { [...document.querySelectorAll('.win')].forEach(w => __os.close(w.dataset.id)); return true; })()`);
  await wait(400);
});

/* FireCraft open-with: launch with a path argument and verify the bridge responds */
if (!shouldRunSweepPhase(selection, 'firecraft-open-with')) skip('firecraft-open-with', `not selected by --phase ${selection.phase}`);
else if (!firecraftReachable) skip('firecraft-open-with', 'firecraft-web.pages.dev unreachable');
else await phase('firecraft-open-with', async () => {
  await verifyFireCraftRelease();
  // Seed the VFS with a minimal PNG at the path the Files app would
  // reference. The record is written straight into the 'files' object store
  // of the 'webos' IndexedDB (see src/os/db.js) — importing the module by
  // URL is not possible here because the production build bundles it.
  await evalJs(`(async () => {
    const b64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const blob = new Blob([bytes], { type: 'image/png' });
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('webos', 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv');
        if (!d.objectStoreNames.contains('files')) d.createObjectStore('files', { keyPath: 'path' });
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    await new Promise((res, rej) => {
      const t = db.transaction('files', 'readwrite');
      t.objectStore('files').put({ path: '/Apps/firecraft/sweep-test.fw.png', blob, type: 'image/png', size: blob.size, mtime: Date.now() });
      t.oncomplete = res;
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error);
    });
    return true;
  })()`);
  await evalJs('window.__fcBridge = []');
  await evalJs(`__os.launch('firecraft', { path: '/Apps/firecraft/sweep-test.fw.png' })`);
  await poll(`document.querySelectorAll('.win iframe').length >= 1`, 8000);
  const opened = await poll(`(window.__fcBridge || []).some(m => m.type === 'opened' && m.ok === true)`, 30000);
  const fired = await evalJs('window.__fcBridge || []').catch(() => []);
  await shot('firecraft-open-with');
  await evalJs(`(() => { [...document.querySelectorAll('.win')].forEach(w => __os.close(w.dataset.id)); return true; })()`);
  if (!opened) throw new Error(`FireCraft did not open the provided file successfully: ${JSON.stringify(fired.slice(-4))}`);
});

/* ================ G. internal state (not just pixels) ================ */
// The phases above prove that surfaces RENDER. This one asserts the state
// behind them: the window registry in the OS reducer, and the records in
// the IndexedDB database the shell persists to (src/os/db.js).
await phase('state-assertions', async () => {
  // start from a clean desktop
  await evalJs(`(() => { [...document.querySelectorAll('.win')].forEach(w => __os.close(w.dataset.id)); return true; })()`);
  await wait(400);

  // two launches register in the reducer AND in the DOM
  await evalJs(`__os.launch('notepad')`);
  if (!await poll(`__os.windows.length === 1`, 8000)) throw new Error('state: first launch did not register a window');
  await evalJs(`__os.launch('calc')`);
  if (!await poll(`__os.windows.length === 2`, 8000)) throw new Error('state: two launches did not register two windows');
  const apps = await evalJs(`__os.windows.map(w => w.appId).sort().join(',')`);
  if (apps !== 'calc,notepad') throw new Error(`state: unexpected window apps "${apps}"`);
  const dom = await evalJs(`document.querySelectorAll('.win').length`);
  if (dom !== 2) throw new Error(`state: ${dom} windows in the DOM, 2 in the reducer`);
  const recents = await evalJs(`(__os.recents || []).join(',')`);
  if (!recents.includes('notepad') || !recents.includes('calc')) throw new Error(`state: recents missing a launched app: "${recents}"`);

  // a single-instance app focuses the running window instead of opening a second
  await evalJs(`__os.launch('settings')`);
  await wait(600);
  const one = await evalJs(`__os.windows.length`);
  await evalJs(`__os.launch('settings')`);
  await wait(600);
  const two = await evalJs(`__os.windows.length`);
  if (one !== two) throw new Error(`state: settings opened ${two - one} extra window(s) — single-instance violated`);

  // the persisted database carries its stores, and a record round-trips
  const idb = await evalJs(`(async () => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('webos', 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv');
        if (!d.objectStoreNames.contains('files')) d.createObjectStore('files', { keyPath: 'path' });
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    const put = (store, value, key) => new Promise((res, rej) => {
      const req = key ? db.transaction(store, 'readwrite').objectStore(store).put(value, key)
        : db.transaction(store, 'readwrite').objectStore(store).put(value);
      req.onsuccess = () => res();
      req.onerror = () => rej(req.error);
    });
    const get = (store, key) => new Promise((res, rej) => {
      const req = db.transaction(store, 'readonly').objectStore(store).get(key);
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });
    await put('kv', { probe: 'state-assertions' }, 'sweep-probe');
    const kv = await get('kv', 'sweep-probe');
    await put('files', { path: '/sweep/state-probe.txt', type: 'text/plain', size: 21, mtime: 1 }, null);
    const file = await get('files', '/sweep/state-probe.txt');
    const stores = [...db.objectStoreNames].sort().join(',');
    db.close();
    return { stores, kvProbe: kv && kv.probe, filePath: file && file.path, fileSize: file && file.size };
  })()`);
  if (!idb.stores.includes('kv') || !idb.stores.includes('files')) throw new Error(`state: IndexedDB stores are "${idb.stores}"`);
  if (idb.kvProbe !== 'state-assertions') throw new Error(`state: kv record read back as ${JSON.stringify(idb.kvProbe)}`);
  if (idb.filePath !== '/sweep/state-probe.txt' || idb.fileSize !== 21) throw new Error(`state: files record read back as ${JSON.stringify(idb)}`);
  await shot('state-assertions');
});

await phase('backup-restore-profile', async () => {
  const failPersonaWriteOnce = () => evalJs(`(() => {
    const original = Storage.prototype.setItem;
    let failOnce = true;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'webos.persona' && failOnce) {
        failOnce = false;
        throw new DOMException('quota exceeded', 'QuotaExceededError');
      }
      return original.call(this, key, value);
    };
    window.__sweepOriginalSetItem = original;
  })()`);
  const restoreStorageSetItem = () => evalJs(`(() => {
    Storage.prototype.setItem = window.__sweepOriginalSetItem;
    delete window.__sweepOriginalSetItem;
  })()`);
  curSubstep = 'open Files';
  await evalJs(`(() => { [...document.querySelectorAll('.win')].forEach(w => __os.close(w.dataset.id)); __os.launch('files'); return true; })()`);
  await assertPoll(`!!document.querySelector('[data-backup-controls]')`, 'backup: Files toolbar did not mount');
  curSubstep = 'install storage harness';
  await installBackupDbHarness();
  await shot('backup-toolbar');

  curSubstep = 'seed source profile';
  const sourceSql = new SQL.Database();
  sourceSql.run('CREATE TABLE recovery_probe (id INTEGER PRIMARY KEY, value TEXT); INSERT INTO recovery_probe (value) VALUES ("restored SQLite row");');
  const sourceSqlBytes = Array.from(sourceSql.export());
  sourceSql.close();
  await evalJs(`(async () => {
    await __sweepBackupDb.clear();
    await __sweepBackupDb.write('kv', Uint8Array.from(${JSON.stringify(sourceSqlBytes)}), 'sqlite.db');
    await __sweepBackupDb.write('kv', 'source-plugin-secret', 'plugin.private');
    await __sweepBackupDb.write('files', { path: '/Home/Recovery', dir: true, mtime: 1700000000000 });
    await __sweepBackupDb.write('files', {
      path: '/Home/Recovery/bytes.bin', blob: new Blob([Uint8Array.from([0, 1, 2, 255])]),
      type: 'application/octet-stream', size: 4, mtime: 1700000000000,
    });
    localStorage.clear();
    localStorage.setItem('webos.notepad.v1', JSON.stringify({
      notes: [{ id: 1, title: 'Backup note', text: 'profile backup', created: 1, mtime: 1 }],
      activeId: 1,
    }));
    localStorage.setItem('webos.persona', 'source-persona');
    localStorage.setItem('webos.plugin.private', 'source-local-secret');
    localStorage.setItem('webos.auth.refresh-token', 'source-auth-secret');
    window.__backupPrompt = '';
    window.confirm = (message) => { window.__backupPrompt = String(message); return true; };
    window.__backupBlob = null;
    window.__backupOriginalCreateObjectURL = URL.createObjectURL;
    window.__backupOriginalRevokeObjectURL = URL.revokeObjectURL;
    window.__backupOriginalAnchorClick = HTMLAnchorElement.prototype.click;
    URL.createObjectURL = (blob) => { window.__backupBlob = blob; return 'blob:sweep-backup'; };
    URL.revokeObjectURL = () => {};
    HTMLAnchorElement.prototype.click = function () { window.__backupDownloadName = this.download; };
  })()`);
  curSubstep = 'export archive';
  await evalJs(`document.querySelector('[data-backup-action="export"]').click(); true`);
  await assertPoll(`!!window.__backupBlob`, 'backup: the Files export did not produce an archive');
  const prompt = await evalJs(`window.__backupPrompt`);
  for (const value of ['Files virtual disk', 'sqlite.db', 'webos.notepad.v1', 'browser credentials/cookies', 'outside browser-managed storage']) {
    if (!prompt.includes(value)) throw new Error(`backup: export disclosure omitted ${JSON.stringify(value)}`);
  }
  curSubstep = 'read exported archive';
  const archiveText = await evalJs(`window.__backupBlob.text()`);
  const archive = JSON.parse(archiveText);
  await evalJs(`(() => {
    URL.createObjectURL = window.__backupOriginalCreateObjectURL;
    URL.revokeObjectURL = window.__backupOriginalRevokeObjectURL;
    HTMLAnchorElement.prototype.click = window.__backupOriginalAnchorClick;
    window.confirm = () => true;
  })()`);
  if (archiveText.includes('source-plugin-secret') || archiveText.includes('source-local-secret') || archiveText.includes('source-auth-secret')) {
    throw new Error('backup: an excluded plugin/auth value was serialized');
  }
  curSubstep = 'inspect archive manifest';
  const archiveSummary = {
    counts: archive.manifest.counts,
    excludedLocal: archive.manifest.excludedLocalStorageKeys,
    excludedKv: archive.manifest.excludedKvKeys,
    localKeys: archive.storage.localStorage.map(([key]) => key),
    kvKeys: archive.storage.kv.map(({ key }) => key),
    paths: archive.storage.files.map(({ path }) => path),
  };
  if (archiveSummary.counts.files !== 1 || archiveSummary.counts.folders !== 1) throw new Error(`backup: wrong file/folder counts ${JSON.stringify(archiveSummary.counts)}`);
  if (!archiveSummary.excludedLocal.includes('webos.plugin.private') || !archiveSummary.excludedLocal.includes('webos.auth.refresh-token')) throw new Error('backup: excluded setting names were not recorded');
  if (!archiveSummary.excludedKv.includes('plugin.private') || archiveSummary.kvKeys.includes('plugin.private')) throw new Error('backup: unregistered database key was included');
  if (!archiveSummary.localKeys.includes('webos.notepad.v1') || !archiveSummary.paths.includes('/Home/Recovery/bytes.bin')) throw new Error('backup: expected supported data is missing');

  curSubstep = 'find backup module asset';
  const backupAssetUrls = await evalJs(`performance.getEntriesByType('resource').map((entry) => entry.name)`);
  const backupAssetUrl = backupAssetUrls.find((name) => {
    const { pathname } = new URL(name);
    return pathname.startsWith('/assets/backup-') && pathname.endsWith('.js');
  }) || '';
  if (!backupAssetUrl) throw new Error('backup: built backup module was not loaded by the Files action');
  const archiveBase64 = Buffer.from(archiveText, 'utf8').toString('base64');
  curSubstep = 'load backup module';
  await evalJs(`(async () => {
    window.__sweepBackupApi = await import(${JSON.stringify(backupAssetUrl)});
    return true;
  })()`);

  // Clear this temporary browser profile, then seed destination-only plugin/auth values.
  curSubstep = 'clear source data from destination profile';
  await evalJs(`(async () => {
    await __sweepBackupDb.clear();
    localStorage.clear();
    if (await __sweepBackupDb.read('kv', 'sqlite.db') !== undefined
      || await __sweepBackupDb.read('files', '/Home/Recovery/bytes.bin') !== undefined
      || localStorage.length !== 0) {
      throw new Error('backup: source data remained after clearing the disposable origin');
    }
    return true;
  })()`);
  curSubstep = 'seed destination-only data';
  await evalJs(`(async () => {
    await __sweepBackupDb.write('kv', Uint8Array.from([9, 9]), 'sqlite.db');
    await __sweepBackupDb.write('kv', 'destination-plugin-secret', 'plugin.private');
    await __sweepBackupDb.write('files', { path: '/Home/destination-only.txt', type: 'text/plain', size: 1, mtime: 1, blob: new Blob(['x']) });
    localStorage.setItem('webos.persona', 'destination-persona');
    localStorage.setItem('webos.plugin.private', 'destination-local-secret');
    localStorage.setItem('webos.auth.refresh-token', 'destination-auth-secret');
  })()`);

  curSubstep = 'reject tampered archive';
  const tamperResult = await evalJs(`(async () => {
    const archive = JSON.parse(${JSON.stringify(archiveText)});
    archive.storage.kv.find((entry) => entry.key === 'sqlite.db').value.data = 'AAAA';
    try { await __sweepBackupApi.readBackupFile(new Blob([JSON.stringify(archive)])); return 'accepted'; }
    catch (error) { return error.message; }
  })()`);
  if (!tamperResult.includes('integrity check failed')) throw new Error(`backup: tampered archive was not rejected: ${tamperResult}`);
  const untouched = await evalJs(`(async () => Array.from(await __sweepBackupDb.read('kv', 'sqlite.db')))()`);
  if (untouched.join(',') !== '9,9') throw new Error(`backup: tamper rejection changed destination data: ${JSON.stringify(untouched)}`);

  curSubstep = 'restore valid archive through Files';
  await evalJs(`(() => {
    const bytes = Uint8Array.from(atob(${JSON.stringify(archiveBase64)}), (char) => char.charCodeAt(0));
    const file = new File([bytes], 'profile-recovery.json', { type: 'application/json' });
    window.__backupRestorePrompt = '';
    window.confirm = (message) => { window.__backupRestorePrompt = String(message); return true; };
    const transfer = new DataTransfer();
    transfer.items.add(file);
    const input = document.querySelector('[data-backup-controls] input[type="file"]');
    input.files = transfer.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`);
  curSubstep = 'wait for restore preview';
  await assertPoll(`!!window.__backupRestorePrompt`, 'backup: Files did not show the restore preview');
  const restorePrompt = await evalJs(`window.__backupRestorePrompt`);
  for (const value of ['Archive file:', 'decoded data:', 'Files path conflicts overwritten:', '/Home/destination-only.txt', 'plugin.private']) {
    if (!restorePrompt.includes(value)) throw new Error(`backup: restore preview omitted ${JSON.stringify(value)}`);
  }
  await assertPoll(
    `document.querySelector('[data-backup-controls] [role="status"]')?.textContent.includes('Restore complete')`,
    'backup: Files did not complete the selected archive restore',
  );
  curSubstep = 'verify Files reports restore failure after rollback';
  await failPersonaWriteOnce();
  try {
    await evalJs(`(() => {
      const bytes = Uint8Array.from(atob(${JSON.stringify(archiveBase64)}), (char) => char.charCodeAt(0));
      const file = new File([bytes], 'profile-recovery-failure.json', { type: 'application/json' });
      const transfer = new DataTransfer();
      transfer.items.add(file);
      const input = document.querySelector('[data-backup-controls] input[type="file"]');
      input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    })()`);
    await assertPoll(
      `document.querySelector('[data-backup-controls] [role="status"]')?.textContent.includes('Restore failed: Restore failed; the previous WebOS data was restored. quota exceeded')`,
      'backup: Files did not expose the failed restore and rollback result',
    );
  } finally {
    await restoreStorageSetItem();
  }
  curSubstep = 'verify restored data';
  const restoredState = await evalJs(`(async () => {
    const sqlite = await __sweepBackupDb.read('kv', 'sqlite.db');
    const file = await __sweepBackupDb.read('files', '/Home/Recovery/bytes.bin');
    return {
      sqlite: Array.from(sqlite),
      fileBytes: Array.from(new Uint8Array(await file.blob.arrayBuffer())),
      directory: (await __sweepBackupDb.read('files', '/Home/Recovery'))?.dir,
      oldFile: await __sweepBackupDb.read('files', '/Home/destination-only.txt'),
      pluginKv: await __sweepBackupDb.read('kv', 'plugin.private'),
      persona: localStorage.getItem('webos.persona'),
      pluginLocal: localStorage.getItem('webos.plugin.private'),
      auth: localStorage.getItem('webos.auth.refresh-token'),
      notes: localStorage.getItem('webos.notepad.v1'),
    };
  })()`);
  const immediateSql = new SQL.Database(Uint8Array.from(restoredState.sqlite));
  const immediateRows = immediateSql.exec("SELECT value FROM recovery_probe WHERE id = 1")[0]?.values || [];
  immediateSql.close();
  if (immediateRows[0]?.[0] !== 'restored SQLite row' || restoredState.fileBytes.join(',') !== '0,1,2,255' || !restoredState.directory) throw new Error('backup: restored file bytes or SQLite contents differ');
  if (restoredState.oldFile || restoredState.pluginKv !== 'destination-plugin-secret' || restoredState.pluginLocal !== 'destination-local-secret' || restoredState.auth !== 'destination-auth-secret') throw new Error('backup: restore did not replace the Files disk and preserve unknown destination keys');
  if (restoredState.persona !== 'source-persona' || !restoredState.notes.includes('profile backup')) throw new Error('backup: approved settings did not restore');

  curSubstep = 'reload restored profile';
  await send('Page.reload', { ignoreCache: true });
  await assertPoll(`!!document.querySelector('#start-btn')`, 'backup: app did not reload after restore', 60000);
  curSubstep = 'verify data after reload';
  await installBackupDbHarness();
  curSubstep = 'simulate quota failure and rollback';
  await evalJs(`(async () => {
    window.__sweepBackupApi = await import(${JSON.stringify(backupAssetUrl)});
    return true;
  })()`);
  const reloadedState = await evalJs(`(async () => {
    const sqlite = await __sweepBackupDb.read('kv', 'sqlite.db');
    const file = await __sweepBackupDb.read('files', '/Home/Recovery/bytes.bin');
    return {
      sqlite: Array.from(sqlite),
      fileBytes: Array.from(new Uint8Array(await file.blob.arrayBuffer())),
      pluginKv: await __sweepBackupDb.read('kv', 'plugin.private'),
      persona: localStorage.getItem('webos.persona'),
      pluginLocal: localStorage.getItem('webos.plugin.private'),
      auth: localStorage.getItem('webos.auth.refresh-token'),
      notes: localStorage.getItem('webos.notepad.v1'),
    };
  })()`);
  const restoredSql = new SQL.Database(Uint8Array.from(reloadedState.sqlite));
  const restoredSqlRows = restoredSql.exec("SELECT value FROM recovery_probe WHERE id = 1")[0]?.values || [];
  restoredSql.close();
  if (restoredSqlRows[0]?.[0] !== 'restored SQLite row'
    || reloadedState.fileBytes.join(',') !== '0,1,2,255'
    || reloadedState.pluginKv !== 'destination-plugin-secret'
    || reloadedState.persona !== 'source-persona'
    || reloadedState.pluginLocal !== 'destination-local-secret'
    || reloadedState.auth !== 'destination-auth-secret'
    || !reloadedState.notes.includes('profile backup')) {
    throw new Error(`backup: restored data or unknown keys did not survive reload: ${JSON.stringify(reloadedState)}`);
  }

  // Quota failure occurs after the database transaction but during settings replacement.
  await evalJs(`(async () => {
    await __sweepBackupDb.write('kv', Uint8Array.from([8, 9]), 'sqlite.db');
    await __sweepBackupDb.write('files', { path: '/Home/rollback.txt', blob: new Blob(['old']), type: 'text/plain', size: 3, mtime: 1 });
    localStorage.setItem('webos.persona', 'before-quota');
  })()`);
  await failPersonaWriteOnce();
  try {
    const quotaResult = await evalJs(`(async () => {
      try {
        const backup = await __sweepBackupApi.readBackupFile(new Blob([${JSON.stringify(archiveText)}]));
        await __sweepBackupApi.restoreBackup(backup);
        return 'quota failure was not observed';
      } catch (error) { return error.message; }
    })()`);
    if (!quotaResult.includes('previous WebOS data was restored')) throw new Error(`backup: quota failure result was ${quotaResult}`);
  } finally { await restoreStorageSetItem(); }
  const quotaRollback = await evalJs(`(async () => ({
    sqlite: Array.from(await __sweepBackupDb.read('kv', 'sqlite.db')),
    rollbackFile: await __sweepBackupDb.read('files', '/Home/rollback.txt') !== undefined,
    persona: localStorage.getItem('webos.persona'),
  }))()`);
  if (quotaRollback.sqlite.join(',') !== '8,9' || !quotaRollback.rollbackFile || quotaRollback.persona !== 'before-quota') throw new Error(`backup: quota rollback lost prior data: ${JSON.stringify(quotaRollback)}`);

  // Abort the first read/write transaction to model an interrupted replacement.
  curSubstep = 'simulate interrupted restore and rollback';
  const interruptResult = await evalJs(`(async () => {
    const original = IDBDatabase.prototype.transaction;
    let abortNext = true;
    IDBDatabase.prototype.transaction = function (...args) {
      const tx = original.apply(this, args);
      if (args[1] === 'readwrite' && abortNext) { abortNext = false; queueMicrotask(() => { try { tx.abort(); } catch {} }); }
      return tx;
    };
    try {
      const backup = await __sweepBackupApi.readBackupFile(new Blob([${JSON.stringify(archiveText)}]));
      await __sweepBackupApi.restoreBackup(backup);
      return 'accepted';
    } catch (error) { return error.message; }
    finally { IDBDatabase.prototype.transaction = original; }
  })()`);
  if (!interruptResult.includes('previous WebOS data was restored')) throw new Error(`backup: interrupted restore was not rolled back: ${interruptResult}`);
  const interruptedRollback = await evalJs(`(async () => ({
    sqlite: Array.from(await __sweepBackupDb.read('kv', 'sqlite.db')),
    rollbackFile: await __sweepBackupDb.read('files', '/Home/rollback.txt') !== undefined,
    persona: localStorage.getItem('webos.persona'),
  }))()`);
  if (interruptedRollback.sqlite.join(',') !== '8,9' || !interruptedRollback.rollbackFile || interruptedRollback.persona !== 'before-quota') throw new Error(`backup: interrupted restore lost prior data: ${JSON.stringify(interruptedRollback)}`);
  curSubstep = 'dismiss welcome after restored-profile reload';
  if (await evalJs(`!!document.querySelector('.wl-enter')`)) {
    await evalJs(`document.querySelector('.wl-enter').click()`);
    await assertPoll(`!!document.querySelector('#start-btn')`, 'backup: welcome screen did not enter WebOS after reload');
    await evalJs(`document.querySelector('.win[aria-label="Welcome"] .tb-btn.close')?.click()`);
  }
  await shot('backup-profile-restore');
});

/* ================ H. surfaces the legacy driver covered ================ */
// webos/scripts/screenshot-drive.mjs drove these by hand. They are automated
// here so the coverage does not depend on a person remembering to run it.
await phase('mobile-layout', async () => {
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390, height: 844, deviceScaleFactor: 1, mobile: true,
  });
  await assertPoll(`window.innerWidth === 390 && window.innerHeight === 844`, 'mobile: browser viewport did not switch to 390×844');
  await evalJs(`(() => { [...document.querySelectorAll('.win')].forEach(w => __os.close(w.dataset.id)); return true; })()`);
  await evalJs(`__os.setUiMode('mobile')`);
  await wait(700);
  const overflow = await evalJs(`document.documentElement.scrollWidth > window.innerWidth`);
  if (overflow) throw new Error('mobile: shell overflows the 390px viewport horizontally');
  await assertPoll(`!!document.querySelector('#home-fab')`, 'mobile: no FAB in the dock');
  await shot('mobile-fab');
  await evalJs(`document.querySelector('#home-fab').click()`);
  await wait(500);
  await assertPoll(`!!document.querySelector('.qa-all')`, 'mobile: quick apps drawer did not expose All apps');
  await evalJs(`document.querySelector('.qa-all').click()`);
  await wait(300);
  await assertPoll(`document.querySelectorAll('.drawer-app').length > 0`, 'mobile: the drawer lists no apps');
  const drawerCoversChrome = await evalJs(`(() => {
    const drawer = document.querySelector('#drawer')?.getBoundingClientRect();
    const status = document.querySelector('.sb')?.getBoundingClientRect();
    const nav = document.querySelector('.mn')?.getBoundingClientRect();
    return !drawer || !status || !nav || drawer.top < status.bottom || drawer.bottom > nav.top;
  })()`);
  if (drawerCoversChrome) throw new Error('mobile: All Apps sheet overlaps the status or navigation bar');
  await shot('mobile-drawer');
  await evalJs(`[...document.querySelectorAll('.drawer-app')].find(b => b.textContent.includes('Terminal'))?.click()`);
  await wait(900);
  await assertPoll(`__os.windows.length >= 1`, 'mobile: launching from the drawer opened no window');
  await shot('mobile-app');
  await evalJs(`(() => { [...document.querySelectorAll('.win')].forEach(w => __os.close(w.dataset.id)); return true; })()`);
  await send('Emulation.setDeviceMetricsOverride', {
    width: 320, height: 640, deviceScaleFactor: 1, mobile: true,
  });
  await assertPoll(`window.innerWidth === 320 && window.innerHeight === 640`, 'mobile: browser viewport did not switch to 320×640');
  await evalJs(`__os.launch('notepad')`);
  await assertPoll(`!!document.querySelector('.win textarea[aria-label="Note text"]')`, 'mobile: Notepad editor did not open at 320px');
  await verifyNotepadAutosaveError('notepad-autosave-error-320', 320);
  await evalJs(`document.querySelector('.np-mobile-notes').click()`);
  await assertPoll(`document.querySelector('.notepad')?.classList.contains('mobile-notes-open') && getComputedStyle(document.querySelector('.np-side')).display !== 'none'`, 'mobile: Notepad note list did not replace the editor');
  await evalJs(`document.querySelector('.np-item').click()`);
  await assertPoll(`!document.querySelector('.notepad')?.classList.contains('mobile-notes-open') && !!document.querySelector('.win textarea[aria-label="Note text"]')`, 'mobile: selecting a note did not return to its editor');
  await evalJs(`(() => { [...document.querySelectorAll('.win')].forEach(w => __os.close(w.dataset.id)); return true; })()`);
  await evalJs(`__os.setUiMode('auto')`);
  await wait(500);
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440, height: 900, deviceScaleFactor: 1, mobile: false,
  });
});

await phase('notification-center', async () => {
  await evalJs(`(() => {
    __os.clearNotifications();
    __os.setUiMode('mobile');
    __os.notify({ title: 'Sweep notification', body: 'Notification center acceptance' });
    return true;
  })()`);
  await assertPoll(
    `document.querySelector('.sb-bell')?.getAttribute('aria-label') === 'Notifications (1 pending)'`,
    'notifications: pending count did not reflect the new item',
  );
  await evalJs(`document.querySelector('.sb-bell').click(); true`);
  await assertPoll(`!!document.querySelector('.np[role="dialog"] .np-item')`, 'notifications: panel did not show the new item');
  await evalJs(`document.querySelector('.np-item .np-x[aria-label="Dismiss"]').click(); true`);
  await assertPoll(
    `document.querySelector('.np-empty')?.textContent === 'No notifications.'`,
    'notifications: dismiss did not leave the empty state',
  );
  await assertPoll(
    `document.querySelector('.sb-bell')?.getAttribute('aria-label') === 'Notifications'`,
    'notifications: pending count did not clear after dismissal',
  );
  await evalJs(`(() => { document.querySelector('.np-done').click(); __os.setUiMode('auto'); return true; })()`);
});

await phase('window-tiling', async () => {
  await evalJs(`(() => { [...document.querySelectorAll('.win')].forEach(w => __os.close(w.dataset.id)); return true; })()`);
  await evalJs(`__os.launch('notepad')`);
  await poll(`!!document.querySelector('.win')`, 8000);
  const vw = await evalJs(`window.innerWidth`);
  const key = (k) => evalJs(`window.dispatchEvent(new KeyboardEvent('keydown', { key: ${JSON.stringify(k)}, metaKey: true, bubbles: true }))`);
  await key('ArrowLeft');
  await wait(500);
  await assertPoll(`__os.windows[0] && __os.windows[0].rect.x === 0`, 'tiling: Meta+Left did not snap left');
  await assertPoll(`__os.windows[0] && Math.abs(__os.windows[0].rect.w - ${vw / 2}) <= 60`, `tiling: Meta+Left width not about ${Math.round(vw / 2)}`);
  await shot('tiled-left');
  await key('ArrowUp');
  await wait(400);
  await assertPoll(`__os.windows[0] && __os.windows[0].max`, 'tiling: Meta+Up did not maximize');
  await key('ArrowDown');
  await wait(400);
  await assertPoll(`__os.windows[0] && !__os.windows[0].max`, 'tiling: Meta+Down did not unmaximize');
  await evalJs(`(() => { [...document.querySelectorAll('.win')].forEach(w => __os.close(w.dataset.id)); return true; })()`);
});

await phase('taskbar-groups', async () => {
  await evalJs(`(() => { (__os.groups || []).forEach(g => __os.removeGroup(g.id)); return true; })()`);
  await wait(400);
  curSubstep = 'open empty desktop context menu';
  // Earlier sweep phases can leave a context menu mounted. Escape it before
  // hit-testing so an overlay cannot masquerade as an empty desktop target.
  await evalJs(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
  await assertPoll(`!document.querySelector('.ctx-menu')`, 'groups: a previous context menu did not close');
  const desktopPoint = await evalJs(`(() => {
    const r = document.querySelector('#desktop').getBoundingClientRect();
    // Choose a point whose actual hit target is the desktop itself. A fixed
    // bottom-right point can land on an invisible/positioned desktop tile and
    // open its app menu instead, depending on the saved icon layout.
    for (const [x, y] of [
      [0.88, 0.78], [0.72, 0.78], [0.88, 0.58], [0.72, 0.58],
      [0.55, 0.78], [0.55, 0.58], [0.4, 0.78], [0.4, 0.58],
    ].map(([fx, fy]) => [r.left + r.width * fx, r.top + r.height * fy])) {
      const hit = document.elementFromPoint(x, y);
      if (!hit?.closest('.ctx-menu') && hit?.closest('#desktop')
        && hit.closest('[data-cm]') === document.querySelector('#desktop'))
        return { x, y };
    }
    throw new Error('groups: no empty desktop hit target found');
  })()`);
  await clickAt(desktopPoint.x, desktopPoint.y, 'right');
  const menuReady = await poll(
    `[...document.querySelectorAll('.ctx-item')].some(b => b.querySelector('span')?.textContent.trim() === 'New group')`,
    8000,
  );
  if (!menuReady) {
    const diagnostic = await evalJs(`(() => {
      const hit = document.elementFromPoint(${desktopPoint.x}, ${desktopPoint.y});
      return {
        point: ${JSON.stringify(desktopPoint)},
        hit: hit?.tagName + '.' + hit?.className,
        target: hit?.closest('[data-cm]')?.dataset.cm,
        menu: document.querySelector('.ctx-menu')?.innerText || null,
        menus: [...document.querySelectorAll('[role="menu"]')].map((e) => e.innerText),
      };
    })()`);
    throw new Error(`groups: desktop context menu did not offer New group (${JSON.stringify(diagnostic)})`);
  }
  curSubstep = 'create group from context menu';
  const groupActionText = await evalJs(`([...document.querySelectorAll('.ctx-item')].find(b => b.querySelector('span')?.textContent.trim() === 'New group')?.querySelector('span')?.textContent || '')`);
  if (groupActionText.trim() !== 'New group') throw new Error('groups: New group action is missing');
  const groupPoint = await evalJs(`(() => {
    const b = [...document.querySelectorAll('.ctx-item')].find((item) => item.querySelector('span')?.textContent.trim() === 'New group');
    if (!b) return null;
    const r = b.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  })()`);
  if (!groupPoint) throw new Error('groups: New group action has no clickable position');
  await clickAt(groupPoint.x, groupPoint.y);
  await wait(200);
  await assertPoll(`(__os.groups || []).length >= 1`, 'groups: the context menu did not create one');
  await assertPoll(`!!document.querySelector('.group-tile')`, 'groups: no tile on the desktop');
  const appId = await evalJs(`__os.apps[0].id`);
  await evalJs(`__os.groupAdd(__os.groups[0].id, ${JSON.stringify(appId)})`);
  await wait(500);
  await assertPoll(`(__os.groups[0]?.appIds || []).length === 1`, 'groups: member count is not 1');
  await evalJs(`document.querySelector('.group-tile')?.click()`);
  await wait(500);
  await assertPoll(`document.querySelectorAll('.gp-app').length === 1`, 'groups: the popup does not list 1 member');
  await shot('group-popup');
  await evalJs(`__os.removeGroup(__os.groups[0].id)`);
  await wait(500);
  await assertPoll(`(__os.groups || []).length === 0`, 'groups: the group survived removal');
});

/* ================ I. offline local work and external-app recovery ================ */
await phase('offline-reconnect', async () => {
  const emulateOffline = async (offline) => send('Network.emulateNetworkConditions', {
    offline, latency: 0, downloadThroughput: -1, uploadThroughput: -1,
  });
  await send('Network.enable');
  let offline = false;
  try {
    await clickAt(...(await centerOf('.tray-btn[data-tray="net"]')));
    await assertPoll(`document.querySelector('.net-pop')?.textContent.includes('Connected')`, 'network panel did not report Connected');

    await emulateOffline(true);
    offline = true;
    await assertPoll(`navigator.onLine === false`, 'browser did not enter offline mode');
    await assertPoll(`document.querySelector('.net-pop')?.textContent.includes('Offline')`, 'network panel did not report Offline');
    await assertPoll(`document.querySelectorAll('#icon-grid .desk-icon').length > 0`, 'desktop stopped rendering offline');

    await evalJs(`__os.launch('cadcraft')`);
    await assertPoll(`document.querySelector('.win[aria-label="CADCraft"] .win-loading')?.textContent.includes('Unavailable offline. Reconnect to load CADCraft.')`, 'embedded app did not explain its offline limitation');
    await evalJs(`(() => { const frame = document.querySelector('.win[aria-label="CADCraft"] iframe'); if (!frame) throw new Error('embedded app iframe missing'); frame.dataset.sweepMarker = 'offline-frame'; return true; })()`);
    await shot('offline-external-app');

    await evalJs(`__os.launch('notepad')`);
    await assertPoll(`!!document.querySelector('.win[aria-label="Notepad"].focused .notepad textarea')`, 'Notepad did not become the focused window offline');
    const noteCountBeforeCreate = await evalJs(`document.querySelectorAll('.notepad .np-item').length`);
    await evalJs(`document.querySelector('.notepad .np-new')?.click()`);
    await assertPoll(`document.querySelectorAll('.notepad .np-item').length > ${noteCountBeforeCreate}`, 'new offline note was not ready');
    const note = 'Offline work stays on this device.';
    await assertPoll(`document.activeElement === document.querySelector('.win[aria-label="Notepad"].focused .notepad textarea')`, 'new offline note editor did not receive focus');
    await typeText(note);
    await assertPoll(`document.querySelector('.notepad textarea')?.value === ${JSON.stringify(note)}`, 'Notepad could not edit while offline');
    // Notepad autosaves after a 400 ms debounce; let that user-visible edit settle before unmounting.
    await wait(500);
    await evalJs(`(() => { const win = document.querySelector('.notepad')?.closest('.win'); if (!win) throw new Error('Notepad window missing'); __os.close(win.dataset.id); return true; })()`);
    await assertPoll(`!document.querySelector('.notepad')`, 'Notepad did not close offline');
    await evalJs(`__os.launch('notepad')`);
    await assertPoll(`document.querySelector('.notepad textarea')?.value === ${JSON.stringify(note)}`, 'offline note did not persist after reopening');
    await shot('offline-local-note');

    await emulateOffline(false);
    await assertPoll(`navigator.onLine === true`, 'browser did not reconnect');
    offline = false;
    // Chromium's CDP network emulation can update navigator.onLine without
    // delivering the window event. Re-dispatch it so this phase verifies the
    // same app recovery path the browser normally drives.
    await evalJs(`window.dispatchEvent(new Event('online'))`);
    await ensureNetworkPanelOpen();
    await assertPoll(`document.querySelector('.net-pop')?.textContent.includes('Connected')`, 'network panel did not report Connected after reconnect');
    await assertPoll(`document.querySelector('.win[aria-label="CADCraft"] iframe')?.dataset.sweepMarker !== 'offline-frame'`, 'embedded app did not retry after reconnect');
    await assertPoll(`!document.querySelector('.win[aria-label="CADCraft"] .win-loading')`, 'retried embedded app did not finish loading');
    await evalJs(`(() => { const frame = document.querySelector('.win[aria-label="CADCraft"] iframe'); if (!frame) throw new Error('retried iframe missing'); frame.dataset.loadedMarker = 'preserve-loaded-frame'; return true; })()`);
    await emulateOffline(true);
    offline = true;
    await assertPoll(`navigator.onLine === false`, 'browser did not enter offline mode after embed loaded');
    await assertPoll(`document.querySelector('.win[aria-label="CADCraft"] [role="status"]')?.textContent.includes('Connection lost. Reconnect to continue using CADCraft.')`, 'loaded embed did not explain its lost connection');
    await assertPoll(`document.querySelector('.win[aria-label="CADCraft"] [role="status"]')?.parentElement.style.opacity === '1'`, 'loaded embed connection status was hidden');
    await evalJs(`(() => { const win = document.querySelector('.win[aria-label="CADCraft"]'); if (!win) throw new Error('CADCraft window missing'); __os.focus(win.dataset.id); return true; })()`);
    await shot('offline-loaded-external-app');
    await emulateOffline(false);
    await assertPoll(`navigator.onLine === true`, 'browser did not reconnect after loaded embed went offline');
    offline = false;
    await evalJs(`window.dispatchEvent(new Event('online'))`);
    await ensureNetworkPanelOpen();
    await assertPoll(`document.querySelector('.net-pop')?.textContent.includes('Connected')`, 'network panel did not report Connected after loaded embed reconnect');
    await assertPoll(`document.querySelector('.win[aria-label="CADCraft"] iframe')?.dataset.loadedMarker === 'preserve-loaded-frame'`, 'loaded embed state was discarded on reconnect');
    await shot('reconnected-apps');
  } finally {
    if (offline) await emulateOffline(false).catch(() => {});
  }
});

/* ================ J. persistence across reload ================ */
await phase('persistence', async () => {
  await evalJs(`__os.setTheme({ accent: '#ff5a5a' })`);
  await wait(500);
  await send('Page.navigate', { url: `${SWEEP_TARGET.baseUrl}/` });
  await poll(`!!document.querySelector('#start-btn')`, 60000);
  await wait(800);
  const accent = await evalJs(`getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()`);
  if (!/255,\s*90,\s*90|rgb\(255, 90, 90\)|#ff5a5a/i.test(accent)) throw new Error(`accent did not persist: "${accent}"`);
  const composites = await evalJs(`localStorage.getItem('webos.composites')`);
  await shot('after-reload');
});

/* ================ verdict ================ */
const fails = results.filter((r) => !r.ok);
const executed = results.filter((r) => !r.skipped);
const skipped = results.filter((r) => r.skipped);
console.log('\n=== SWEEP RESULTS ===');
if (selection.phase) console.log(`selected phase: ${selection.phase} (boot-welcome runs as desktop setup)`);
for (const r of results) console.log(formatSweepResult(r));
console.log(`\npage errors: ${errors.length}`);
errors.slice(0, 12).forEach((e) => console.log(`  [${e.phase}] ${JSON.stringify(String(e.text).slice(0, 200))}`));
console.log(`\nSWEEP: ${fails.length === 0 && errors.length === 0 ? 'PASS' : 'FAIL'} (${executed.filter((r) => r.ok).length}/${executed.length} executed phases passed, ${skipped.length} skipped, ${errors.length} errors)`);
console.log('screenshots:', shotN, '→', SHOTS);

ws.close(); chr.kill();
if (srv) { try { process.kill(-srv.pid, 'SIGKILL'); } catch {} }
try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {}
process.exit(fails.length === 0 && errors.length === 0 ? 0 : 1);
