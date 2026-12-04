/* Edge swipes — the gesture layer for the mobile/Android-style shell.
   One document-level pointerdown → pointerup pair recognizes:
   - top edge swipe down  → top drawer (quick settings)
   - bottom edge swipe up → bottom drawer (quick apps)
   - left edge swipe right → left drawer (notes & AI)
   - right edge swipe left → right drawer (discover)
   - open-area horizontal swipe → switch screen (desktop + mobile, Android-style)

   Gestures are inert when a window/icon is dragging, an overlay is open, or
   the pointer lands on an interactive shell control (taskbar, status bar,
   mobile nav, drawers, the screensaver, the welcome screen). */
import { useEffect } from 'react';

const EDGE = 28;          // px from the viewport edge that owns the gesture
const THR = 70;           // px of movement before a gesture fires

export default function useEdgeSwipes({
  enabled,
  overlayOpen,
  onEdge,              // (edge) => void — 'top' | 'bottom' | 'left' | 'right'
  onScreenSwipe,       // (dir) => void — 'next' | 'prev'
}) {
  useEffect(() => {
    if (!enabled || overlayOpen) return undefined;

    let start = null;
    const isShellTarget = (el) => {
      if (!el) return true;
      return !!el.closest?.('#taskbar, .mn, .sb, #drawer, .drawer-panel, #screensaver, #welcome-overlay, .icon-grid, .win, #start-menu, #task-apps, #mobile-drawer');
    };

    const down = (e) => {
      if (e.button !== 0) return;
      if (isShellTarget(e.target)) return;
      start = { x: e.clientX, y: e.clientY, w: window.innerWidth, h: window.innerHeight };
    };

    const up = (e) => {
      if (!start) return;
      const { x: sx, y: sy, w: sw, h: sh } = start;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      const domX = Math.abs(dx) > Math.abs(dy);
      const edge =
        sy <= EDGE ? 'top' :
        sy >= sh - EDGE ? 'bottom' :
        sx <= EDGE ? 'left' :
        sx >= sw - EDGE ? 'right' : null;
      const startedInEdge = !!edge;
      start = null;

      if (!startedInEdge) {
        // open-area horizontal swipe → switch screens
        if (domX && Math.abs(dx) >= THR) onScreenSwipe?.(dx < 0 ? 'next' : 'prev');
        return;
      }
      // edge swipe: axis-dominant + threshold
      const fire =
        (edge === 'top' && !domX && dy > THR) ||   // down
        (edge === 'bottom' && !domX && dy < -THR) || // up
        (edge === 'left' && domX && dx > THR) ||     // right
        (edge === 'right' && domX && dx < -THR);     // left
      if (fire) onEdge?.(edge);
    };

    document.addEventListener('pointerdown', down, true);
    document.addEventListener('pointerup', up, true);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('pointerup', up, true);
    };
  }, [enabled, overlayOpen, onEdge, onScreenSwipe]);
}
