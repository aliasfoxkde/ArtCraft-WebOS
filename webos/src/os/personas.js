/* OS personas — one data record per reference desktop. The persona id lands
   on <body data-persona> and drives skin + chrome via CSS (see the persona
   block in styles.css); switching also applies the persona's defaults
   (theme preset, accent, taskbar side). Anything the user customizes
   afterwards simply wins until they re-apply a persona. Deep per-OS features
   (dock magnification physics, GNOME workspaces) are out of scope — visual
   and behavioral essence only. */
export const PERSONAS = [
  { id: 'win', label: 'Windows 11', tagline: 'Fluent surfaces, centered taskbar, snap layouts', preset: 'windows-11', accent: '#0067c0', taskbar: 'bottom', align: 'center' },
  { id: 'mac', label: 'macOS', tagline: 'Menu bar, traffic lights, floating Dock', preset: 'macos-tahoe', accent: '#0066cc', taskbar: 'bottom', align: 'center' },
  { id: 'linux', label: 'GNOME', tagline: 'Adwaita palette, calm header bars, top panel', preset: 'adwaita', accent: '#3584e4', taskbar: 'top', align: 'left' },
  { id: 'kde', label: 'KDE Plasma', tagline: 'Breeze palette, configurable panel, clear focus', preset: 'breeze', accent: '#3daee9', taskbar: 'bottom', align: 'left' },
  { id: 'android', label: 'Android', tagline: 'Material 3 colors and adaptive navigation', preset: 'material-you', accent: '#6750a4', taskbar: 'bottom', align: 'center' },
  { id: 'chromeos', label: 'ChromeOS', tagline: 'Shelf, app launcher, browser-first workspace', preset: 'chromeos', accent: '#0b57d0', taskbar: 'bottom', align: 'center' },
  { id: 'tui', label: 'Omarchy', tagline: 'Hyprland workflow, Tokyo Night palette, keyboard focus', preset: 'omarchy', accent: '#7aa2f7', taskbar: 'top', align: 'left' },
];

const LEGACY_PERSONA_IDS = { bsd: 'kde' };

export const personaOf = (id) => PERSONAS.find((p) => p.id === (LEGACY_PERSONA_IDS[id] || id)) || PERSONAS[0];
