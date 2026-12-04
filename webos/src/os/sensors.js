/* Device status surfaces for the mobile status bar: battery, network, clock.
   Every reader is honest — when a browser doesn't expose the API we surface
   null/undefined and the UI shows '—', never a fabricated value. */
import { useEffect, useState } from 'react';

/** One-shot battery snapshot. navigator.getBattery() is a non-standard API;
    on browsers without it (and when it rejects) the caller renders '—'. */
export function useBattery() {
  const [battery, setBattery] = useState(null); // { level, charging, idle } | null
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.getBattery) return undefined;
    let cancelled = false;
    let batteryObj = null;
    const refresh = () => {
      if (cancelled || !batteryObj) return;
      setBattery({
        level: typeof batteryObj.level === 'number' ? batteryObj.level : null,
        charging: !!batteryObj.charging,
        idle: typeof batteryObj.chargingTime === 'number' && batteryObj.chargingTime > 0 ? batteryObj.chargingTime : null,
      });
    };
    navigator.getBattery()
      .then((b) => {
        if (cancelled) return;
        batteryObj = b;
        refresh();
        b.addEventListener?.('levelchange', refresh);
        b.addEventListener?.('chargingchange', refresh);
      })
      .catch(() => { if (!cancelled) setBattery(null); });
    return () => {
      cancelled = true;
      try { batteryObj?.removeEventListener?.('levelchange', refresh); } catch { /* noop */ }
      try { batteryObj?.removeEventListener?.('chargingchange', refresh); } catch { /* noop */ }
    };
  }, []);
  return battery;
}

/** Live network view — navigator.connection (Network Information API) with
    honest '—' fallbacks. Returns { online, effectiveType, downlink, rtt, saveData }. */
export function useNetwork() {
  const read = () => {
    const net = (typeof navigator !== 'undefined' && navigator.connection) || {};
    return {
      online: typeof navigator !== 'undefined' ? !!navigator.onLine : null,
      effectiveType: net.effectiveType || null,
      downlink: typeof net.downlink === 'number' ? net.downlink : null,
      rtt: typeof net.rtt === 'number' ? net.rtt : null,
      saveData: !!net.saveData,
    };
  };
  const [net, setNet] = useState(read);
  useEffect(() => {
    const apply = () => setNet(read());
    const handle = () => setNet(read());
    window.addEventListener('online', handle);
    window.addEventListener('offline', handle);
    const netApi = navigator.connection;
    netApi?.addEventListener?.('change', handle);
    // Poll while the connection is unknown so the clock/indicator stays fresh.
    const t = setInterval(apply, 5000);
    return () => {
      window.removeEventListener('online', handle);
      window.removeEventListener('offline', handle);
      netApi?.removeEventListener?.('change', handle);
      clearInterval(t);
    };
  }, []);
  return net;
}

/** A ticking clock (default 1s). Returns a Date, or null when unavailable. */
export function useClock(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

/** Is the WebOS running inside a PWA (installed / standalone display mode)?
    False when running as a normal browser tab. */
export function useStandalone() {
  const [standalone, setStandalone] = useState(() => {
    if (typeof window === 'undefined') return false;
    const mq = window.matchMedia?.('(display-mode: standalone)');
    const navStandalone = window.navigator?.standalone === true; // iOS Safari
    return !!(mq?.matches || navStandalone);
  });
  useEffect(() => {
    const mq = window.matchMedia?.('(display-mode: standalone)');
    const navStandalone = typeof window !== 'undefined'
      && window.navigator?.standalone === true; // iOS Safari
    const onChange = () => setStandalone(!!(mq?.matches || navStandalone));
    mq?.addEventListener?.('change', onChange);
    return () => mq?.removeEventListener?.('change', onChange);
  }, []);
  return standalone;
}
