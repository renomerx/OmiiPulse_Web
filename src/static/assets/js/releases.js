/**
 * Client-side progressive release hydration, channel switching,
 * device-aware UX, SHA-256 copy, Web Share API, and release history.
 *
 * Guarantees:
 * - Event listeners are bound exactly once (no duplicate listeners on refresh).
 * - User-selected channel tab is preserved across refreshes.
 * - Concurrent refresh races are prevented via monotonic request sequence IDs.
 * - Stale download links, checksums, and history items are cleared when
 *   releases disappear or become invalid/unavailable.
 */

const ALLOWED_APK_PREFIX = 'https://github.com/renomerx/omiipulse-releases/releases/download/';
const REFRESH_COOLDOWN_MS = 15 * 1000;
const HISTORY_PAGE_SIZE = 3;

let globalListenersBound = false;
let requestSeq = 0;

export function isSafeApkUrl(url) {
  if (typeof url !== 'string' || !url.startsWith(ALLOWED_APK_PREFIX) || !url.endsWith('.apk')) return false;
  if (url.includes('?') || url.includes('#') || url.includes('..') || url.includes('%')) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.hostname === 'github.com';
  } catch {
    return false;
  }
}

function detectPlatform() {
  const ua = navigator.userAgent || '';
  const platform = navigator.userAgentData?.platform || navigator.platform || '';
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/i.test(ua) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Win/i.test(platform) || /Windows/i.test(ua)) return 'windows';
  if (/Mac/i.test(platform) || /Macintosh/i.test(ua)) return 'macos';
  if (/Linux/i.test(platform) || /Linux/i.test(ua)) return 'linux';
  return 'desktop';
}

function renderSafeNotesInto(container, notesText) {
  if (!container) return;
  container.textContent = '';
  const clean = String(notesText || '')
    .replace(/\r\n?/g, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/\b(?:javascript|vbscript|data):/gi, '')
    .trim();
  if (!clean) {
    const p = document.createElement('p');
    p.className = 'release-notes-para';
    p.textContent = 'No detailed changelog was provided for this build.';
    container.appendChild(p);
    return;
  }

  const lines = clean.split('\n');
  let ul = null;
  const flushList = () => {
    if (ul) {
      container.appendChild(ul);
      ul = null;
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushList();
      continue;
    }
    if (/^#{1,4}\s+/.test(line)) {
      flushList();
      const h = document.createElement('h4');
      h.className = 'text-sm font-bold text-white mt-3 mb-1';
      h.textContent = line.replace(/^#{1,4}\s+/, '');
      container.appendChild(h);
    } else if (/^[-*•]\s+/.test(line)) {
      if (!ul) {
        ul = document.createElement('ul');
        ul.className = 'release-notes-list';
      }
      const li = document.createElement('li');
      li.textContent = line.replace(/^[-*•]\s+/, '');
      ul.appendChild(li);
    } else {
      flushList();
      const p = document.createElement('p');
      p.className = 'release-notes-para';
      p.textContent = line;
      container.appendChild(p);
    }
  }
  flushList();
}

function announce(message) {
  const live = document.querySelector('[data-release-live]');
  if (live) live.textContent = message;
}

export function updateGlobalReleaseBindings(snapshot) {
  const primary = snapshot?.primary;
  const valid = Boolean(primary && isSafeApkUrl(primary.apkUrl));

  if (!valid) {
    // Clear stale release links and badges when no valid active release exists
    const state = snapshot?.availabilityState || 'unavailable';
    const fallbackLabel = state === 'not_published'
      ? 'No Active Release'
      : (state === 'invalid_manifest' ? 'Verification Failed' : 'Check Release Center');

    document.querySelectorAll('[data-release-field]').forEach((el) => {
      const key = el.getAttribute('data-release-field');
      if (key === 'versionTag' || key === 'version' || key === 'versionCode') el.textContent = '—';
      else if (key === 'fileName') el.textContent = 'No verified APK currently active';
      else if (key === 'formattedSize' || key === 'formattedDate') el.textContent = '—';
      else if (key === 'channelLabel') el.textContent = fallbackLabel;
      else if (key === 'badgeText') el.textContent = fallbackLabel;
      else if (key === 'topbarText') el.textContent = `OmiiPulse Official Android Distribution — ${fallbackLabel}`;
      else if (key === 'ctaLabel' || key === 'ctaShortLabel') el.textContent = 'Open Release Center';
      else if (key === 'stickySubLabel') el.textContent = fallbackLabel;
    });

    document.querySelectorAll('[data-release-href="primary"]').forEach((el) => {
      el.setAttribute('href', '/download/');
      el.removeAttribute('target');
      el.removeAttribute('rel');
    });
    return;
  }

  const badgeText = primary.isPrerelease
    ? `${primary.versionTag} Beta`
    : `${primary.versionTag} Stable`;

  const topbarText = primary.isPrerelease
    ? `OmiiPulse Android ${primary.versionTag} (Beta / Early Access) — Direct Verified APK`
    : `OmiiPulse Android ${primary.versionTag} (Stable) — Direct Verified APK`;

  document.querySelectorAll('[data-release-field]').forEach((el) => {
    const key = el.getAttribute('data-release-field');
    if (key === 'versionTag') el.textContent = primary.versionTag;
    else if (key === 'version') el.textContent = primary.version;
    else if (key === 'versionCode') el.textContent = String(primary.versionCode);
    else if (key === 'fileName') el.textContent = primary.fileName;
    else if (key === 'formattedSize') el.textContent = primary.formattedSize;
    else if (key === 'formattedDate') el.textContent = primary.formattedDate;
    else if (key === 'channelLabel') el.textContent = primary.channelLabel;
    else if (key === 'badgeText') el.textContent = badgeText;
    else if (key === 'topbarText') el.textContent = topbarText;
    else if (key === 'ctaLabel') el.textContent = `Download APK (${primary.versionTag})`;
    else if (key === 'ctaShortLabel') el.textContent = `Download APK ${primary.versionTag}`;
    else if (key === 'stickySubLabel') el.textContent = `${primary.versionTag} • ${primary.isPrerelease ? 'Beta APK' : 'Stable APK'} • ${primary.formattedSize}`;
  });

  document.querySelectorAll('[data-release-href="primary"]').forEach((el) => {
    el.setAttribute('href', primary.apkUrl);
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener noreferrer');
  });
}

function initDeviceAwareUX() {
  const banner = document.querySelector('[data-device-banner]');
  if (!banner) return;

  const platform = detectPlatform();
  const titleEl = banner.querySelector('[data-device-title]');
  const descEl = banner.querySelector('[data-device-desc]');
  const qrCard = document.querySelector('[data-qr-transfer]');

  if (platform === 'android') {
    banner.dataset.device = 'android';
    if (titleEl) titleEl.textContent = 'Android Device Detected — Ready to Install';
    if (descEl) descEl.textContent = 'Tap Download APK below to fetch the verified package directly from GitHub Releases, then follow the 5-step Android install guide.';
    if (qrCard) qrCard.hidden = true;
  } else if (platform === 'ios') {
    banner.dataset.device = 'ios';
    if (titleEl) titleEl.textContent = 'iPhone / iPad Detected — Android APK Not Supported on iOS';
    if (descEl) descEl.textContent = 'OmiiPulse is currently an Android application (.apk) and cannot be installed natively on iOS or iPadOS. Share or open omiipulse.netlify.app/download/ on an Android phone.';
    if (qrCard) qrCard.hidden = false;
  } else {
    banner.dataset.device = 'desktop';
    if (titleEl) titleEl.textContent = 'Viewing on Desktop — Transfer to Your Android Phone';
    if (descEl) descEl.textContent = 'Android APK files cannot run natively on Windows, macOS, or Linux. Scan the QR code with your Android camera or download the APK to transfer via USB/Drive.';
    if (qrCard) qrCard.hidden = false;
  }
}

export function createDownloadCenterController(center, initialSnapshot = null) {
  if (!center) return null;

  let snapshot = initialSnapshot;
  let userSelectedChannel = null;
  let activeChannel = snapshot?.primaryChannel || 'beta';
  let historyItems = [];
  let historyVisibleCount = HISTORY_PAGE_SIZE;
  let lastRefreshAt = 0;

  const tabs = [...center.querySelectorAll('[data-channel-tab]')];
  const statusBanner = center.querySelector('[data-channel-status-banner]');
  const cardBody = center.querySelector('[data-release-card-body]');
  const unavailableBox = center.querySelector('[data-release-unavailable]');
  const unavailableTitle = center.querySelector('[data-unavailable-title]');
  const unavailableDesc = center.querySelector('[data-unavailable-desc]');
  const notesBox = center.querySelector('[data-release-notes]');
  const historyList = document.querySelector('[data-history-list]');
  const historyMoreBtn = document.querySelector('[data-history-more]');
  const refreshBtn = center.querySelector('[data-refresh-releases]');

  function updateTabPills() {
    tabs.forEach((tab) => {
      const ch = tab.getAttribute('data-channel-tab');
      const pill = tab.querySelector('.channel-pill');
      const live = Boolean(snapshot?.channels?.[ch]?.release && isSafeApkUrl(snapshot.channels[ch].release.apkUrl));
      if (pill) {
        pill.classList.toggle('is-live', live);
        pill.textContent = live ? 'Live' : (ch === 'stable' ? 'Not Published' : 'Unavailable');
      }
    });
  }

  function renderChannel(channel, shouldAnnounce = true) {
    activeChannel = channel;
    tabs.forEach((tab) => {
      const isSelected = tab.getAttribute('data-channel-tab') === channel;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
    });

    const channelState = snapshot?.channels?.[channel];
    const rel = channelState?.release;

    if (!rel || !isSafeApkUrl(rel.apkUrl)) {
      if (cardBody) cardBody.hidden = true;
      if (unavailableBox) unavailableBox.hidden = false;

      // Clear stale download href & checksum
      const downloadBtn = center.querySelector('[data-center-download]');
      if (downloadBtn) {
        downloadBtn.setAttribute('href', '/download/');
        downloadBtn.removeAttribute('target');
        downloadBtn.removeAttribute('rel');
      }
      const copyShaBtn = center.querySelector('[data-copy-sha256]');
      if (copyShaBtn) copyShaBtn.setAttribute('data-copy-value', '');

      const st = channelState?.status || 'not_published';
      if (st === 'not_published') {
        if (unavailableTitle) unavailableTitle.textContent = channel === 'stable' ? 'Stable Channel Not Yet Published' : 'Beta Channel Unavailable';
        if (unavailableDesc) {
          unavailableDesc.textContent = channel === 'stable'
            ? 'No Stable manifest has been activated yet in renomerx/omiipulse-releases. Switch to the Beta / Early Access tab to download the verified beta release.'
            : 'No active Beta manifest is currently published.';
        }
      } else if (st === 'rate_limited') {
        if (unavailableTitle) unavailableTitle.textContent = 'GitHub API Rate Limit Reached';
        if (unavailableDesc) unavailableDesc.textContent = 'Temporary upstream rate limit prevented refreshing this channel. Please retry shortly.';
      } else if (st === 'invalid_manifest') {
        if (unavailableTitle) unavailableTitle.textContent = 'Release Manifest Failed Integrity Check';
        if (unavailableDesc) unavailableDesc.textContent = 'The upstream manifest failed schema, asset cross-check, checksum, or URL validation and was withheld for security.';
      } else {
        if (unavailableTitle) unavailableTitle.textContent = 'Unable to Reach Release Service';
        if (unavailableDesc) unavailableDesc.textContent = 'A temporary connectivity error occurred while checking this channel. Check your connection and try refreshing.';
      }
      if (statusBanner) {
        statusBanner.textContent = unavailableTitle?.textContent || 'Channel unavailable.';
      }
      if (shouldAnnounce) announce(`${channel} channel status: ${unavailableTitle?.textContent || st}`);
      return;
    }

    if (cardBody) cardBody.hidden = false;
    if (unavailableBox) unavailableBox.hidden = true;

    const setField = (attr, val) => {
      const el = center.querySelector(`[data-center-field="${attr}"]`);
      if (el) el.textContent = val;
    };

    setField('channelBadge', rel.channelLabel);
    setField('releaseTitle', `OmiiPulse Android ${rel.versionTag}`);
    setField('version', rel.versionTag);
    setField('versionCode', `Build ${rel.versionCode}`);
    setField('fileName', rel.fileName);
    setField('size', rel.formattedSize);
    setField('publishedAt', rel.formattedDate);
    setField('sha256', rel.sha256);
    setField('downloadBtnText', `Download ${rel.channel === 'beta' ? 'Beta ' : ''}APK (${rel.versionTag})`);

    const downloadBtn = center.querySelector('[data-center-download]');
    if (downloadBtn) {
      downloadBtn.setAttribute('href', rel.apkUrl);
      downloadBtn.setAttribute('target', '_blank');
      downloadBtn.setAttribute('rel', 'noopener noreferrer');
    }

    const ghLink = center.querySelector('[data-center-github]');
    if (ghLink && rel.releasePageUrl) ghLink.setAttribute('href', rel.releasePageUrl);

    const copyShaBtn = center.querySelector('[data-copy-sha256]');
    if (copyShaBtn) copyShaBtn.setAttribute('data-copy-value', rel.sha256);

    if (statusBanner) {
      let msg = rel.channel === 'beta'
        ? 'Beta / Early Access channel active — features may evolve before Stable.'
        : 'Official Stable channel active — recommended for all learners.';
      if (snapshot?.isStale && snapshot?.source === 'fallback-snapshot') {
        msg += ' (Showing last verified build-time snapshot; live refresh pending.)';
      } else if (rel.assetVerification?.status === 'unverified_transient') {
        msg += ' (Asset metadata check temporarily deferred.)';
      }
      statusBanner.textContent = msg;
    }

    renderSafeNotesInto(notesBox, rel.releaseNotes);
    if (shouldAnnounce) announce(`Loaded ${rel.channelLabel} ${rel.versionTag} build ${rel.versionCode}`);
  }

  function drawHistory() {
    if (!historyList) return;
    historyList.textContent = '';

    const validItems = historyItems.filter((item) => item && isSafeApkUrl(item.apkUrl));
    if (!validItems.length) {
      const empty = document.createElement('p');
      empty.className = 'text-sm text-ink-500';
      empty.textContent = snapshot?.historyStatus === 'rate_limited'
        ? 'Release history is temporarily unavailable due to GitHub API rate limiting.'
        : (snapshot?.historyStatus === 'ok'
          ? 'No published release history entries are currently available.'
          : 'Release history loads automatically from GitHub Releases when online.');
      historyList.appendChild(empty);
      if (historyMoreBtn) historyMoreBtn.hidden = true;
      return;
    }

    validItems.slice(0, historyVisibleCount).forEach((item) => {
      const card = document.createElement('article');
      card.className = 'history-item';

      const top = document.createElement('div');
      top.className = 'history-item-top';

      const titleWrap = document.createElement('div');
      const h4 = document.createElement('h4');
      h4.className = 'text-base font-bold text-white m-0';
      h4.textContent = item.name || item.tag;
      const meta = document.createElement('p');
      meta.className = 'text-xs text-ink-300 mt-1 m-0';
      meta.textContent = `${item.fileName} • ${item.formattedSize} • ${item.formattedDate}`;
      titleWrap.append(h4, meta);

      const badges = document.createElement('div');
      badges.className = 'flex flex-wrap gap-2';
      const chBadge = document.createElement('span');
      chBadge.className = item.prerelease ? 'badge badge-amber' : 'badge badge-cyan';
      chBadge.textContent = item.prerelease ? 'Beta / Pre-release' : 'Stable';
      badges.appendChild(chBadge);

      if (item.isHistorical) {
        const histBadge = document.createElement('span');
        histBadge.className = 'badge badge-dark';
        histBadge.textContent = 'Historical Release';
        badges.appendChild(histBadge);
      }

      top.append(titleWrap, badges);

      const actions = document.createElement('div');
      actions.className = 'history-item-actions';
      const dl = document.createElement('a');
      dl.className = 'btn btn-secondary btn-sm';
      dl.href = item.apkUrl;
      dl.target = '_blank';
      dl.rel = 'noopener noreferrer';
      dl.textContent = `Download ${item.tag}`;

      const gh = document.createElement('a');
      gh.className = 'card-link !mt-0';
      gh.href = item.releasePageUrl;
      gh.target = '_blank';
      gh.rel = 'noopener noreferrer';
      gh.textContent = 'View on GitHub';

      actions.append(dl, gh);
      card.append(top, actions);
      historyList.appendChild(card);
    });

    if (historyMoreBtn) {
      historyMoreBtn.hidden = historyVisibleCount >= validItems.length;
    }
  }

  function applySnapshot(nextSnapshot, shouldAnnounce = false) {
    snapshot = nextSnapshot;
    const desiredChannel = userSelectedChannel || snapshot?.primaryChannel || activeChannel;
    historyItems = Array.isArray(snapshot?.history) ? snapshot.history : [];
    historyVisibleCount = HISTORY_PAGE_SIZE;
    updateTabPills();
    renderChannel(desiredChannel, shouldAnnounce);
    drawHistory();
  }

  async function refreshFromApi(isManual = false) {
    const now = Date.now();
    if (isManual && now - lastRefreshAt < REFRESH_COOLDOWN_MS) {
      announce('Release status was just checked. Please wait a few seconds before refreshing again.');
      return;
    }

    const mySeq = ++requestSeq;
    if (isManual && refreshBtn) {
      refreshBtn.disabled = true;
      refreshBtn.textContent = 'Checking…';
      lastRefreshAt = now;
    }

    try {
      const res = await fetch('/api/releases', { headers: { Accept: 'application/json' } });
      if (mySeq !== requestSeq) return; // Stale response superseded by newer request

      if (res.ok) {
        const fresh = await res.json();
        if (mySeq !== requestSeq) return;
        if (fresh && fresh.schemaVersion === 1) {
          updateGlobalReleaseBindings(fresh);
          applySnapshot(fresh, isManual);
        }
        return;
      }

      // Structured authoritative invalid_manifest / not_published responses may
      // arrive with HTTP 503; process them to clear obsolete links and checksums.
      let errorPayload = null;
      try {
        errorPayload = await res.json();
      } catch {
        errorPayload = null;
      }
      if (mySeq !== requestSeq) return;

      if (
        errorPayload
        && errorPayload.schemaVersion === 1
        && (errorPayload.availabilityState === 'invalid_manifest' || errorPayload.availabilityState === 'not_published')
      ) {
        updateGlobalReleaseBindings(errorPayload);
        applySnapshot(errorPayload, true);
        return;
      }

      if (isManual) {
        announce(
          res.status === 429
            ? 'Rate limit reached while checking releases. Please retry shortly.'
            : 'Unable to refresh release metadata right now.'
        );
      }
    } catch {
      if (isManual && mySeq === requestSeq) {
        announce('Offline or network error while refreshing release metadata.');
      }
    } finally {
      if (isManual && refreshBtn && mySeq === requestSeq) {
        refreshBtn.disabled = false;
        refreshBtn.textContent = 'Refresh';
      }
    }
  }

  // Bind all listeners exactly once
  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      const ch = tab.getAttribute('data-channel-tab');
      if (ch === 'stable' || ch === 'beta') {
        userSelectedChannel = ch;
        renderChannel(ch, true);
      }
    });
    tab.addEventListener('keydown', (e) => {
      let nextIdx = idx;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;
      else return;
      e.preventDefault();
      const targetTab = tabs[nextIdx];
      targetTab.focus();
      const ch = targetTab.getAttribute('data-channel-tab');
      if (ch === 'stable' || ch === 'beta') {
        userSelectedChannel = ch;
        renderChannel(ch, true);
      }
    });
  });

  historyMoreBtn?.addEventListener('click', () => {
    historyVisibleCount += HISTORY_PAGE_SIZE;
    drawHistory();
  });

  refreshBtn?.addEventListener('click', () => {
    refreshFromApi(true);
  });

  if (snapshot) {
    applySnapshot(snapshot, false);
  }

  return {
    applySnapshot,
    refreshFromApi,
    getActiveChannel: () => activeChannel,
    getUserSelectedChannel: () => userSelectedChannel,
  };
}

function bindGlobalUtilitiesOnce() {
  if (globalListenersBound) return;
  globalListenersBound = true;

  document.addEventListener('click', async (e) => {
    const copyBtn = e.target.closest('[data-copy-value]');
    if (copyBtn) {
      const val = copyBtn.getAttribute('data-copy-value');
      if (!val) return;
      const statusTarget = copyBtn.getAttribute('data-copy-status');
      const statusEl = statusTarget ? document.querySelector(statusTarget) : null;
      try {
        await navigator.clipboard.writeText(val);
        if (statusEl) statusEl.textContent = 'Copied to clipboard';
        announce('Copied to clipboard');
        setTimeout(() => { if (statusEl) statusEl.textContent = ''; }, 2500);
      } catch {
        if (statusEl) statusEl.textContent = 'Copy manually from above';
      }
      return;
    }

    const shareBtn = e.target.closest('[data-share-native]');
    if (shareBtn) {
      const url = shareBtn.getAttribute('data-share-url') || window.location.href;
      const title = shareBtn.getAttribute('data-share-title') || document.title;
      const text = shareBtn.getAttribute('data-share-text') || 'Download the official OmiiPulse Android app for NEET preparation.';
      const feedback = document.querySelector('[data-share-feedback]');

      if (navigator.share) {
        try {
          await navigator.share({ title, text, url });
          return;
        } catch {
          // User cancelled or Web Share unavailable; fall back to copy
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        announce('Download link copied to clipboard');
        if (feedback) {
          feedback.textContent = 'Link copied!';
          setTimeout(() => { feedback.textContent = ''; }, 2500);
        }
      } catch {
        if (feedback) feedback.textContent = 'Share URL: ' + url;
      }
    }
  });
}

export async function initReleases() {
  initDeviceAwareUX();
  bindGlobalUtilitiesOnce();

  let initialSnapshot = null;
  const embedded = document.getElementById('omiipulse-release-data');
  if (embedded?.textContent) {
    try {
      initialSnapshot = JSON.parse(embedded.textContent);
    } catch {
      initialSnapshot = null;
    }
  }

  const centerEl = document.querySelector('[data-release-center]');
  const controller = centerEl ? createDownloadCenterController(centerEl, initialSnapshot) : null;

  if (controller) {
    await controller.refreshFromApi(false);
    return;
  }

  // Non-download pages: refresh global CTA/badge bindings once
  const mySeq = ++requestSeq;
  try {
    const res = await fetch('/api/releases', { headers: { Accept: 'application/json' } });
    if (mySeq !== requestSeq) return;
    if (res.ok) {
      const fresh = await res.json();
      if (mySeq !== requestSeq) return;
      if (fresh && fresh.schemaVersion === 1) {
        updateGlobalReleaseBindings(fresh);
      }
      return;
    }
    let errorPayload = null;
    try {
      errorPayload = await res.json();
    } catch {
      errorPayload = null;
    }
    if (mySeq !== requestSeq) return;
    if (
      errorPayload
      && errorPayload.schemaVersion === 1
      && (errorPayload.availabilityState === 'invalid_manifest' || errorPayload.availabilityState === 'not_published')
    ) {
      updateGlobalReleaseBindings(errorPayload);
    }
  } catch {
    // Offline or local static preview without Netlify Functions: retain build-time snapshot
  }
}
