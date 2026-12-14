// Liquid Glass LG1 contract (docs/planning/webos-apps/LIQUID-GLASS.md §4):
// the mac persona opts into the glass material via tokens, the shared
// backdrop chains consume them, Reduce Transparency flattens the surfaces,
// and every theme's chrome fill keeps the ≥0.55 legibility floor.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { THEME_PRESETS } from '../src/os/state.jsx';

// happy-dom rewrites import.meta.url to http:// — resolve from the vitest root
const css = readFileSync(resolve(process.cwd(), 'src/styles.css'), 'utf8');

const personaBlock = (id) => css.match(new RegExp(`\\[data-persona="${id}"\\]\\)\\s*\\{([^}]*)\\}`))?.[1] ?? '';

describe('macOS Liquid Glass tokens', () => {
  it('declares saturation and rim tokens for macOS only', () => {
    for (const token of ['--glass-sat', '--glass-rim-hi', '--glass-rim-lo']) {
      expect(personaBlock('mac')).toContain(token);
      expect(personaBlock('win')).not.toContain(token);
    }
  });

  it('other personas stay untouched by the material', () => {
    for (const id of ['linux', 'kde', 'android', 'chromeos', 'tui']) {
      expect(personaBlock(id), id).not.toContain('--glass-sat');
    }
  });

  it('the shared chrome chains consume saturate(var(--glass-sat))', () => {
    const chains = css.match(/backdrop-filter:[^;]+;/g) ?? [];
    expect(chains.length).toBeGreaterThan(4);
    // every chrome-blur chain carries the saturate pass (default 1 = inert
    // for personas without the tokens); `.blocked`'s 4px panel frost is a
    // deliberate non-glass exception
    for (const chain of chains) {
      if (chain.includes('--chrome-blur')) {
        expect(chain).toMatch(/saturate\(var\(--glass-sat, 1\)\)/);
      }
    }
    expect(chains.some((c) => c.includes('blur(4px)'))).toBe(true);
  });

  it('specular rims target macOS chrome only', () => {
    expect(css).toMatch(/body\[data-persona="mac"\] #taskbar, body\[data-persona="mac"\] #start-menu/);
    expect(css).not.toMatch(/body\[data-persona="tui"\][^{]*--glass-rim/);
  });

  it('keeps Windows long-lived surfaces solid and Acrylic on flyouts', () => {
    expect(personaBlock('win')).toContain('--chrome-blur: 0px');
    expect(css).toMatch(/body\[data-persona="win"\] #start-menu, body\[data-persona="win"\] \.ctx-menu/);
  });
});

describe('desktop-specific theme signatures', () => {
  it('keeps KDE Plasma distinct from the keyboard-first Omarchy skin', () => {
    expect(css).toMatch(/:where\(body\[data-persona="kde"\]\) \.win\.focused/);
    expect(css).not.toMatch(/body\[data-persona="kde"\][^{]*font-family:\s*ui-monospace/);
    expect(css).toMatch(/body\[data-persona="tui"\]\s*\{\s*font-family:\s*ui-monospace/);
  });

  it('defines ChromeOS shelf and launcher styling', () => {
    expect(css).toMatch(/body\[data-persona="chromeos"\] #taskbar/);
    expect(css).toMatch(/:where\(body\[data-persona="chromeos"\]\) \.win\.focused/);
  });
});

describe('Reduce Transparency fallback', () => {
  it('flattens the glass surfaces and switches off the frost', () => {
    const mq = css.match(/@media \(prefers-reduced-transparency: reduce\)\s*\{([\s\S]*?)\n\}/);
    expect(mq, 'media query exists').toBeTruthy();
    expect(mq[1]).toContain('backdrop-filter: none');
    // triple-stack of the theme chrome — the polarity-correct way to go opaque
    expect(mq[1].match(/linear-gradient\(var\(--chrome\), var\(--chrome\)\)/g)).toHaveLength(3);
  });
});

describe('regular-glass legibility floor (LIQUID-GLASS.md §4.1)', () => {
  it('every theme chrome fill is at least 0.55 opaque', () => {
    for (const [key, t] of Object.entries(THEME_PRESETS)) {
      const a = Number(t.chrome.match(/rgba\(\d+,\s*\d+,\s*\d+,\s*([\d.]+)\)/)?.[1]);
      expect(a, `${key} chrome alpha`).toBeGreaterThanOrEqual(0.55);
    }
  });
});
