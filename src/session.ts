import { invoke } from '@tauri-apps/api/core';

function isMobile() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function expired(lastActivity: number, now: number, minutes: number) {
  return now < lastActivity || (minutes > 0 && now - lastActivity >= minutes * 60_000);
}

// Never treat the first input after resume as activity in an expired session.
export function watchSession(minutes: number, lock: () => void) {
  let lastActivity = Date.now();
  let lastTick = lastActivity;
  const mobile = isMobile();
  const check = () => {
    const now = Date.now();
    if (expired(lastActivity, now, minutes) || now - lastTick >= 20_000 || (mobile && document.hidden)) {
      lock();
      return false;
    }
    lastTick = now;
    return true;
  };
  const touch = () => { if (check()) lastActivity = Date.now(); };
  const timer = setInterval(check, 2000);
  const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'];
  for (const event of events) window.addEventListener(event, touch, { passive: true });
  window.addEventListener('focus', check);
  window.addEventListener('pagehide', lock);
  document.addEventListener('visibilitychange', check);
  return () => {
    clearInterval(timer);
    for (const event of events) window.removeEventListener(event, touch);
    window.removeEventListener('focus', check);
    window.removeEventListener('pagehide', lock);
    document.removeEventListener('visibilitychange', check);
  };
}

type BridgeInfo = { port: number; token: string; sessionId: string };

export function openSession(ready: (info: BridgeInfo) => void, lock: () => void) {
  if (!('__TAURI_INTERNALS__' in window) || isMobile()) return;
  const sessionId = crypto.randomUUID();
  let closed = false;
  let timer: ReturnType<typeof setInterval> | undefined;
  const clear = () => invoke('clear_bridge_vault', { sessionId }).catch(() => {});
  void invoke<BridgeInfo>('get_bridge_info', { sessionId }).then(info => {
    if (closed) return clear();
    ready({ ...info, sessionId });
    timer = setInterval(async () => {
      const live = await invoke<boolean>('heartbeat', { sessionId }).catch(() => false);
      if (!live && !closed) lock();
    }, 5000);
  }).catch(() => { if (!closed) lock(); });
  return () => {
    closed = true;
    clearInterval(timer);
    void clear();
  };
}

let clipboardTimer: ReturnType<typeof setTimeout> | undefined;
export async function copySecret(value: string) {
  await navigator.clipboard.writeText(value);
  clearTimeout(clipboardTimer);
  clipboardTimer = setTimeout(async () => {
    try {
      if (await navigator.clipboard.readText() === value) await navigator.clipboard.writeText('');
    } catch {
      // Reading the clipboard may require foreground access.
    }
  }, 30_000);
}
