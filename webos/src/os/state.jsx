import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { allApps, findApp, DEFAULT_APPS, APP_INDEX, STORE_APPS, VIRTUAL_APPS } from './registry.js';
import { zoneRect } from './snap.js';
import { personaOf } from './personas.js';
import {
  resolveTheme, normalizeUserTheme, upsertTheme, removeTheme, luminance, presetForColorScheme,
} from './themes.js';
import {
  normalizeComposite, upsertComposite, removeComposite,
} from './wpcompose.js';
import { normalizeScreens, addScreen as addScreenModel, removeScreen as removeScreenModel } from './screens.js';
import { loadNotifications, saveNotifications, pushNotification, removeNotification as removeNotificationModel } from './notifications.js';

/* ---------- persistence helpers ---------- */
function load(key, fallback) {
  try {
    const raw = localStorage.getItem(`webos.${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try { localStorage.setItem(`webos.${key}`, JSON.stringify(value)); } catch { /* private mode */ }
}

const subscribe = (target, event, listener) => {
  if (!target || typeof target.addEventListener !== 'function') return () => {};
  target.addEventListener(event, listener);
  return () => {
    if (typeof target.removeEventListener === 'function') target.removeEventListener(event, listener);
  };
};

/* Factory reset: drop every webos.* key and reload (Settings → Storage and
   Settings → About share this one implementation). */
export const factoryReset = () => {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith('webos.')).forEach((k) => localStorage.removeItem(k));
  } catch { /* private mode */ }
  location.reload();
};

/* One-time migration (2026-10-09): the old build preinstalled every store app.
   Anyone carrying that stale `installed` list starts clean — only defaults are
   on the desktop now, and store apps are installed deliberately. The legacy
   wave-1 catalog is the fingerprint: a list containing ALL of it is the old
   build's default. Any other list is a live one — sanitize unknown ids but
   keep the rest, so third-wave installs (2048, Excalidraw, …) survive
   reloads instead of being wiped on every boot. */
const LEGACY_WAVE1 = [
  'globe', 'storyweaver', 'devopsquest', 'openzenith', 'sculptgl', 'svgedit',
  'ide', 'opencad', 'sqlite', 'python', 'pyconsole', 'planly',
];
function loadInstalled() {
  const raw = load('installed', null);
  if (raw === null || !Array.isArray(raw)) return [];
  if (LEGACY_WAVE1.every((id) => raw.includes(id))) return [];
  const known = new Set([...LEGACY_WAVE1, ...STORE_APPS.map((a) => a.id)]);
  return raw.filter((id) => known.has(id));
}

/* ---------- theme presets ----------
   The registry itself (plus color math, user themes and the pack library)
   lives in os/themes.js — re-exported here for every existing importer. */
export { ACCENTS, THEME_PRESETS } from './themes.js';

const DEFAULT_THEME = {
  preset: 'windows-11', accent: '#0067c0', wallpaper: '', dim: 1, mode: 'system',
  // custom-image placement + adjustments (see os/wallpapers.js)
  fit: 'fill', pos: 'center center', blur: 0, bright: 1, sat: 1,
  // FX wallpaper animation multiplier (fx:* kinds, incl. the water sim)
  fxSpeed: 1,
};

/* Granular interface controls (Settings → Appearance / Desktop / Taskbar).
   `radius`/`blur` of '' mean "follow the persona default" — same convention
   for the chrome knobs added in 3.1: tbSide, titleAlign, font, shadow. */
const DEFAULT_UI = { scale: 1, anim: true, transparency: 1, radius: '', blur: '', focusHover: false, tbSide: '', titleAlign: '', font: '', shadow: '' };

/* ---------- per-subsystem defaults ---------- */
// Out-of-the-box Start pins; users re-pin freely (StartMenu tiles, App.jsx
// "Pin to Start"). Filtered to apps that actually exist at render time, so a
// stale id (uninstalled mid-session) never renders a dead tile.
export const DEFAULT_START_PINS = ['photocraft', 'vectorcraft', 'gridcraft', 'wordcraft', 'files', 'terminal', 'calc'];
const DEFAULT_TASKBAR = { position: 'bottom', align: 'left', iconSize: 'md', autohide: false, labels: true, clock24: false, showDate: true, pinned: [], startPins: [...DEFAULT_START_PINS] };
const DEFAULT_WIDGETS = { enabled: ['weather', 'clock', 'battery', 'events', 'notes', 'storage', 'chat'] };
const DEFAULT_DESKTOP = { iconSize: 'md', gap: 'normal', sort: 'custom' };
const DEFAULT_GROUPS = [
  { id: 'grp-office', name: 'Office', appIds: ['deckcraft', 'wordcraft', 'gridcraft'] },
  { id: 'grp-productivity', name: 'Productivity', appIds: ['soundcraft', 'effectcraft', 'vectorcraft', 'lightcraft', 'designcraft', 'photocraft'] },
  { id: 'grp-design', name: 'Design', appIds: ['cadcraft', 'solidcraft'] },
  { id: 'grp-system', name: 'System', appIds: ['files', 'terminal', 'snippet', 'photos', 'editor', 'weather', 'calc', 'notepad', 'mail', 'browser', 'camera', 'recorder'] },
];
const DEFAULT_VOLUME = { level: 0.7, muted: false };
// Screen saver: kind off|starfield|aurora|waves|mesh|matrix|photos|clock
// ('tide'/'rain' are pre-rename aliases),
// idle minutes until it starts, FX speed multiplier, photo seconds per slide.
const DEFAULT_SAVER = { kind: 'off', timeoutMin: 10, speed: 1, photoSecs: 8 };

// Widget ids the sidebar understands (Sidebar.jsx renders each; Settings
// toggles them). Order of `enabled` = display order.
export const WIDGET_IDS = ['weather', 'clock', 'battery', 'events', 'notes', 'storage', 'chat'];

/* -- desktop icon groups --
   An app leaving the system (uninstall / removed custom app) leaves its
   group automatically; empty groups persist until removed by the user. */
const withoutApp = (groups, appId) =>
  groups.map((g) => (g.appIds.includes(appId) ? { ...g, appIds: g.appIds.filter((x) => x !== appId) } : g));

// An app leaving the system also leaves both pin surfaces (taskbar + Start).
const dropPin = (taskbar, appId) => ({
  ...taskbar,
  pinned: (taskbar.pinned || []).filter((id) => id !== appId),
  startPins: (taskbar.startPins || []).filter((id) => id !== appId),
});

/* ---------- reducer ---------- */
// Scale a `rgba(r,g,b,a)` chrome color's alpha by the transparency strength
// (Settings → Appearance); non-rgba colors pass through untouched.
const withAlpha = (color, f) => {
  const m = /rgba?\(([^)]+)\)/.exec(color);
  if (!m) return color;
  const parts = m[1].split(',').map((s) => s.trim());
  if (parts.length < 3) return color;
  const a = Math.min(0.98, Math.max(0.35, (parts[3] !== undefined ? parseFloat(parts[3]) : 1) * f));
  return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${a.toFixed(3)})`;
};

/* -- multi-screen desktop (Android-style) --
   One `screens` key holds the full list; `order` is the active screen's
   order (a flat field kept for every existing consumer). Screens persist
   one save per mutation, in the reducer. */
function loadScreens() {
  const raw = load('screens', null);
  const legacyOrder = load('desktop.order', []);
  let screens;
  let activeScreenId;
  if (raw && Array.isArray(raw.screens) && raw.screens.length) {
    screens = normalizeScreens(raw.screens);
    activeScreenId = raw.activeScreenId && screens.some((s) => s.id === raw.activeScreenId) ? raw.activeScreenId : screens[0].id;
  } else {
    screens = normalizeScreens([{ id: 'screen-home', name: 'Home', order: Array.isArray(legacyOrder) ? legacyOrder : [] }]);
    activeScreenId = screens[0].id;
  }
  return { screens, activeScreenId };
}
function persistScreens(screens, activeScreenId) {
  save('screens', { screens: screens.map((s) => ({ id: s.id, name: s.name, order: s.order })), activeScreenId });
}
const orderOf = (screens, activeScreenId) => normalizeScreens(screens).find((s) => s.id === activeScreenId)?.order ?? [];
const withOrder = (state, order) => {
  const screens = state.screens.map((s) => (s.id === state.activeScreenId ? { ...s, order } : s));
  persistScreens(screens, state.activeScreenId);
  return { ...state, screens, order };
};

const initial = () => {
  const { screens, activeScreenId } = loadScreens();
  const userThemes = load('userthemes', []).map(normalizeUserTheme).filter(Boolean);
  const savedTheme = load('theme', null);
  const theme = { ...DEFAULT_THEME, ...(savedTheme || {}) };
  // Preserve the exact appearance of existing profiles on their first load.
  // New profiles default to system; legacy profiles infer a fixed light/dark
  // preference from their saved preset until the user chooses System.
  if (savedTheme && !['system', 'light', 'dark'].includes(savedTheme.mode)) {
    theme.mode = luminance(resolveTheme(theme.preset, userThemes).paper) > 0.35 ? 'light' : 'dark';
  }
  const savedGroups = load('groups', null);
  const groups = Array.isArray(savedGroups) ? savedGroups : DEFAULT_GROUPS.map((group) => ({
    ...group,
    appIds: group.appIds.filter((id) => APP_INDEX.some((app) => app.id === id)),
  }));
  return {
  installed: loadInstalled(),
  userApps: load('userapps', []), // custom apps added via right-click → Add app…
  userThemes,
  composites: load('composites', []).map(normalizeComposite).filter(Boolean),
  persona: personaOf(load('persona', 'win')).id, // OS skin (see os/personas.js)
  theme,
  systemDark: false,
  ui: { ...DEFAULT_UI, ...load('ui', {}) },
  events: load('events', {}),
  groups, // desktop icon groups: [{ id, name, appIds }]
  screens,
  activeScreenId,
  order: orderOf(screens, activeScreenId),
  notifications: loadNotifications(),
  volume: { ...DEFAULT_VOLUME, ...load('volume', {}) },
  saver: { ...DEFAULT_SAVER, ...load('saver', {}) },
  widgets: { ...DEFAULT_WIDGETS, ...load('widgets', {}) },
  taskbar: { ...DEFAULT_TASKBAR, ...load('taskbar', {}) },
  desktop: { ...DEFAULT_DESKTOP, ...load('desktop', {}) },
  uiMode: load('uiMode', 'auto'), // 'auto' | 'desktop' | 'mobile'
  mobile: false, // derived at runtime, never persisted
  windows: [],
  zTop: 10,
  focused: null,
  seq: 1,
  recents: load('recents', []), // most-recently launched app ids (start menu)
  };
};

// Settings-object actions share one code path: patch a slice + persist.
const patched = (state, key, patch) => {
  const next = { ...state[key], ...patch };
  save(key, next);
  return { ...state, [key]: next };
};

// Resolve a window by id. Ids crossing the DOM/JSON boundary come back as
// strings (data-id attributes, control payloads) while state ids are the
// numeric seq — match loosely and use the resolved window's own id from
// there, so every comparison below stays type-exact.
const winById = (windows, id) => windows.find((w) => String(w.id) === String(id));

function reducer(state, action) {
  switch (action.type) {
    case 'launch': {
      // Virtual windows (store, settings) have no registry sheet but launch
      // through the same path — they are single-instance by definition.
      const def = APP_INDEX.find((a) => a.id === action.appId)
        || (VIRTUAL_APPS.includes(action.appId) ? { singleInstance: true } : undefined);
      const recents = [action.appId, ...state.recents.filter((r) => r !== action.appId)].slice(0, 8);
      save('recents', recents);
      // Single-instance apps (mail, weather, the store, settings, …) focus the
      // running window instead of opening a second one. Applies on mobile too.
      if (def?.singleInstance) {
        const exist = state.windows.find((w) => w.appId === action.appId);
        if (exist) {
          return {
            ...state,
            focused: exist.id,
            zTop: state.zTop + 1,
            // A relaunch carrying args hands them to the running instance so
            // deep-links still land (Settings → a section); a bare relaunch
            // leaves the instance's existing args alone.
            windows: state.windows.map((w) => (w.id === exist.id
              ? { ...w, z: state.zTop + 1, min: false, ...(action.args ? { args: action.args } : {}) }
              : w)),
          };
        }
      }
      // Every other launch opens a NEW window — apps are multi-instance
      // (multiple terminals, two browsers side by side, …).
      const id = state.seq;
      if (state.mobile) {
        return {
          ...state,
          seq: id + 1,
          recents,
          windows: [...state.windows, { id, appId: action.appId, args: action.args, born: Date.now(), rect: { x: 0, y: 0, w: window.innerWidth, h: window.innerHeight - 56 }, z: state.zTop + 1, min: false, max: true }],
          zTop: state.zTop + 1,
          focused: id,
        };
      }
      // First window of an app opens centred; each further window of the SAME
      // app cascades by a fixed step from the first (wraps after 7 so the
      // chain never walks off-screen). Different apps all centre.
      const peers = state.windows.filter((w) => w.appId === action.appId);
      const step = (peers.length % 7) * 28;
      const w = Math.min(def?.win?.w || 1120, window.innerWidth - 80);
      const h = Math.min(def?.win?.h || 700, window.innerHeight - 130);
      const rect = {
        x: Math.max(12, Math.round((window.innerWidth - w) / 2) + step),
        y: Math.max(12, Math.round((window.innerHeight - 52 - h) / 2) + step),
        w, h,
      };
      return {
        ...state,
        seq: id + 1,
        recents,
        windows: [...state.windows, { id, appId: action.appId, args: action.args, born: Date.now(), rect, z: state.zTop + 1, min: false, max: false }],
        zTop: state.zTop + 1,
        focused: id,
      };
    }
    case 'close': {
      const win = winById(state.windows, action.id);
      if (!win) return state;
      return { ...state, windows: state.windows.filter((w) => w.id !== win.id) };
    }
    case 'focus': {
      const win = winById(state.windows, action.id);
      if (!win) return state;
      return {
        ...state,
        focused: win.id,
        zTop: state.zTop + 1,
        windows: state.windows.map((w) =>
          w.id === win.id ? { ...w, z: state.zTop + 1, min: action.unminimize ? false : w.min } : w
        ),
      };
    }
    case 'minimize': {
      const win = winById(state.windows, action.id);
      if (!win) return state;
      const isFocused = state.focused === win.id;
      return {
        ...state,
        focused: isFocused ? null : state.focused,
        windows: state.windows.map((w) => (w.id === win.id ? { ...w, min: action.unmin ? false : !w.min } : w)),
      };
    }
    case 'toggleMax': {
      // Maximizing abandons a tile (snap cleared) but KEEPS `pre`: restore
      // after maximize — and a tear-off drag of the un-maximized window —
      // goes back to the floating rect, not the tile.
      const win = winById(state.windows, action.id);
      if (!win) return state;
      return { ...state, windows: state.windows.map((w) => (w.id === win.id ? { ...w, max: !w.max, snap: null } : w)) };
    }
    case 'setRect': {
      // Any manual move clears the snapped-tile flag (pre is kept so a later
      // restore can still put the window back).
      const win = winById(state.windows, action.id);
      if (!win) return state;
      return { ...state, windows: state.windows.map((w) => (w.id === win.id ? { ...w, rect: action.rect, snap: null } : w)) };
    }

    /* -- tiling: halves + quadrants (see os/snap.js) --
       `pre` remembers the floating rect so the window can be unsnapped back
       to it; snapping a maximized window keeps its untouched rect as pre. */
    case 'snapWin': {
      const win = winById(state.windows, action.id);
      if (!win) return state;
      return {
        ...state,
        windows: state.windows.map((w) => {
          if (w.id !== win.id || action.zone === 'top' || w.snap === action.zone) return w;
          return {
            ...w,
            max: false,
            snap: action.zone,
            pre: w.snap ? w.pre : { ...w.rect },
            rect: zoneRect(action.zone),
          };
        }),
      };
    }
    case 'restoreWin': {
      const win = winById(state.windows, action.id);
      if (!win) return state;
      return {
        ...state,
        windows: state.windows.map((w) => (w.id === win.id ? { ...w, snap: null, pre: null, rect: w.pre || w.rect } : w)),
      };
    }
    case 'install': {
      const installed = state.installed.includes(action.appId) ? state.installed : [...state.installed, action.appId];
      save('installed', installed);
      return { ...state, installed };
    }
    case 'uninstall': {
      const installed = state.installed.filter((id) => id !== action.appId);
      save('installed', installed);
      const taskbar = dropPin(state.taskbar, action.appId);
      save('taskbar', taskbar);
      const groups = withoutApp(state.groups, action.appId);
      save('groups', groups);
      return withOrder({
        ...state,
        installed,
        taskbar,
        groups,
        windows: state.windows.filter((w) => w.appId !== action.appId),
      }, state.order.filter((id) => id !== action.appId));
    }

    /* -- user-created apps (right-click → Add app…) -- */
    case 'addUserApp': {
      const userApps = [...state.userApps, action.app];
      save('userapps', userApps);
      return { ...state, userApps };
    }
    case 'updateUserApp': {
      const userApps = state.userApps.map((a) => (a.id === action.app.id ? action.app : a));
      save('userapps', userApps);
      return { ...state, userApps };
    }
    case 'removeUserApp': {
      const userApps = state.userApps.filter((a) => a.id !== action.appId);
      save('userapps', userApps);
      const taskbar = dropPin(state.taskbar, action.appId);
      save('taskbar', taskbar);
      const groups = withoutApp(state.groups, action.appId);
      save('groups', groups);
      return withOrder({
        ...state,
        userApps,
        taskbar,
        groups,
        windows: state.windows.filter((w) => w.appId !== action.appId),
      }, state.order.filter((id) => id !== action.appId));
    }

    /* -- desktop icon groups (right-click desktop → New group; drag an icon
       onto a group tile to file it there; grouped icons leave the grid) -- */
    case 'addGroup': {
      const groups = [...state.groups, action.group];
      save('groups', groups);
      return withOrder({ ...state, groups }, [...state.order, action.group.id]);
    }
    case 'renameGroup': {
      const groups = state.groups.map((g) => (g.id === action.id ? { ...g, name: action.name } : g));
      save('groups', groups);
      return { ...state, groups };
    }
    case 'removeGroup': {
      const groups = state.groups.filter((g) => g.id !== action.id);
      save('groups', groups);
      return withOrder({ ...state, groups }, state.order.filter((id) => id !== action.id));
    }
    case 'groupAdd': {
      const groups = state.groups.map((g) =>
        (g.id === action.id && !g.appIds.includes(action.appId) ? { ...g, appIds: [...g.appIds, action.appId] } : g));
      save('groups', groups);
      return { ...state, groups };
    }
    case 'groupRemove': {
      const groups = state.groups.map((g) => (g.id === action.id ? { ...g, appIds: g.appIds.filter((a) => a !== action.appId) } : g));
      save('groups', groups);
      return { ...state, groups };
    }
    case 'setTheme': {
      const theme = { ...state.theme, ...action.patch };
      if (Object.hasOwn(action.patch, 'preset') && !Object.hasOwn(action.patch, 'mode')) {
        theme.mode = luminance(resolveTheme(theme.preset, state.userThemes).paper) > 0.35 ? 'light' : 'dark';
      }
      save('theme', theme);
      return { ...state, theme };
    }
    case 'setThemeMode': {
      if (!['system', 'light', 'dark'].includes(action.mode)) return state;
      const theme = { ...state.theme, mode: action.mode };
      save('theme', theme);
      return { ...state, theme };
    }
    case 'systemColorScheme':
      return state.systemDark === action.dark ? state : { ...state, systemDark: action.dark };
    /* User themes (Settings → Appearance): a bad record never enters the
       list; saving one also activates it. Deleting the active theme falls
       back to the active persona's preset. */
    case 'themeSave': {
      const rec = normalizeUserTheme(action.theme);
      if (!rec) return state;
      const userThemes = upsertTheme(state.userThemes, rec);
      save('userthemes', userThemes);
      const theme = { ...state.theme, preset: rec.id, mode: luminance(rec.paper) > 0.35 ? 'light' : 'dark' };
      save('theme', theme);
      return { ...state, userThemes, theme };
    }
    case 'themeDelete': {
      const userThemes = removeTheme(state.userThemes, action.id);
      save('userthemes', userThemes);
      const theme = state.theme.preset === action.id
        ? { ...state.theme, preset: personaOf(state.persona).preset }
        : state.theme;
      if (theme !== state.theme) save('theme', theme);
      return { ...state, userThemes, theme };
    }
    /* Composite wallpapers (Settings → Appearance → Wallpaper studio):
       same discipline as user themes — normalize or drop, save activates,
       deleting the active one falls back to the theme default. */
    case 'wpSave': {
      const rec = normalizeComposite(action.spec);
      if (!rec) return state;
      const composites = upsertComposite(state.composites, rec);
      save('composites', composites);
      const theme = { ...state.theme, wallpaper: rec.id };
      save('theme', theme);
      return { ...state, composites, theme };
    }
    case 'wpDelete': {
      const composites = removeComposite(state.composites, action.id);
      save('composites', composites);
      const theme = state.theme.wallpaper === action.id
        ? { ...state.theme, wallpaper: '' }
        : state.theme;
      if (theme !== state.theme) save('theme', theme);
      return { ...state, composites, theme };
    }
    case 'addEvent': {
      const events = { ...state.events, [action.date]: [...(state.events[action.date] || []), action.text] };
      save('events', events);
      return { ...state, events };
    }
    case 'removeEvent': {
      const list = (state.events[action.date] || []).filter((_, i) => i !== action.index);
      const events = { ...state.events, [action.date]: list };
      save('events', events);
      return { ...state, events };
    }

    /* -- desktop icon order -- */
    case 'setOrder': {
      const desktop = { ...state.desktop, sort: 'custom' };
      save('desktop', desktop);
      return withOrder({ ...state, desktop }, action.order);
    }
    case 'sortDesktop': {
      const byName = [...state.installed, ...DEFAULT_APPS.map((a) => a.id)]
        .map((id) => allApps(state.installed).find((a) => a.id === id))
        .filter(Boolean)
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((a) => a.id);
      const desktop = { ...state.desktop, sort: 'name' };
      save('desktop', desktop);
      const order = [...byName, ...state.groups.map((g) => g.id)];
      return withOrder({ ...state, desktop }, order);
    }

    /* -- OS persona (skin via body[data-persona] + one-shot defaults) -- */
    case 'setPersona': {
      const p = personaOf(action.id);
      save('persona', p.id);
      // Defaults, not a lockdown: preset/accent/taskbar side + alignment,
      // then the user can override any of them as usual.
      const theme = { ...state.theme, preset: p.preset, accent: p.accent };
      save('theme', theme);
      const taskbar = { ...state.taskbar, position: p.taskbar, align: p.align || 'left' };
      save('taskbar', taskbar);
      return { ...state, persona: p.id, theme, taskbar };
    }

    /* -- Settings → About → "Reset look & layout": every styling surface
          back to factory, keeping apps, files, groups, events, pins -- */
    case 'resetLook': {
      const theme = { ...DEFAULT_THEME };
      const ui = { ...DEFAULT_UI };
      const taskbar = { ...DEFAULT_TASKBAR, pinned: state.taskbar.pinned, startPins: state.taskbar.startPins };
      const desktop = { ...DEFAULT_DESKTOP };
      const widgets = { ...DEFAULT_WIDGETS };
      const volume = { ...DEFAULT_VOLUME };
      const saver = { ...DEFAULT_SAVER };
      [ ['theme', theme], ['ui', ui], ['taskbar', taskbar], ['desktop', desktop], ['widgets', widgets], ['volume', volume], ['saver', saver] ]
        .forEach(([k, v]) => save(k, v));
      save('persona', 'win');
      return { ...state, persona: 'win', theme, ui, taskbar, desktop, widgets, volume, saver };
    }

    /* -- settings-object patches -- */
    case 'setUi': return patched(state, 'ui', action.patch);
    case 'setVolume': return patched(state, 'volume', action.patch);
    case 'setSaver': return patched(state, 'saver', action.patch);
    case 'setWidgets': return patched(state, 'widgets', action.patch);
    case 'setTaskbar': return patched(state, 'taskbar', action.patch);
    case 'setDesktop': return patched(state, 'desktop', action.patch);
    case 'setUiMode': {
      save('uiMode', action.mode);
      return { ...state, uiMode: action.mode };
    }
    case 'setMobile':
      return state.mobile === action.mobile ? state : { ...state, mobile: action.mobile };

    /* -- multi-screen desktop -- */
    case 'setActiveScreen': {
      const id = action.id && state.screens.some((s) => s.id === action.id) ? action.id : state.screens[0].id;
      if (id === state.activeScreenId) return state;
      const screens = state.screens;
      persistScreens(screens, id);
      return { ...state, activeScreenId: id, order: orderOf(screens, id) };
    }
    case 'addScreen': {
      const screens = addScreenModel(state.screens);
      const newId = screens[screens.length - 1].id;
      persistScreens(screens, newId);
      return { ...state, screens, activeScreenId: newId, order: [] };
    }
    case 'removeScreen': {
      if (state.screens.length <= 1) return state;
      const screens = removeScreenModel(state.screens, action.id);
      let activeScreenId = state.activeScreenId;
      if (activeScreenId === action.id) activeScreenId = screens[0].id;
      persistScreens(screens, activeScreenId);
      return { ...state, screens, activeScreenId, order: orderOf(screens, activeScreenId) };
    }

    /* -- notifications (persisted, capped) -- */
    case 'notify': {
      const list = pushNotification(state.notifications, action.notif || {});
      saveNotifications(list);
      return { ...state, notifications: list };
    }
    case 'clearNotifications': {
      saveNotifications([]);
      return { ...state, notifications: [] };
    }
    case 'removeNotification': {
      const list = removeNotificationModel(state.notifications, action.id);
      saveNotifications(list);
      return { ...state, notifications: list };
    }

    default:
      return state;
  }
}

/* ---------- context ---------- */
const OSCtx = createContext(null);

const coarse = () => window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
const autoMobile = () => coarse() || window.innerWidth < 700;

export function OSProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initial);
  const closeGuards = useRef(new Map());
  const registerCloseGuard = useCallback((id, guard) => {
    const key = String(id);
    closeGuards.current.set(key, guard);
    return () => {
      if (closeGuards.current.get(key) === guard) closeGuards.current.delete(key);
    };
  }, []);
  const closeWindow = useCallback((id) => {
    const guard = closeGuards.current.get(String(id));
    if (guard && guard() === false) return false;
    dispatch({ type: 'close', id });
    return true;
  }, [dispatch]);

  // Desktop app list: defaults + installed store apps + user-created apps,
  // arranged by the saved order (unarranged ids keep registry order at the end).
  const apps = useMemo(() => {
    const list = [...allApps(state.installed), ...state.userApps];
    if (state.desktop.sort === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (!state.order.length) return list;
    const rank = new Map(state.order.map((id, i) => [id, i]));
    return [...list].sort((a, b) => (rank.get(a.id) ?? 1e9) - (rank.get(b.id) ?? 1e9));
  }, [state.installed, state.userApps, state.order, state.desktop.sort]);

  const api = useMemo(() => ({
    apps,
    findApp: (id) => findApp(apps, id),
    launch: (appId, args) => dispatch({ type: 'launch', appId, args }),
    close: closeWindow,
    registerCloseGuard,
    focus: (id, unminimize) => dispatch({ type: 'focus', id, unminimize }),
    minimize: (id, unmin) => dispatch({ type: 'minimize', id, unmin }),
    toggleMax: (id) => dispatch({ type: 'toggleMax', id }),
    setRect: (id, rect) => dispatch({ type: 'setRect', id, rect }),
    snap: (id, zone) => dispatch({ type: 'snapWin', id, zone }),
    restore: (id) => dispatch({ type: 'restoreWin', id }),
    install: (appId) => dispatch({ type: 'install', appId }),
    uninstall: (appId) => dispatch({ type: 'uninstall', appId }),
    setTheme: (patch) => dispatch({ type: 'setTheme', patch }),
    setThemeMode: (mode) => dispatch({ type: 'setThemeMode', mode }),
    themeSave: (theme) => dispatch({ type: 'themeSave', theme }),
    themeDelete: (id) => dispatch({ type: 'themeDelete', id }),
    wpSave: (spec) => dispatch({ type: 'wpSave', spec }),
    wpDelete: (id) => dispatch({ type: 'wpDelete', id }),
    setPersona: (id) => dispatch({ type: 'setPersona', id }),
    setUi: (patch) => dispatch({ type: 'setUi', patch }),
    addEvent: (date, text) => dispatch({ type: 'addEvent', date, text }),
    removeEvent: (date, index) => dispatch({ type: 'removeEvent', date, index }),
    setOrder: (order) => dispatch({ type: 'setOrder', order }),
    sortDesktop: () => dispatch({ type: 'sortDesktop' }),
    setActiveScreen: (id) => dispatch({ type: 'setActiveScreen', id }),
    addScreen: () => dispatch({ type: 'addScreen' }),
    removeScreen: (id) => dispatch({ type: 'removeScreen', id }),
    notify: (notif) => dispatch({ type: 'notify', notif }),
    clearNotifications: () => dispatch({ type: 'clearNotifications' }),
    removeNotification: (id) => dispatch({ type: 'removeNotification', id }),
    setVolume: (patch) => dispatch({ type: 'setVolume', patch }),
    setSaver: (patch) => dispatch({ type: 'setSaver', patch }),
    setWidgets: (patch) => dispatch({ type: 'setWidgets', patch }),
    setTaskbar: (patch) => dispatch({ type: 'setTaskbar', patch }),
    setDesktop: (patch) => dispatch({ type: 'setDesktop', patch }),
    resetLook: () => dispatch({ type: 'resetLook' }),
    setUiMode: (mode) => dispatch({ type: 'setUiMode', mode }),
    addUserApp: (app) => dispatch({ type: 'addUserApp', app }),
    updateUserApp: (app) => dispatch({ type: 'updateUserApp', app }),
    removeUserApp: (appId) => dispatch({ type: 'removeUserApp', appId }),
    addGroup: (group) => dispatch({ type: 'addGroup', group }),
    renameGroup: (id, name) => dispatch({ type: 'renameGroup', id, name }),
    removeGroup: (id) => dispatch({ type: 'removeGroup', id }),
    groupAdd: (id, appId) => dispatch({ type: 'groupAdd', id, appId }),
    groupRemove: (id, appId) => dispatch({ type: 'groupRemove', id, appId }),
    isDefault: (appId) => DEFAULT_APPS.some((a) => a.id === appId),
    isCustom: (appId) => state.userApps.some((a) => a.id === appId),
  }), [apps, state.userApps, closeWindow, registerCloseGuard]);

  /* -- mobile detection (auto mode follows device; explicit mode wins) -- */
  useEffect(() => {
    const apply = () => dispatch({ type: 'setMobile', mobile: state.uiMode === 'mobile' || (state.uiMode === 'auto' && autoMobile()) });
    const pointerMedia = window.matchMedia?.('(pointer: coarse)');
    apply();
    const removeResize = subscribe(window, 'resize', apply);
    const removePointer = subscribe(pointerMedia, 'change', apply);
    return () => {
      removeResize();
      removePointer();
    };
  }, [state.uiMode]);

  /* System appearance is runtime input. The saved theme keeps its palette
     family and preference; only the rendered paired preset follows the OS. */
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!media) return undefined;
    const apply = () => dispatch({ type: 'systemColorScheme', dark: media.matches });
    apply();
    return subscribe(media, 'change', apply);
  }, []);

  /* -- theme + wallpaper to CSS -- */
  useEffect(() => {
    // user themes resolve from their draft fields; presets pass through;
    // unknown ids fall back to Midnight (never render from a missing theme)
    const dark = state.theme.mode === 'system' ? state.systemDark : state.theme.mode === 'dark';
    const p = resolveTheme(presetForColorScheme(state.theme.preset, dark), state.userThemes);
    const root = document.documentElement.style;
    root.setProperty('--text', p.text);
    root.setProperty('--text-dim', p.dim);
    root.setProperty('--chrome', withAlpha(p.chrome, state.ui.transparency ?? 1));
    root.setProperty('--chrome-line', p.line);
    root.setProperty('--paper', p.paper);
    root.setProperty('--danger', p.danger);
    root.setProperty('--win-focus', p.focus);
    root.setProperty('--accent', state.theme.accent);
    // The preset bg stays on <body> as the base; an active wallpaper renders
    // in the #wallpaper layer (see App.jsx) so filters (blur/brightness/
    // saturation) can be applied to it — backgrounds can't take CSS filters.
    document.body.style.background = p.bg;
    // browser UI follows the paper, whichever theme (or custom theme) chose it
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content', luminance(p.paper) > 0.35 ? '#eef2f8' : '#0b0e14',
    );
  }, [state.theme, state.systemDark, state.ui.transparency, state.userThemes]);

  /* -- granular interface: scale, animations, radius/blur overrides -- */
  useEffect(() => {
    document.documentElement.style.fontSize = `${Math.round(16 * (state.ui.scale || 1))}px`;
    document.body.toggleAttribute('data-anim-off', state.ui.anim === false);
    // Overrides beat persona defaults; '' = follow the persona.
    if (state.ui.radius) document.body.style.setProperty('--radius', state.ui.radius);
    else document.body.style.removeProperty('--radius');
    if (state.ui.blur !== '' && state.ui.blur != null) document.body.style.setProperty('--chrome-blur', `${state.ui.blur}px`);
    else document.body.style.removeProperty('--chrome-blur');
    // Chrome knobs (3.1): empty string = persona default, so the attribute
    // carries "" and no [data-*="value"] CSS rule can match it.
    document.body.dataset.tbside = state.ui.tbSide || '';
    document.body.dataset.titlealign = state.ui.titleAlign || '';
    document.body.dataset.font = state.ui.font || '';
    document.body.dataset.shadow = state.ui.shadow || '';
  }, [state.ui]);

  /* -- taskbar layout to body attrs (position / autohide) -- */
  useEffect(() => {
    document.body.dataset.persona = state.persona;
    document.body.dataset.tb = state.taskbar.position;
    document.body.toggleAttribute('data-tb-autohide', !!state.taskbar.autohide);
    document.body.dataset.tbAlign = state.taskbar.align || 'left';
    document.body.dataset.tbIco = state.taskbar.iconSize || 'md';
    document.body.toggleAttribute('data-icons', false);
    document.body.dataset.icons = state.desktop.iconSize;
    document.body.dataset.deskGap = state.desktop.gap || 'normal';
    document.body.dataset.mode = state.mobile ? 'mobile' : 'desktop';
  }, [state.persona, state.taskbar.position, state.taskbar.autohide, state.taskbar.align, state.taskbar.iconSize, state.desktop.iconSize, state.desktop.gap, state.mobile]);

  /* -- volume broadcast: apps opt in by listening for the event -- */
  useEffect(() => {
    document.dispatchEvent(new CustomEvent('webos:volume', { detail: state.volume }));
  }, [state.volume]);

  /* -- notifications: any app (or the shell) can dispatch `webos:notify`
     with { title, body?, appId? }; the OSProvider stores them. -- */
  useEffect(() => {
    const h = (e) => dispatch({ type: 'notify', notif: e.detail || {} });
    document.addEventListener('webos:notify', h);
    return () => document.removeEventListener('webos:notify', h);
  }, []);

  const value = useMemo(() => ({ ...state, ...api }), [state, api]);
  return <OSCtx.Provider value={value}>{children}</OSCtx.Provider>;
}

export function useOS() {
  return useContext(OSCtx);
}
