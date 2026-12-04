import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { OSProvider, useOS } from '../src/os/state.jsx';
import {
  changePassword, currentSession, loadAccount, login, logout, signup,
} from '../src/os/account.js';
import { applyPreferences, collectPreferences, createBackup, parseBackup } from '../src/os/accountBackup.js';
import {
  MAX_NOTIFICATIONS, NOTIFICATIONS_KEY, clearNotifications, loadNotifications,
  pushNotification, removeNotification, saveNotifications,
} from '../src/os/notifications.js';
import {
  activeScreenIndex, addScreen, normalizeScreens, removeScreen, screenOrder, setScreenActive,
} from '../src/os/screens.js';
import { pointerSample, pointerSamples, radialDirection } from '../src/os/pointerInput.js';
import { useBattery, useClock, useNetwork, useStandalone } from '../src/os/sensors.js';
import Discover from '../src/shell/Discover.jsx';
import { QuickAppsDrawer, QuickSettings } from '../src/shell/Drawers.jsx';
import useEdgeSwipes from '../src/shell/EdgeSwipes.jsx';
import MobileNav from '../src/shell/MobileNav.jsx';
import NotesAI from '../src/shell/NotesAI.jsx';
import NotificationPanel from '../src/shell/NotificationPanel.jsx';
import RecentApps from '../src/shell/RecentApps.jsx';
import RadialWheel from '../src/shell/RadialWheel.jsx';
import ScreenDots from '../src/shell/ScreenDots.jsx';
import StatusBar from '../src/shell/StatusBar.jsx';
import TopSearchBar from '../src/shell/TopSearchBar.jsx';
import { fetchWeather, fmtTemp, fmtWind, loadLoc, wmo } from '../src/apps/weather/api.js';

vi.mock('../src/apps/weather/api.js', () => ({
  fetchWeather: vi.fn(),
  fmtTemp: vi.fn((value) => value),
  fmtWind: vi.fn((value) => value),
  loadLoc: vi.fn(() => null),
  wmo: vi.fn(() => ({ label: 'Clear' })),
}));

const originalMatchMedia = window.matchMedia;
const originalRequestFullscreen = document.documentElement.requestFullscreen;
const originalFullscreenElement = Object.getOwnPropertyDescriptor(document, 'fullscreenElement');

let os;
function CaptureOS() {
  // eslint-disable-next-line react-hooks/globals
  os = useOS();
  return null;
}
function mount(ui) {
  return render(<OSProvider><CaptureOS />{ui}</OSProvider>);
}
function SensorProbe() {
  const battery = useBattery();
  const network = useNetwork();
  const now = useClock(10_000);
  const standalone = useStandalone();
  return <output>{JSON.stringify({ battery, network, now: now.getTime(), standalone })}</output>;
}
function GestureProbe({ enabled = true, overlayOpen = false, onEdge, onScreenSwipe }) {
  useEdgeSwipes({ enabled, overlayOpen, onEdge, onScreenSwipe });
  return <div data-testid="gesture-surface" />;
}
beforeEach(() => {
  cleanup();
  localStorage.clear();
  os = null;
  fetchWeather.mockReset();
  loadLoc.mockReturnValue(null);
  fmtTemp.mockImplementation((value) => value);
  fmtWind.mockImplementation((value) => value);
  wmo.mockImplementation(() => ({ label: 'Clear' }));
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
  window.matchMedia = originalMatchMedia;
  if (originalRequestFullscreen) document.documentElement.requestFullscreen = originalRequestFullscreen;
  else delete document.documentElement.requestFullscreen;
  if (originalFullscreenElement) Object.defineProperty(document, 'fullscreenElement', originalFullscreenElement);
  else delete document.fullscreenElement;
});

describe('local account and encrypted preference backup', () => {
  it('validates signup, persists a local session, rejects bad credentials, and changes passwords', async () => {
    await expect(signup('  ', 'abcd')).rejects.toThrow('Username is required.');
    await expect(signup('a'.repeat(65), 'abcd')).rejects.toThrow('too long');
    await expect(signup('Alex', 'abc')).rejects.toThrow('at least 4');
    const account = await signup(' Alex ', 'initial-pass');
    expect(account.username).toBe('Alex');
    expect(account.hash).not.toContain('initial-pass');
    expect(currentSession()?.username).toBe('Alex');
    await expect(signup('Other', 'initial-pass')).rejects.toThrow('already exists');
    await expect(login('Other', 'initial-pass')).rejects.toThrow('Unknown username.');
    await expect(login('Alex', 'incorrect')).rejects.toThrow('Wrong password.');
    await expect(changePassword('incorrect', 'next-pass')).rejects.toThrow('Current password is wrong.');
    await expect(changePassword('initial-pass', '123')).rejects.toThrow('at least 4');
    await changePassword('initial-pass', 'next-pass');
    logout();
    expect(currentSession()).toBeNull();
    await expect(login('Alex', 'initial-pass')).rejects.toThrow('Wrong password.');
    await login('Alex', 'next-pass');
    expect(currentSession()?.username).toBe('Alex');
  });

  it('treats malformed stored account data as absent', () => {
    localStorage.setItem('webos.account', '{');
    localStorage.setItem('webos.account.session', 'null');
    expect(loadAccount()).toBeNull();
    expect(currentSession()).toBeNull();
  });

  it('disables local account operations when WebCrypto is unavailable', async () => {
    const { deriveBits } = await import('../src/os/account.js');
    vi.stubGlobal('crypto', { getRandomValues: vi.fn((bytes) => bytes) });
    await expect(deriveBits('secret', 'AA==')).rejects.toThrow('WebCrypto is unavailable');
    vi.unstubAllGlobals();
  });

  it('returns no session when private storage refuses reads', () => {
    const getItem = vi.spyOn(localStorage, 'getItem').mockImplementation(() => { throw new Error('private mode'); });
    expect(currentSession()).toBeNull();
    getItem.mockRestore();
  });

  it('encodes bytes in browsers without Node Buffer and tolerates private storage failures', async () => {
    const { b64, fromHex, toHex, unb64 } = await import('../src/os/account.js');
    vi.stubGlobal('Buffer', undefined);
    const bytes = new Uint8Array([0, 1, 255]);
    expect(b64(bytes)).toBe('AAH/');
    expect(b64('WebOS')).toBe('V2ViT1M=');
    expect([...unb64('AAH/')]).toEqual([...bytes]);
    expect(toHex(bytes)).toBe('0001ff');
    expect([...fromHex('0001ff')]).toEqual([...bytes]);
    const browserBackup = await createBackup({
      'webos.layout': 'ok',
      'webos.account': 'credential',
      'webos.account.session': 'session-token',
    }, 'backup-pass');
    await expect(parseBackup(browserBackup, 'backup-pass')).resolves.toMatchObject({ prefs: { 'webos.layout': 'ok' } });
    vi.unstubAllGlobals();
    const setItem = vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw new Error('private mode'); });
    await expect(signup('Private', 'secret-pass')).resolves.toMatchObject({ username: 'Private' });
    expect(loadAccount()).toBeNull();
    setItem.mockRestore();
  });

  it('backs up preferences only, rejects a wrong passphrase, and validates imports before applying', async () => {
    localStorage.setItem('webos.layout', '{"columns":4}');
    localStorage.setItem('webos.account', '{"username":"Alex","hash":"private"}');
    localStorage.setItem('webos.account.session', '{"token":"private"}');
    localStorage.setItem('other.app', 'ignored');
    const prefs = collectPreferences();
    expect(prefs).toEqual({ 'webos.layout': '{"columns":4}' });
    const backup = await createBackup(prefs, 'backup-pass', { appVersion: '0.1.0' });
    await expect(parseBackup(backup, 'wrong-pass')).rejects.toThrow('Wrong passphrase');
    const parsed = await parseBackup(backup, 'backup-pass');
    expect(parsed.prefs).toEqual(prefs);
    expect(parsed.meta.appVersion).toBe('0.1.0');
    expect(applyPreferences({ ...parsed.prefs, 'other.app': 'ignored', 'webos.bad': 2 })).toBe(1);
    expect(localStorage.getItem('webos.layout')).toBe(prefs['webos.layout']);
    expect(applyPreferences({ 'webos.layout': 'safe', 'webos.account': 'credential', 'webos.account.session': 'session-token' })).toBe(1);
    expect(localStorage.getItem('webos.account')).toBe('{"username":"Alex","hash":"private"}');
    expect(localStorage.getItem('webos.account.session')).toBe('{"token":"private"}');
    expect(() => applyPreferences([])).toThrow('no preferences');
    expect(() => applyPreferences({ 'webos.bad': 2 })).toThrow('no preferences');
    await expect(createBackup({}, 'backup-pass')).rejects.toThrow('No preferences');
    await expect(createBackup({
      'webos.account': 'credential',
      'webos.account.session': 'session-token',
    }, 'backup-pass')).rejects.toThrow('No preferences');
    await expect(createBackup(prefs, '123')).rejects.toThrow('at least 4');
    await expect(parseBackup('invalid', 'backup-pass')).rejects.toThrow('not a valid');
    await expect(parseBackup(btoa(JSON.stringify({ magic: 'webos-backup', version: 2, salt: 'AA==', iv: 'AA==', payload: 'AA==' })), 'backup-pass'))
      .rejects.toThrow('Unsupported backup version 2');
    await expect(parseBackup(btoa(JSON.stringify({ magic: 'webos-backup', version: 1 })), 'backup-pass'))
      .rejects.toThrow('not a valid');
    const setItem = vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw new Error('private mode'); });
    expect(applyPreferences({ 'webos.layout': 'ok' })).toBe(1);
    setItem.mockRestore();
    const getItem = vi.spyOn(localStorage, 'getItem').mockImplementation(() => { throw new Error('private mode'); });
    expect(collectPreferences()).toEqual({});
    getItem.mockRestore();
  });

  it('rejects decrypted backup payloads without preferences and defaults missing metadata', async () => {
    const { b64 } = await import('../src/os/account.js');
    const passphrase = 'backup-pass';
    const makeBackupWithPayload = async (payload) => {
      const salt = new Uint8Array(16).fill(7);
      const iv = new Uint8Array(12).fill(9);
      const passwordKey = await crypto.subtle.importKey(
        'raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey'],
      );
      const key = await crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt, iterations: 120_000, hash: 'SHA-256' },
        passwordKey,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt'],
      );
      const ciphertext = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(payload)),
      );
      return b64(JSON.stringify({
        magic: 'webos-backup', version: 1, salt: b64(salt), iv: b64(iv), payload: b64(ciphertext),
      }));
    };
    await expect(parseBackup(await makeBackupWithPayload({ prefs: null }), passphrase))
      .rejects.toThrow('Backup payload is corrupt');
    await expect(parseBackup(await makeBackupWithPayload({ prefs: { 'webos.layout': 'ok' } }), passphrase))
      .resolves.toMatchObject({ prefs: { 'webos.layout': 'ok' }, meta: {} });
  });
});

describe('notifications and home screens', () => {
  it('loads defensively, persists a capped notification list, and removes by id', () => {
    localStorage.setItem(NOTIFICATIONS_KEY, '{');
    expect(loadNotifications()).toEqual([]);
    const kept = loadNotifications();
    const first = pushNotification(kept, { title: 'Saved', body: 'Done', appId: 'files' });
    expect(pushNotification(first, { title: '' })).toBe(first);
    const capped = Array.from({ length: MAX_NOTIFICATIONS + 2 }, (_, i) => ({ title: `n${i}` }))
      .reduce((list, item) => pushNotification(list, item), []);
    expect(capped).toHaveLength(MAX_NOTIFICATIONS);
    saveNotifications(first);
    expect(loadNotifications()[0].title).toBe('Saved');
    expect(removeNotification(first, first[0].id)).toEqual([]);
    expect(clearNotifications(first)).toEqual([]);
    const setItem = vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw new Error('private mode'); });
    expect(() => saveNotifications(first)).not.toThrow();
    setItem.mockRestore();
  });

  it('migrates malformed and legacy screen layouts, and keeps icons when removing a screen', () => {
    expect(normalizeScreens(null)).toEqual([{ id: 'screen-home', name: 'Home', order: [] }]);
    expect(normalizeScreens([{ id: 'screen-home', order: ['files', 4] }, null])).toEqual([
      { id: 'screen-home', name: 'Home', order: ['files'] },
    ]);
    const screens = addScreen([{ id: 'screen-home', name: 'Home', order: ['files'] }]);
    expect(screens[1].name).toBe('Home 2');
    const third = addScreen(screens);
    expect(third[2].name).toBe('Home 3');
    expect(activeScreenIndex(third, 'missing')).toBe(0);
    expect(activeScreenIndex(third, third[1].id)).toBe(1);
    expect(screenOrder(third, 1)).toEqual([]);
    expect(setScreenActive(third, 'missing')).toBe('screen-home');
    expect(setScreenActive(third, third[1].id)).toBe(third[1].id);
    expect(normalizeScreens({})).toEqual([{ id: 'screen-home', name: 'Home', order: [] }]);
    expect(normalizeScreens([])).toEqual([{ id: 'screen-home', name: 'Home', order: [] }]);
    const revoked = Proxy.revocable([], {});
    revoked.revoke();
    expect(normalizeScreens(revoked.proxy)).toEqual([{ id: 'screen-home', name: 'Home', order: [] }]);
    expect(removeScreen(third, 'screen-unknown')).toEqual(third);
    expect(removeScreen(third.slice(0, 1), 'screen-home')).toHaveLength(1);
    expect(removeScreen([{ id: 'screen-home', order: ['files', 'photos'] }, { id: 'second', order: ['photos'] }], 'second')[0].order)
      .toEqual(['files', 'photos']);
  });

  it('loads persisted home screens and falls back when the saved active id is stale', () => {
    localStorage.setItem('webos.screens', JSON.stringify({
      screens: [
        { id: 'home-a', name: '', order: ['files', 3] },
        { id: 'home-b', order: ['photos'] },
      ],
      activeScreenId: 'removed-screen',
    }));
    mount(<ScreenDots />);
    expect(screen.getByRole('button', { name: 'Screen 1' }).getAttribute('aria-current')).toBe('true');
    expect(screen.getByRole('button', { name: 'Screen 2' }).getAttribute('aria-current')).toBeNull();
    expect(os.screens.map((item) => item.name)).toEqual(['Home', 'Home 2']);
    act(() => os.removeScreen('missing-screen'));
    expect(os.screens).toHaveLength(2);
  });
});

describe('mobile shell surfaces', () => {
  it('shows honest Discover and Notes empty states and closes their panels', () => {
    const close = vi.fn();
    const view = mount(<><Discover onClose={close} /><NotesAI onClose={close} /></>);
    expect(screen.getByText(/No weather location set/)).toBeTruthy();
    expect(screen.getByText(/No windows open/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Welcome' })).toBeTruthy();
    expect(screen.getByText(/no model is configured/)).toBeTruthy();
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Discover' })).getByRole('button', { name: 'Close' }));
    fireEvent.click(screen.getByRole('button', { name: 'Welcome' }));
    fireEvent.click(screen.getByRole('button', { name: 'Open AI chat' }));
    expect(close).toHaveBeenCalledTimes(3);
    expect(os.windows.some((w) => w.appId === 'notepad')).toBe(true);
    expect(os.windows.some((w) => w.appId === 'chat')).toBe(true);
    view.unmount();
  });

  it('uses the actual fullscreen state and singular notification count in quick settings', () => {
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: document.body });
    mount(<QuickSettings onClose={() => {}} />);
    act(() => os.notify({ title: 'One notice' }));
    expect(screen.getByText('1 notification pending')).toBeTruthy();
    expect(screen.getByRole('button', { name: '⊡ Exit fullscreen' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('shows fetched Discover weather and opens a recent window', async () => {
    loadLoc.mockReturnValue({ lat: 1, lon: 2, name: 'Home' });
    fetchWeather.mockResolvedValue({ current: { temp: 12.2, code: 0, wind: 3.4 } });
    const close = vi.fn();
    mount(<Discover onClose={close} />);
    await screen.findByText(/12°C · Clear · wind 3 km\/h/);
    expect(screen.getByText('Home')).toBeTruthy();
    act(() => os.launch('settings'));
    fireEvent.click(screen.getByRole('button', { name: /settings/ }));
    expect(close).toHaveBeenCalledTimes(1);
    expect(fmtTemp).toHaveBeenCalledWith(12.2, 'metric');
    expect(fmtWind).toHaveBeenCalledWith(3.4, 'metric');
    expect(wmo).toHaveBeenCalledWith(0);
  });

  it('reports missing weather data and formats larger local storage totals', async () => {
    localStorage.setItem('webos.large', 'x'.repeat(600_000));
    loadLoc.mockReturnValue({ lat: 1, lon: 2 });
    fetchWeather.mockResolvedValue({ current: null });
    mount(<Discover onClose={() => {}} />);
    expect(await screen.findByText('Weather data unavailable.')).toBeTruthy();
    expect(screen.getByText(/1\.1\d MB saved locally/)).toBeTruthy();
  });

  it('reports a weather failure without inventing a value', async () => {
    loadLoc.mockReturnValue({ lat: 1, lon: 2 });
    fetchWeather.mockRejectedValue(new Error('offline'));
    mount(<Discover onClose={() => {}} />);
    expect(await screen.findByText(/Weather unavailable — no connection/)).toBeTruthy();
  });

  it('changes quick settings, opens settings, and launches pinned apps', () => {
    const close = vi.fn();
    const allApps = vi.fn();
    const fullscreen = vi.fn();
    document.addEventListener('webos:fullscreen', fullscreen);
    mount(<><QuickSettings onClose={close} /><QuickAppsDrawer onClose={close} onAllApps={allApps} /></>);
    fireEvent.click(screen.getByRole('button', { name: 'Mute' }));
    expect(os.volume.muted).toBe(true);
    fireEvent.change(screen.getByLabelText('Volume'), { target: { value: '0.4' } });
    expect(os.volume).toMatchObject({ muted: false, level: 0.4 });
    fireEvent.click(screen.getByText('⛶ Fullscreen'));
    expect(fullscreen).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText(/Theme & wallpaper/));
    expect(os.windows.some((w) => w.appId === 'settings')).toBe(true);
    fireEvent.click(screen.getByText('⚙ All settings'));
    expect(os.windows.filter((w) => w.appId === 'settings')).toHaveLength(1);
    act(() => os.setTaskbar({ pinned: ['files'] }));
    fireEvent.click(screen.getByRole('button', { name: 'Files' }));
    expect(os.windows.some((w) => w.appId === 'files')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: /All apps/ }));
    expect(allApps).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(close).toHaveBeenCalled();
    document.removeEventListener('webos:fullscreen', fullscreen);
  });

  it('uses navigation callbacks and minimizes open windows on Home', () => {
    const menu = vi.fn();
    const drawer = vi.fn();
    const switcher = vi.fn();
    mount(<MobileNav onMenu={menu} onDrawer={drawer} onSwitcher={switcher} />);
    act(() => { os.launch('settings'); os.launch('files'); });
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    fireEvent.click(screen.getByRole('button', { name: 'All apps' }));
    fireEvent.click(screen.getByRole('button', { name: 'Recent apps' }));
    fireEvent.click(screen.getByRole('button', { name: 'Home' }));
    expect(menu).toHaveBeenCalledTimes(2);
    expect(drawer).toHaveBeenCalledTimes(1);
    expect(switcher).toHaveBeenCalledTimes(1);
    expect(os.windows.every((w) => w.min)).toBe(true);
  });

  it('lets an app handle Back before the workspace minimizes it', () => {
    const onBack = vi.fn(() => true);
    mount(<MobileNav onBack={onBack} />);
    act(() => os.launch('settings'));
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(os.windows[0].min).toBe(false);
  });

  it('uses OS actions when navigation callbacks are omitted', () => {
    mount(<MobileNav />);
    act(() => os.launch('settings'));
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(os.windows[0].min).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Recent apps' }));
    expect(os.windows.some((w) => w.appId === 'store')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Home' }));
    expect(os.windows.every((w) => w.min)).toBe(true);
  });

  it('restores a recent app and dismisses individual or all notifications', () => {
    const close = vi.fn();
    mount(<><RecentApps onClose={close} /><NotificationPanel onClose={close} /></>);
    expect(screen.getByText('No recent apps.')).toBeTruthy();
    act(() => { os.launch('settings'); });
    act(() => { os.minimize(os.windows[0].id); });
    act(() => {
      os.notify({ title: 'Saved', body: 'File stored', appId: 'files', at: Date.now() - 20_000 });
      os.notify({ title: 'Older', appId: 'missing-app' });
    });
    expect(screen.getByText('Minimized')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /settings/ }));
    expect(close).toHaveBeenCalled();
    expect(screen.getByText(/missing-app/).textContent).toContain('just now');
    fireEvent.click(screen.getAllByRole('button', { name: 'Dismiss' })[0]);
    act(() => os.notify({ title: 'Again' }));
    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(os.notifications).toEqual([]);
  });

  it('switches home screens and keeps the desktop search action accessible', () => {
    const open = vi.fn();
    mount(<><ScreenDots /><TopSearchBar onOpen={open} /></>);
    expect(screen.getByRole('group', { name: 'Home screens' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Add screen' }));
    expect(os.screens).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Screen 1' }));
    expect(os.activeScreenId).toBe(os.screens[0].id);
    act(() => os.setActiveScreen(os.activeScreenId));
    act(() => os.setActiveScreen('missing-screen'));
    expect(os.activeScreenId).toBe(os.screens[0].id);
    fireEvent.click(screen.getByRole('button', { name: 'Search apps and settings' }));
    expect(open).toHaveBeenCalledTimes(1);
    const activeId = os.activeScreenId;
    act(() => os.removeScreen(activeId));
    expect(os.screens).toHaveLength(1);
    expect(os.activeScreenId).toBe(os.screens[0].id);
  });

  it('hides the desktop screen control in mobile mode', () => {
    mount(<ScreenDots />);
    act(() => os.setUiMode('mobile'));
    expect(screen.queryByRole('group', { name: 'Home screens' })).toBeNull();
  });

  it('opens and closes the notification panel from the status bar', () => {
    mount(<StatusBar />);
    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(screen.getByRole('dialog', { name: 'Notifications' })).toBeTruthy();
    fireEvent.pointerDown(screen.getByRole('banner', { name: 'Status bar' }));
    fireEvent.keyDown(document, { key: 'Enter' });
    expect(screen.getByRole('dialog', { name: 'Notifications' })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Notifications' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }));
    const backEvent = new CustomEvent('webos:back', { detail: { handled: false } });
    act(() => window.dispatchEvent(backEvent));
    expect(backEvent.detail.handled).toBe(true);
    expect(screen.queryByRole('dialog', { name: 'Notifications' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }));
    act(() => window.dispatchEvent(new CustomEvent('webos:back', { detail: null })));
    expect(screen.queryByRole('dialog', { name: 'Notifications' })).toBeNull();
  });

  it('formats notification age by minute, hour, and date', () => {
    const now = Date.now();
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify([
      { id: 'minute', title: 'Minute', at: now - 2 * 60_000 },
      { id: 'hour', title: 'Hour', at: now - 2 * 60 * 60_000 },
      { id: 'day', title: 'Day', at: now - 2 * 24 * 60 * 60_000 },
      { id: 'unset', title: 'No timestamp', at: 0 },
    ]));
    mount(<NotificationPanel onClose={() => {}} />);
    expect(screen.getByText(/2 min ago/)).toBeTruthy();
    expect(screen.getByText(/2 h ago/)).toBeTruthy();
    expect(screen.getByText(new RegExp(new Date(now - 2 * 24 * 60 * 60_000).toLocaleDateString().replaceAll('/', '\\/')))).toBeTruthy();
  });

  it('shows live battery and notification count, then closes on an outside pointer', async () => {
    const battery = {
      level: 0.8, charging: false, chargingTime: 0,
      addEventListener: vi.fn(), removeEventListener: vi.fn(),
    };
    Object.defineProperty(navigator, 'getBattery', { configurable: true, value: vi.fn().mockResolvedValue(battery) });
    Object.defineProperty(navigator, 'connection', { configurable: true, value: { effectiveType: '4g' } });
    mount(<StatusBar />);
    await act(async () => { await Promise.resolve(); });
    act(() => { for (let i = 0; i < 10; i++) os.notify({ title: `Notice ${i}` }); });
    expect(screen.getByText('9+')).toBeTruthy();
    expect(screen.getByText('80%')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Notifications/ }));
    expect(screen.getByRole('dialog', { name: 'Notifications' })).toBeTruthy();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('dialog', { name: 'Notifications' })).toBeNull();
  });

  it('labels missing battery support and an offline connection honestly', () => {
    Object.defineProperty(navigator, 'getBattery', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'connection', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    mount(<StatusBar />);
    expect(screen.getByLabelText('Battery unavailable')).toBeTruthy();
    expect(document.querySelector('.sb-noval[title="Offline"]')).toBeTruthy();
  });

  it('shows charging state, clamps battery charge, and labels an unknown network type', async () => {
    const battery = {
      level: 1.4, charging: true,
      addEventListener: vi.fn(), removeEventListener: vi.fn(),
    };
    Object.defineProperty(navigator, 'getBattery', { configurable: true, value: vi.fn().mockResolvedValue(battery) });
    Object.defineProperty(navigator, 'connection', { configurable: true, value: {} });
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    mount(<StatusBar />);
    await act(async () => { await Promise.resolve(); });
    const charge = document.querySelector('.sb-battery');
    expect(charge.title).toBe('Charging');
    expect(charge.textContent).toContain('140%');
    expect(charge.querySelector('.sb-battery-fill').style.width).toBe('100%');
    expect(screen.getByText('—').closest('.sb-net')).toBeTruthy();
  });

  it('explains empty quick apps and opens the full app drawer', () => {
    const close = vi.fn();
    const allApps = vi.fn();
    mount(<QuickAppsDrawer onClose={close} onAllApps={allApps} />);
    expect(screen.getByText(/Nothing pinned yet/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /All apps/ }));
    expect(close).toHaveBeenCalledTimes(1);
    expect(allApps).toHaveBeenCalledTimes(1);
  });

  it('allows an optional all-apps handler to be omitted', () => {
    mount(<QuickAppsDrawer onClose={() => {}} />);
    expect(() => fireEvent.click(screen.getByRole('button', { name: /All apps/ }))).not.toThrow();
  });
});

describe('stylus pointer adapter and radial action wheel', () => {
  it('normalizes pen pressure, tilt, twist, and coalesced samples', () => {
    const event = {
      pointerId: 7, pointerType: 'pen', clientX: 12, clientY: 18,
      pressure: 1.4, tiltX: -110, tiltY: 25, twist: -1, buttons: 1,
      getCoalescedEvents: () => [
        { pointerId: 7, pointerType: 'pen', clientX: 10, clientY: 15, pressure: 0.3 },
        { pointerId: 7, pointerType: 'pen', clientX: 12, clientY: 18, pressure: 0.8 },
      ],
    };
    expect(pointerSample(event)).toMatchObject({ pointerType: 'pen', pressure: 1, tiltX: -90, tiltY: 25, twist: 359 });
    expect(pointerSamples(event).map(({ x, y }) => [x, y])).toEqual([[10, 15], [12, 18]]);
    expect(pointerSamples({ pointerType: 'touch', clientX: 3, clientY: 4 })).toHaveLength(1);
    expect(pointerSamples({ pointerType: 'pen', getCoalescedEvents: () => [] })).toHaveLength(1);
    expect(pointerSamples(null)).toEqual([]);
    expect(pointerSample(null)).toBeNull();
  });

  it('maps radial movement and ignores the center dead zone', () => {
    const origin = { x: 100, y: 100 };
    expect(radialDirection(origin, { x: 110, y: 110 })).toBeNull();
    expect(radialDirection(origin, { x: 150, y: 100 })).toBe('right');
    expect(radialDirection(origin, { x: 50, y: 100 })).toBe('left');
    expect(radialDirection(origin, { x: 100, y: 150 })).toBe('down');
    expect(radialDirection(origin, { x: 100, y: 50 })).toBe('up');
    expect(radialDirection(null, { x: 1, y: 1 })).toBeNull();
  });

  it('opens a radial wheel on a pen hold and selects an action by dragging', async () => {
    vi.useFakeTimers();
    const onDrawer = vi.fn();
    mount(<MobileNav onDrawer={onDrawer} onSwitcher={vi.fn()} />);
    const home = screen.getByRole('button', { name: 'Home' });
    vi.spyOn(home, 'getBoundingClientRect').mockReturnValue({ left: 20, top: 30, width: 40, height: 40 });
    act(() => { fireEvent.pointerDown(home, { button: 0, pointerId: 7, pointerType: 'pen', clientX: 40, clientY: 50 }); });
    await act(async () => { await vi.advanceTimersByTimeAsync(350); });
    expect(screen.getByRole('menu', { name: 'Quick actions' })).toBeTruthy();
    act(() => { fireEvent.pointerMove(home, { pointerId: 7, pointerType: 'pen', clientX: 90, clientY: 50 }); });
    expect(screen.getByRole('menuitemradio', { name: 'All apps' }).getAttribute('aria-checked')).toBe('true');
    act(() => { fireEvent.pointerUp(home, { button: 0, pointerId: 7, pointerType: 'pen', clientX: 90, clientY: 50 }); });
    expect(onDrawer).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu', { name: 'Quick actions' })).toBeNull();
  });

  it('cancels a touch hold, ignores unrelated pointers, and handles wheel keyboard dismissal', async () => {
    vi.useFakeTimers();
    const onDrawer = vi.fn();
    const view = mount(<MobileNav onDrawer={onDrawer} />);
    const home = screen.getByRole('button', { name: 'Home' });
    act(() => { fireEvent.pointerDown(home, { button: 0, pointerId: 2, pointerType: 'touch' }); });
    act(() => { fireEvent.pointerMove(home, { pointerId: 3, pointerType: 'touch', clientX: 100, clientY: 20 }); });
    await act(async () => { await vi.advanceTimersByTimeAsync(480); });
    expect(screen.getByRole('menu', { name: 'Quick actions' })).toBeTruthy();
    act(() => { fireEvent.pointerUp(home, { pointerId: 3, pointerType: 'touch', clientX: 100, clientY: 20 }); });
    expect(screen.queryByRole('menu', { name: 'Quick actions' })).toBeTruthy();
    fireEvent.keyDown(screen.getByRole('menu', { name: 'Quick actions' }), { key: 'Escape' });
    expect(screen.queryByRole('menu', { name: 'Quick actions' })).toBeNull();
    fireEvent.click(home);
    expect(onDrawer).not.toHaveBeenCalled();
    view.unmount();
  });

  it('uses callback fallbacks and lets shell back handlers claim navigation', () => {
    const onBack = vi.fn(() => true);
    const view = mount(<MobileNav onBack={onBack} />);
    const backEvent = new CustomEvent('webos:back', { detail: { handled: false } });
    const claimBack = (event) => { event.detail.handled = true; };
    window.addEventListener('webos:back', claimBack, { once: true });
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(onBack).not.toHaveBeenCalled();
    window.dispatchEvent(backEvent);
    fireEvent.click(screen.getByRole('button', { name: 'Recent apps' }));
    expect(os.windows.some((w) => w.appId === 'store')).toBe(true);
    view.unmount();
  });

  it('runs all radial actions, clears a cancelled gesture, and keeps a short tap as Home', async () => {
    vi.useFakeTimers();
    const onBack = vi.fn();
    const view = mount(<MobileNav onBack={onBack} />);
    const home = screen.getByRole('button', { name: 'Home' });
    act(() => { fireEvent.pointerDown(home, { button: 2, pointerId: 1, pointerType: 'mouse' }); });
    expect(screen.queryByRole('menu', { name: 'Quick actions' })).toBeNull();
    for (const [direction, expected] of [['up', 'store'], ['down', null], ['left', null]]) {
      act(() => { fireEvent.pointerDown(home, { button: 0, pointerId: 1, pointerType: 'touch' }); });
      await act(async () => { await vi.advanceTimersByTimeAsync(480); });
      fireEvent.click(screen.getByRole('menuitemradio', { name: ({ up: 'Recent apps', down: 'Home', left: 'Back' })[direction] }));
      if (expected) expect(os.windows.some((w) => w.appId === expected)).toBe(true);
      else if (direction === 'left') expect(onBack).toHaveBeenCalledOnce();
    }
    act(() => { fireEvent.pointerDown(home, { button: 0, pointerId: 1, pointerType: 'touch' }); });
    await act(async () => { await vi.advanceTimersByTimeAsync(480); });
    act(() => { fireEvent.pointerUp(home, { pointerId: 1, pointerType: 'touch', clientX: 0, clientY: 0 }); });
    expect(screen.queryByRole('menu', { name: 'Quick actions' })).toBeNull();
    act(() => { fireEvent.pointerDown(home, { button: 0, pointerId: 1, pointerType: 'touch' }); });
    await act(async () => { await vi.advanceTimersByTimeAsync(480); });
    act(() => { fireEvent.pointerCancel(home, { pointerId: 1, pointerType: 'touch' }); });
    expect(screen.queryByRole('menu', { name: 'Quick actions' })).toBeNull();
    fireEvent.click(home);
    expect(screen.queryByRole('menu', { name: 'Quick actions' })).toBeNull();
    view.unmount();
  });

  it('renders no radial wheel without an anchor and runs a selected button action', () => {
    const onSelect = vi.fn();
    const c = render(<RadialWheel anchor={null} onSelect={onSelect} onClose={vi.fn()} />);
    expect(c.container.firstChild).toBeNull();
    c.rerender(<RadialWheel anchor={{ x: 10, y: 20 }} selected="left" onSelect={onSelect} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Back' }));
    expect(onSelect).toHaveBeenCalledWith('left');
    const onClose = vi.fn();
    c.rerender(<RadialWheel anchor={{ x: 10, y: 20 }} selected={null} onSelect={onSelect} onClose={onClose} />);
    fireEvent.keyDown(screen.getByRole('menu', { name: 'Quick actions' }), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('device signals and gestures', () => {
  it('uses browser fallbacks when battery and connection APIs are absent', () => {
    Object.defineProperty(navigator, 'getBattery', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'connection', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    render(<SensorProbe />);
    expect(screen.getByRole('status').textContent).toContain('"battery":null');
    expect(screen.getByRole('status').textContent).toContain('"online":false');
    expect(screen.getByRole('status').textContent).toContain('"standalone":false');
  });

  it('tracks battery and network changes without requesting browser fullscreen', async () => {
    const handlers = new Map();
    const battery = {
      level: 0.8,
      charging: true,
      chargingTime: 300,
      addEventListener: (name, handler) => handlers.set(name, handler),
      removeEventListener: vi.fn(),
    };
    Object.defineProperty(navigator, 'getBattery', { configurable: true, value: vi.fn().mockResolvedValue(battery) });
    Object.defineProperty(navigator, 'connection', {
      configurable: true,
      value: { effectiveType: '4g', downlink: 10, rtt: 20, saveData: false, addEventListener: vi.fn(), removeEventListener: vi.fn() },
    });
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
    const request = vi.fn().mockResolvedValue(undefined);
    document.documentElement.requestFullscreen = request;
    const view = render(<SensorProbe />);
    await act(async () => {});
    expect(screen.getByRole('status').textContent).toContain('"level":0.8');
    expect(screen.getByRole('status').textContent).toContain('"effectiveType":"4g"');
    fireEvent(window, new Event('offline'));
    fireEvent(window, new Event('pointerdown'));
    expect(request).not.toHaveBeenCalled();
    view.unmount();
    expect(battery.removeEventListener).toHaveBeenCalled();
  });

  it('updates device status when optional browser APIs return partial values', async () => {
    let networkHandler;
    let displayHandler;
    const battery = {
      level: undefined,
      chargingTime: 0,
    };
    Object.defineProperty(navigator, 'getBattery', {
      configurable: true,
      value: vi.fn().mockResolvedValue(battery),
    });
    const connection = {
      addEventListener: vi.fn((_name, handler) => { networkHandler = handler; }),
      removeEventListener: vi.fn(),
    };
    Object.defineProperty(navigator, 'connection', { configurable: true, value: connection });
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    const displayMode = {
      matches: false,
      addEventListener: vi.fn((_name, handler) => { displayHandler = handler; }),
      removeEventListener: vi.fn(),
    };
    window.matchMedia = vi.fn(() => displayMode);
    const view = render(<SensorProbe />);
    await act(async () => { await Promise.resolve(); });
    expect(screen.getByRole('status').textContent).toContain('"level":null');
    expect(screen.getByRole('status').textContent).toContain('"effectiveType":null');
    expect(networkHandler).toBeTypeOf('function');
    expect(displayHandler).toBeTypeOf('function');
    displayMode.matches = true;
    act(() => displayHandler());
    expect(screen.getByRole('status').textContent).toContain('"standalone":true');
    act(() => networkHandler());
    view.unmount();
    expect(connection.removeEventListener).toHaveBeenCalledWith('change', networkHandler);
    expect(displayMode.removeEventListener).toHaveBeenCalledWith('change', displayHandler);
  });

  it('refreshes the network snapshot and clock on their polling intervals', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-03T12:00:00Z'));
    Object.defineProperty(navigator, 'getBattery', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'connection', { configurable: true, value: undefined });
    const view = render(<SensorProbe />);
    const initial = JSON.parse(screen.getByRole('status').textContent);
    expect(initial.now).toBe(Date.parse('2026-12-03T12:00:00Z'));
    act(() => vi.advanceTimersByTime(10_000));
    const refreshed = JSON.parse(screen.getByRole('status').textContent);
    expect(refreshed.now).toBe(initial.now + 10_000);
    view.unmount();
  });

  it('handles a rejected battery API and iOS standalone display mode', async () => {
    Object.defineProperty(navigator, 'getBattery', { configurable: true, value: vi.fn().mockRejectedValue(new Error('denied')) });
    Object.defineProperty(navigator, 'standalone', { configurable: true, value: true });
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
    render(<SensorProbe />);
    await act(async () => { await Promise.resolve(); });
    expect(screen.getByRole('status').textContent).toContain('"standalone":true');
    expect(screen.getByRole('status').textContent).toContain('"battery":null');
  });

  it('ignores a battery result that resolves after the sensor probe unmounts', async () => {
    let resolveBattery;
    Object.defineProperty(navigator, 'getBattery', {
      configurable: true,
      value: () => new Promise((resolve) => { resolveBattery = resolve; }),
    });
    const view = render(<SensorProbe />);
    view.unmount();
    await act(async () => { resolveBattery({ level: 0.4 }); });
  });

  it('maps edge and open-area swipes, while ignoring overlays and shell controls', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1000 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 });
    const onEdge = vi.fn();
    const onScreenSwipe = vi.fn();
    const view = render(<GestureProbe onEdge={onEdge} onScreenSwipe={onScreenSwipe} />);
    const swipe = (from, to, target = screen.getByTestId('gesture-surface')) => {
      fireEvent.pointerDown(target, { button: 0, clientX: from[0], clientY: from[1] });
      fireEvent.pointerUp(target, { button: 0, clientX: to[0], clientY: to[1] });
    };
    swipe([10, 300], [100, 300]);
    swipe([500, 400], [400, 400]);
    swipe([500, 400], [550, 400]);
    swipe([500, 5], [500, 100]);
    swipe([500, 795], [500, 700]);
    swipe([1023, 300], [900, 300]);
    swipe([700, 300], [800, 300]);
    expect(onEdge.mock.calls.map(([edge]) => edge)).toEqual(['left', 'top', 'bottom', 'right']);
    expect(onScreenSwipe.mock.calls.map(([dir]) => dir)).toEqual(['next', 'prev']);
    const shellTarget = document.createElement('div');
    shellTarget.className = 'sb';
    document.body.append(shellTarget);
    swipe([10, 300], [100, 300], shellTarget);
    shellTarget.remove();
    view.unmount();
    render(<GestureProbe overlayOpen onEdge={onEdge} onScreenSwipe={onScreenSwipe} />);
    swipe([10, 300], [100, 300]);
    expect(onEdge).toHaveBeenCalledTimes(4);
  });
});
