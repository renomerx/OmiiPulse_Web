/**
 * Client-side progressive release hydration, channel switching,
 * device-aware UX, SHA-256 copy, Web Share API, and release history.
 */

const ALLOWED_APK_PREFIX = 'https://github.com/renomerx/omiipulse-releases/releases/download/';

function isSafeApkUrl(url) {
  return typeof url === 'string' && url.startsWith(ALLOWED_APK_PREFIX) && url.endsWith('.apk');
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
  const clean = String(notesText || '').replace(/\r\n?/g, '\n').replace(/<[^>]*>/g, '').trim();
  if (!clean) {
    const p = document.createElement('p');
    p.className = 'text-sm text-ink-300';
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

function updateGlobalReleaseBindings(snapshot) {
  const primary = snapshot?.primary;
  if (!primary || !isSafeApkUrl(primary.apkUrl)) return;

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

function initDownloadCenter(initialSnapshot) {
  const center = document.querySelector('[data-release-center]');
  if (!center) return;

  let snapshot = initialSnapshot;
  let activeChannel = snapshot?.primaryChannel || 'beta';

  const tabs = center.querySelectorAll('[data-channel-tab]');
  const statusBanner = center.querySelector('[data-channel-status-banner]');
  const cardBody = center.querySelector('[data-release-card-body]');
  const unavailableBox = center.querySelector('[data-release-unavailable]');
  const unavailableTitle = center.querySelector('[data-unavailable-title]');
  const unavailableDesc = center.querySelector('[data-unavailable-desc]');
  const notesBox = center.querySelector('[data-release-notes]');
  const historyList = center.querySelector('[data-history-list]');
  const historyMoreBtn = center.querySelector('[data-history-more]');

  function renderChannel(channel) {
    activeChannel = channel;
    tabs.forEach((tab) => {
      const isSelected = tab.getAttribute('data-channel-tab') === channel;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    });

    const channelState = snapshot?.channels?.[channel];
    const rel = channelState?.release;

    if (!rel || !isSafeApkUrl(rel.apkUrl)) {
      if (cardBody) cardBody.hidden = true;
      if (unavailableBox) unavailableBox.hidden = false;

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
        if (unavailableDesc) unavailableDesc.textContent = 'Temporary upstream rate limit prevented refreshing this channel. Please retry in a moment.';
      } else if (st === 'invalid_manifest') {
        if (unavailableTitle) unavailableTitle.textContent = 'Release Manifest Failed Integrity Check';
        if (unavailableDesc) unavailableDesc.textContent = 'The upstream manifest failed schema, checksum, or URL validation and was withheld for security.';
      } else {
        if (unavailableTitle) unavailableTitle.textContent = 'Unable to Reach Release Service';
        if (unavailableDesc) unavailableDesc.textContent = 'A temporary connectivity error occurred while checking this channel. Check your connection and try refreshing.';
      }
      announce(`${channel} channel status: ${unavailableTitle?.textContent || st}`);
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
    if (downloadBtn) downloadBtn.setAttribute('href', rel.apkUrl);

    const ghLink = center.querySelector('[data-center-github]');
    if (ghLink && rel.releasePageUrl) ghLink.setAttribute('href', rel.releasePageUrl);

    const copyShaBtn = center.querySelector('[data-copy-sha256]');
    if (copyShaBtn) copyShaBtn.setAttribute('data-copy-value', rel.sha256);

    if (statusBanner) {
      statusBanner.textContent = rel.channel === 'beta'
        ? 'Beta / Early Access channel active — features may evolve before Stable.'
        : 'Official Stable channel active — recommended for all learners.';
    }

    renderSafeNotesInto(notesBox, rel.releaseNotes);
    announce(`Loaded ${rel.channelLabel} ${rel.versionTag} build ${rel.versionCode}`);
  }

  function renderHistory(items) {
    if (!historyList || !Array.isArray(items) || !items.length) return;
    historyList.textContent = '';
    const PAGE_SIZE = 3;
    let visibleCount = PAGE_SIZE;

    const draw = () => {
      historyList.textContent = '';
      items.slice(0, visibleCount).forEach((item) => {
        if (!isSafeApkUrl(item.apkUrl)) return;
        const card = document.createElement('article');
        card.className = 'history-item';

        const top = document.createElement('div');
        top.className = 'history-item-top';

        const titleWrap = document.createElement('div');
        const h3 = document.createElement('h3');
        h3.className = 'text-base font-bold text-white m-0';
        h3.textContent = item.name || item.tag;
        const meta = document.createElement('p');
        meta.className = 'text-xs text-ink-300 mt-1 m-0';
        meta.textContent = `${item.fileName} • ${item.formattedSize} • ${item.formattedDate}`;
        titleWrap.append(h3, meta);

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
        historyMoreBtn.hidden = visibleCount >= items.length;
      }
    };

    historyMoreBtn?.addEventListener('click', () => {
      visibleCount += PAGE_SIZE;
      draw();
    });

    draw();
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const ch = tab.getAttribute('data-channel-tab');
      if (ch === 'stable' || ch === 'beta') renderChannel(ch);
    });
  });

  const refreshBtn = center.querySelector('[data-refresh-releases]');
  refreshBtn?.addEventListener('click', async () => {
    refreshBtn.disabled = true;
    const orig = refreshBtn.textContent;
    refreshBtn.textContent = 'Checking…';
    try {
      const res = await fetch('/api/releases?refresh=1', { headers: { Accept: 'application/json' } });
      if (res.ok) {
        const fresh = await res.json();
        snapshot = fresh;
        updateGlobalReleaseBindings(fresh);
        renderChannel(activeChannel);
        if (Array.isArray(fresh.history) && fresh.history.length) renderHistory(fresh.history);
      } else {
        announce('Unable to refresh release metadata right now.');
      }
    } catch {
      announce('Offline or network error while refreshing release metadata.');
    } finally {
      refreshBtn.disabled = false;
      refreshBtn.textContent = orig;
    }
  });

  if (snapshot) {
    renderChannel(activeChannel);
    if (Array.isArray(snapshot.history) && snapshot.history.length) renderHistory(snapshot.history);
  }
}

function initCopyButtons() {
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy-value]');
    if (!btn) return;
    const val = btn.getAttribute('data-copy-value');
    if (!val) return;
    const statusTarget = btn.getAttribute('data-copy-status');
    const statusEl = statusTarget ? document.querySelector(statusTarget) : null;
    try {
      await navigator.clipboard.writeText(val);
      if (statusEl) statusEl.textContent = 'Copied to clipboard';
      announce('Copied to clipboard');
      setTimeout(() => { if (statusEl) statusEl.textContent = ''; }, 2500);
    } catch {
      if (statusEl) statusEl.textContent = 'Copy manually from above';
    }
  });
}

function initShareButtons() {
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-share-native]');
    if (!btn) return;
    const url = btn.getAttribute('data-share-url') || window.location.href;
    const title = btn.getAttribute('data-share-title') || document.title;
    const text = btn.getAttribute('data-share-text') || 'Download the official OmiiPulse Android app for NEET preparation.';

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // User cancelled or share failed; fall back to copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      announce('Download link copied to clipboard');
      const feedback = document.querySelector('[data-share-feedback]');
      if (feedback) {
        feedback.textContent = 'Link copied!';
        setTimeout(() => { feedback.textContent = ''; }, 2500);
      }
    } catch {
      // Ignore
    }
  });
}

export async function initReleases() {
  initDeviceAwareUX();
  initCopyButtons();
  initShareButtons();

  let initialSnapshot = null;
  const embedded = document.getElementById('omiipulse-release-data');
  if (embedded?.textContent) {
    try {
      initialSnapshot = JSON.parse(embedded.textContent);
    } catch {
      initialSnapshot = null;
    }
  }

  initDownloadCenter(initialSnapshot);

  // Progressive runtime refresh via same-origin cached Netlify Function
  try {
    const res = await fetch('/api/releases', { headers: { Accept: 'application/json' } });
    if (!res.ok) return;
    const fresh = await res.json();
    if (fresh && fresh.schemaVersion === 1) {
      updateGlobalReleaseBindings(fresh);
      if (document.querySelector('[data-release-center]')) {
        initDownloadCenter(fresh);
      }
    }
  } catch {
    // Offline or local static preview without Netlify Functions: keep build-time snapshot
  }
}
