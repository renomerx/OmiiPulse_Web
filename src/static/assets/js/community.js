/**
 * Optional, engagement-gated Telegram-first community invitation bottom sheet.
 *
 * Rules:
 * - Never renders immediately on initial load.
 * - Triggers only after 15s of active browsing OR 40% scroll depth.
 * - Suppressed during APK downloads, form interaction, or within the 7-day
 *   dismissal cooldown (localStorage with safe in-memory fallback).
 * - Non-blocking bottom sheet with Escape support and focus restoration.
 */

export const COMMUNITY_STORAGE_KEY = 'omiipulse_community_dismissed_at';
export const COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
export const ACTIVE_DELAY_MS = 15 * 1000; // 15 seconds
export const SCROLL_THRESHOLD = 0.4; // 40% scroll depth

let memoryDismissed = false;

export function isCooldownActive(nowMs = Date.now(), storage = getSafeStorage()) {
  if (memoryDismissed) return true;
  if (!storage) return false;
  try {
    const raw = storage.getItem(COMMUNITY_STORAGE_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    if (!Number.isFinite(ts) || ts <= 0) return false;
    return nowMs - ts < COOLDOWN_MS;
  } catch {
    return false;
  }
}

export function recordDismissal(nowMs = Date.now(), storage = getSafeStorage()) {
  memoryDismissed = true;
  if (!storage) return;
  try {
    storage.setItem(COMMUNITY_STORAGE_KEY, String(nowMs));
  } catch {
    // Gracefully ignore disabled/quota-exceeded storage
  }
}

function getSafeStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

function isFormActive() {
  const active = document.activeElement;
  if (!active) return false;
  const tag = active.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

export function initCommunityInvite() {
  const sheet = document.querySelector('[data-community-sheet]');
  if (!sheet) return;
  if (isCooldownActive()) return;

  let shown = false;
  let suppressed = false;
  let timerId = null;
  let lastFocused = null;
  let dirtyForm = false;

  const clearTriggerListeners = () => {
    if (timerId) {
      window.clearTimeout(timerId);
      timerId = null;
    }
    window.removeEventListener('scroll', onScroll);
  };

  const dismiss = (persist = true) => {
    if (!shown) {
      suppressed = true;
      clearTriggerListeners();
      return;
    }
    sheet.classList.remove('is-visible');
    sheet.hidden = true;
    shown = false;
    if (persist) recordDismissal();
    clearTriggerListeners();
    if (lastFocused && typeof lastFocused.focus === 'function') {
      try { lastFocused.focus(); } catch { /* ignore */ }
    }
  };

  const show = () => {
    if (shown || suppressed || isCooldownActive() || isFormActive() || dirtyForm) return;
    if (document.body.classList.contains('menu-open')) return;
    lastFocused = document.activeElement;
    sheet.hidden = false;
    // Next frame triggers transform transition without causing layout shift
    window.requestAnimationFrame(() => {
      sheet.classList.add('is-visible');
    });
    shown = true;
    clearTriggerListeners();
  };

  const onScroll = () => {
    if (shown || suppressed) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight <= 0) return;
    if (window.scrollY / docHeight >= SCROLL_THRESHOLD) {
      show();
    }
  };

  // Suppress during downloads so the sheet never interrupts APK acquisition
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-release-href], [data-center-download], a[href$=".apk"]')) {
      suppressed = true;
      clearTriggerListeners();
      if (shown) dismiss(false);
    }
  });

  // Track form editing so the sheet never appears during form completion
  document.addEventListener('input', (e) => {
    if (e.target.closest('form')) {
      dirtyForm = true;
      suppressed = true;
      clearTriggerListeners();
    }
  });

  sheet.querySelector('[data-community-dismiss]')?.addEventListener('click', () => dismiss(true));
  sheet.querySelectorAll('[data-community-cta]').forEach((cta) => {
    cta.addEventListener('click', () => {
      recordDismissal();
      clearTriggerListeners();
      sheet.classList.remove('is-visible');
      sheet.hidden = true;
      shown = false;
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && shown) {
      dismiss(true);
    }
  });

  // Trigger after 15s active browsing OR 40% scroll depth
  timerId = window.setTimeout(show, ACTIVE_DELAY_MS);
  window.addEventListener('scroll', onScroll, { passive: true });
}
