import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, distributionConfig, communityChannels, officialSameAsUrls, primaryNav, companyLinks, productLinks, trustLinks, legalLinks } from '../src/content/site.mjs';
import { pages, commonFaqs } from '../src/content/pages.mjs';
import { legalPages } from '../src/content/legal.mjs';
import { loadBuildReleaseSnapshot } from '../src/lib/release-build-loader.mjs';
import { parseReleaseNotesBlocks } from '../src/lib/release-service.mjs';
import { generateQrSvg } from '../src/lib/qr-svg.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public');
const staticDir = path.join(root, 'src', 'static');
const allPages = [...pages, ...legalPages];

const escapeHtml = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;');

const safeJsonForScript = (obj) => JSON.stringify(obj)
  .replaceAll('<', '\\u003c')
  .replaceAll('>', '\\u003e')
  .replaceAll('&', '\\u0026')
  .replaceAll('\u2028', '\\u2028')
  .replaceAll('\u2029', '\\u2029');

const isNonProductionContext = Boolean(process.env.CONTEXT && process.env.CONTEXT !== 'production');

const icon = (name, className = 'icon') => `<svg class="${className}" aria-hidden="true"><use href="/assets/icons/sprite.svg#${name}"></use></svg>`;

function renderReleaseNotesHtml(notes) {
  const blocks = parseReleaseNotesBlocks(notes);
  if (!blocks.length) {
    return '<p class="release-notes-para">No detailed changelog was provided for this build.</p>';
  }
  return blocks.map((b) => {
    if (b.type === 'heading') return `<h4 class="text-sm font-bold text-white mt-3 mb-1">${escapeHtml(b.text)}</h4>`;
    if (b.type === 'list') return `<ul class="release-notes-list">${b.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
    return `<p class="release-notes-para">${escapeHtml(b.text)}</p>`;
  }).join('');
}

function phoneMock() {
  return `<div class="app-frame">
    <div class="app-screen">
      <div class="app-screen-head">
        <div class="flex items-center gap-2">
          <img src="/assets/images/logo-mark.svg" width="32" height="32" alt="OmiiPulse Logo">
          <span class="brand-word text-sm text-white font-extrabold">Omii<span class="brand-pulse">Pulse</span></span>
        </div>
        <span class="avatar">OP</span>
      </div>
      <p class="app-greeting">Your preparation. In sync.</p>
      <p class="app-muted">NEET Daily Target • Physics &amp; Chemistry</p>
      
      <div class="progress-card">
        <div class="progress-row">
          <span class="text-xs font-bold text-white">Daily Target</span>
          <span class="text-xs text-cyan-400 font-bold">85% Completed</span>
        </div>
        <div class="progress-track"><div class="progress-fill w-[85%]"></div></div>
        <div class="flex justify-between items-center mt-2 text-[10px] text-ink-300">
          <span>17 / 20 PYQs Practised</span>
          <span class="text-brand-300 font-semibold">+120 XP</span>
        </div>
      </div>
      
      <div class="subject-grid">
        <div class="subject-tile"><span class="subject-dot">${icon('brain')}</span><strong class="text-xs text-white">Biology</strong><p class="app-muted mt-1">Topic Practice</p></div>
        <div class="subject-tile"><span class="subject-dot">${icon('target')}</span><strong class="text-xs text-white">Chemistry</strong><p class="app-muted mt-1">12 PYQs Ready</p></div>
        <div class="subject-tile"><span class="subject-dot">${icon('book')}</span><strong class="text-xs text-white">Physics</strong><p class="app-muted mt-1">Mechanics</p></div>
        <div class="subject-tile"><span class="subject-dot">${icon('chart')}</span><strong class="text-xs text-white">Analytics</strong><p class="app-muted mt-1">Mistake Vault</p></div>
      </div>
    </div>
  </div>`;
}

function studyDashboard() {
  return `<div class="study-panel-inner" aria-label="Conceptual study progress interface">
    <div class="study-top"><span class="brand"><img src="/assets/images/logo-mark.svg" width="28" height="28" alt=""><span class="text-sm">Study pulse</span></span><span class="badge badge-cyan">Active Session</span></div>
    <div class="study-content"><aside class="study-side" aria-hidden="true"><div class="side-pill active"></div><div class="side-pill"></div><div class="side-pill"></div><div class="side-pill"></div></aside>
    <div class="study-main"><span class="tiny-label">Learning overview</span><h3 class="mt-2 text-xl font-bold">Keep the next step visible.</h3><div class="chart-bars" aria-hidden="true"><span class="bar-h-42"></span><span class="bar-h-58"></span><span class="bar-h-45"></span><span class="bar-h-75"></span><span class="bar-h-67"></span><span class="bar-h-88"></span><span class="bar-h-72"></span></div><div class="grid-2 mt-4"><div class="card !p-3"><span class="tiny-label">Revision</span><strong class="block mt-1 text-sm">3 topics ready</strong></div><div class="card !p-3"><span class="tiny-label">Practice</span><strong class="block mt-1 text-sm">Focus: Mechanics</strong></div></div></div></div>
  </div>`;
}

function featureCard(iconName, title, description) {
  return `<article class="card reveal"><div class="card-icon">${icon(iconName, 'icon icon-lg')}</div><h3>${title}</h3><p>${description}</p></article>`;
}

function featureVisual(iconName, title, release) {
  const versionLabel = release ? `${release.versionTag} ${release.isPrerelease ? 'Beta' : 'Release'}` : 'Android App';
  return `<div class="mock-window"><div class="mock-head"><i></i><i></i><i></i><span class="ml-auto badge badge-cyan" data-release-field="badgeText">${escapeHtml(versionLabel)}</span></div><div class="mock-body"><div class="flex items-center gap-3 mb-5"><span class="card-icon !mb-0">${icon(iconName,'icon icon-lg')}</span><div><span class="tiny-label">OmiiPulse Android</span><strong class="block mt-1">${title}</strong></div></div><div class="mock-row purple w-4/5"></div><div class="mock-row w-full"></div><div class="mock-row w-2/3"></div><div class="grid-2 mt-6"><div class="rounded-xl bg-brand-50 min-h-24 p-4"><span class="tiny-label">Next action</span><div class="mock-row purple mt-4"></div></div><div class="rounded-xl bg-ink-50 min-h-24 p-4"><span class="tiny-label">Progress cue</span><div class="mock-row mt-4"></div></div></div></div></div>`;
}

function interactiveShowcase(release) {
  const downloadUrl = release ? release.apkUrl : '/download/';
  const versionTag = release ? release.versionTag : '';
  const releaseTitle = release ? `OmiiPulse Android ${release.versionTag}` : 'OmiiPulse Android';
  const ctaText = release ? `Download APK (${release.versionTag})` : 'View Release Center';

  const tabs = [
    { id: 'practice', label: 'Topic Practice', title: 'Custom Topic Setup', desc: 'Choose a subject, chapter, topic, and session size to build a focused practice set.', src: '/assets/images/product/practice-topics.webp', alt: 'OmiiPulse topic-wise practice setup screen' },
    { id: 'session', label: 'Question Session', title: 'Distraction-Free Timer', desc: 'Stay in the zone with timer, question navigation, options, and instant bookmarks within reach.', src: '/assets/images/product/question-session.webp', alt: 'OmiiPulse timed question session screen' },
    { id: 'results', label: 'Analytics & Review', title: 'Deep Performance Signals', desc: 'Review score, accuracy, response breakdown, speed insights, and topic mastery instantly.', src: '/assets/images/product/test-results.webp', alt: 'OmiiPulse test result and analytics screen' },
    { id: 'vault', label: 'Smart Vault', title: 'Saved Mistake Book', desc: 'Organise bookmarked questions by subject and build custom tests directly from saved material.', src: '/assets/images/product/smart-vault.webp', alt: 'OmiiPulse Smart Vault saved questions screen' },
    { id: 'custom', label: 'Custom Tests', title: 'Targeted Re-tests', desc: 'Generate dedicated practice sessions targeting your weak areas for rapid revision loops.', src: '/assets/images/product/custom-test.webp', alt: 'OmiiPulse custom test builder screen' },
  ];

  return `<div class="interactive-showcase reveal" data-interactive-showcase>
    <div class="showcase-tabs-bar" role="tablist" aria-label="OmiiPulse Product Showcase">
      ${tabs.map((tab, idx) => `
        <button class="showcase-tab ${idx === 0 ? 'is-active' : ''}" role="tab" tabindex="${idx === 0 ? '0' : '-1'}" aria-selected="${idx === 0 ? 'true' : 'false'}" aria-controls="showcase-panel-${tab.id}" id="showcase-tab-${tab.id}" data-showcase-tab="${tab.id}">
          <span>${tab.label}</span>
        </button>
      `).join('')}
    </div>
    
    <div class="showcase-stage">
      ${tabs.map((tab, idx) => `
        <div class="showcase-panel ${idx === 0 ? 'is-active' : ''}" id="showcase-panel-${tab.id}" role="tabpanel" aria-labelledby="showcase-tab-${tab.id}" data-showcase-panel="${tab.id}">
          <div class="showcase-content-grid">
            <div class="showcase-text">
              <span class="badge badge-cyan mb-4" data-release-field="badgeText">${escapeHtml(versionTag ? `${versionTag} ${release?.isPrerelease ? 'Beta' : 'Stable'}` : releaseTitle)}</span>
              <h3 class="title-md text-white mt-2">${tab.title}</h3>
              <p class="lede mt-3 text-ink-300">${tab.desc}</p>
              <div class="flex flex-wrap items-center gap-4 mt-6">
                <a class="btn btn-primary btn-sm" href="${escapeHtml(downloadUrl)}" data-release-href="primary" ${downloadUrl.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>
                  <span data-release-field="ctaLabel">${escapeHtml(ctaText)}</span> ${icon('download')}
                </a>
                <a class="btn btn-secondary btn-sm" href="/download/">
                  Release Center &amp; Guide ${icon('arrow-right')}
                </a>
              </div>
            </div>
            <div class="showcase-device-wrap">
              <div class="device-frame">
                <img src="${tab.src}" width="606" height="1280" loading="lazy" alt="${tab.alt}">
              </div>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  </div>`;
}

function carousel(release) {
  const versionTag = release ? release.versionTag : 'Android';
  const slides = [
    ['Build a focused practice set.','Choose a chapter, filter by topic and set the question count before starting a session.','/assets/images/product/practice-topics.webp','OmiiPulse topic-wise practice setup screen'],
    ['Stay inside the question.','A distraction-free session keeps the timer, navigation, bookmark controls and answer choices within reach.','/assets/images/product/question-session.webp','OmiiPulse timed question session'],
    ['Turn completion into feedback.','Review score, accuracy, correct and incorrect responses, grade and performance breakdown after a test.','/assets/images/product/test-results.webp','OmiiPulse test result and performance breakdown']
  ];
  return `<div class="carousel reveal" data-carousel aria-roledescription="carousel" aria-label="Product screen 1 of 3"><div class="carousel-viewport"><div class="carousel-track" data-carousel-track data-index="0">${slides.map(([title,text,src,alt],index)=>`<article class="carousel-slide" data-carousel-slide aria-hidden="${index !== 0}"><div class="preview-card"><div class="preview-copy"><span class="badge badge-cyan">${escapeHtml(versionTag)} • Screen ${index+1}</span><h3 class="mt-5">${title}</h3><p>${text}</p></div><div class="device-showcase"><div class="device-frame"><img src="${src}" width="606" height="1280" loading="lazy" alt="${alt}"></div></div></div></article>`).join('')}</div></div><div class="carousel-controls"><button class="carousel-btn" type="button" data-carousel-prev aria-label="Previous screenshot">${icon('arrow-left')}</button>${slides.map((_,i)=>`<button class="carousel-dot${i===0?' is-active':''}" type="button" data-carousel-dot aria-label="Show screenshot ${i+1}" aria-current="${i===0?'true':'false'}"></button>`).join('')}<button class="carousel-btn" type="button" data-carousel-next aria-label="Next screenshot">${icon('arrow-right')}</button></div></div>`;
}

function productPhone(src, alt) {
  return `<div class="real-phone"><img src="${src}" width="606" height="1280" loading="lazy" alt="${alt}"></div>`;
}

function screenshotGallery() {
  const shots = [
    ['/assets/images/product/practice-topics.webp','Topic-wise practice setup','Choose topics and session size.'],
    ['/assets/images/product/question-session.webp','Focused question session','Timed practice with navigation and bookmarks.'],
    ['/assets/images/product/test-results.webp','Performance review','Score, accuracy and response breakdown.'],
    ['/assets/images/product/custom-test.webp','Custom test builder','Generate a focused test from saved questions.'],
    ['/assets/images/product/smart-vault.webp','Smart Vault','Organise saved questions by subject.'],
    ['/assets/images/product/smart-vault-library.webp','Saved-question library','Review and generate new practice from saved material.']
  ];
  return `<div class="screenshot-grid">${shots.map(([src,title,text])=>`<figure class="screenshot-card reveal"><div class="screenshot-frame"><img src="${src}" width="720" height="1520" loading="lazy" alt="OmiiPulse screen: ${title}"></div><figcaption><strong>${title}</strong><span>${text}</span></figcaption></figure>`).join('')}</div>`;
}

function roadmap(full = false, release = null) {
  const verNote = release ? `${release.versionTag} (${release.channelLabel})` : 'verified APK releases';
  const items = [
    ['Now','Verified APK & In-App Updater',`Topic-wise practice, PYQs, test results, goals, XP, leaderboards, saved questions, cloud sync and automated updates via ${verNote}.`,'current'],
    ['Next','Stable Channel & Polish','Stable channel graduation, content expansion, performance tuning, support operations and broader distribution.', 'future'],
    ['Later','Intelligent Study Tools','AI-assisted study features after accuracy, safety, disclosure and learner-value review.','future'],
    ['Future','Platform Growth','Deeper community features, institutional partners, new exam categories and cross-platform clients.','future']
  ];
  const visible = full ? items : items.slice(0,3);
  return `<div class="roadmap reveal" aria-label="OmiiPulse roadmap">${visible.map(([label,title,text,status])=>`<article class="roadmap-item"><div class="roadmap-marker ${status === 'future' ? 'future' : ''}">${status === 'current' ? icon('check') : label.slice(0,1)}</div><div class="roadmap-content"><span class="badge ${status==='current'?'badge-cyan':''}">${label}</span><h3 class="mt-3">${title}</h3><p>${text}</p></div></article>`).join('')}</div>`;
}

function downloadSummaryCard(release) {
  const isAvailable = Boolean(release);
  const badgeText = isAvailable ? `${release.versionTag} ${release.isPrerelease ? 'Beta' : 'Stable'}` : 'Release Status';
  const titleText = isAvailable ? `OmiiPulse Android ${release.versionTag}` : 'OmiiPulse Android Release';
  const fileName = isAvailable ? release.fileName : 'Check Release Center';
  const versionText = isAvailable ? `${release.versionTag} (Build ${release.versionCode})` : 'Checking…';
  const sizeText = isAvailable ? `${release.formattedSize} • ${release.formattedDate}` : 'Direct Verified APK';
  const downloadUrl = isAvailable ? release.apkUrl : '/download/';
  const ctaText = isAvailable ? `Download APK (${release.versionTag})` : 'Open Release Center';

  return `<div class="download-release-card reveal" aria-label="OmiiPulse Official Software Release Summary">
    <div class="release-card-header">
      <div class="flex items-center gap-3">
        <span class="release-platform-badge">${icon('download')} Android APK</span>
        <span class="badge badge-cyan" data-release-field="badgeText">${escapeHtml(badgeText)}</span>
      </div>
      <span class="release-tag font-bold text-xs text-brand-300" data-release-field="channelLabel">${escapeHtml(isAvailable ? release.channelLabel : 'GitHub Releases')}</span>
    </div>

    <div class="release-card-body">
      <div class="release-main-info">
        <h2 class="text-2xl font-black text-white">${escapeHtml(titleText)}</h2>
        <p class="text-sm text-ink-300 mt-2">Verified release synchronized with our in-app updater manifest. Includes topic-wise practice, PYQ library, mistake vault, daily goals, XP, and cloud sync.</p>
      </div>

      <div class="release-meta-grid">
        <div class="meta-item"><span class="meta-label">File Name</span><strong class="meta-val" data-release-field="fileName">${escapeHtml(fileName)}</strong></div>
        <div class="meta-item"><span class="meta-label">Version &amp; Build</span><strong class="meta-val" data-release-field="versionTag">${escapeHtml(versionText)}</strong></div>
        <div class="meta-item"><span class="meta-label">Size &amp; Date</span><strong class="meta-val" data-release-field="formattedSize">${escapeHtml(sizeText)}</strong></div>
        <div class="meta-item"><span class="meta-label">Verified Host</span><strong class="meta-val">GitHub Releases (renomerx)</strong></div>
      </div>

      <div class="release-action-block flex flex-wrap gap-3">
        <a class="btn btn-primary btn-lg flex-1 text-center justify-center py-4" href="${escapeHtml(downloadUrl)}" data-release-href="primary" ${downloadUrl.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>
          ${icon('download', 'icon icon-lg')}
          <span data-release-field="ctaLabel">${escapeHtml(ctaText)}</span>
        </a>
        <a class="btn btn-secondary btn-lg justify-center py-4" href="/download/">
          SHA-256, Notes &amp; Install Guide ${icon('arrow-right')}
        </a>
      </div>
    </div>
  </div>`;
}

function deviceBanner() {
  const qrSvg = generateQrSvg(distributionConfig.canonicalDownloadUrl);
  return `<div class="device-ux-grid mb-8">
    <div class="device-banner reveal" data-device-banner data-device="unknown">
      <div class="flex items-start gap-4">
        <span class="device-banner-icon">${icon('download', 'icon icon-lg')}</span>
        <div>
          <h3 class="text-base font-bold text-white m-0" data-device-title>OmiiPulse for Android Devices</h3>
          <p class="text-sm text-ink-300 mt-1 mb-0" data-device-desc>Select a release channel below to download the verified APK directly to your Android phone. Android APK files cannot be installed natively on iOS, Windows, macOS, or Linux.</p>
        </div>
      </div>
    </div>
    <div class="qr-transfer-card reveal" data-qr-transfer hidden>
      <div class="qr-frame">${qrSvg}</div>
      <div class="qr-copy">
        <span class="tiny-label text-cyan-400">Transfer to Android</span>
        <strong class="block text-sm text-white mt-1">Scan to open on phone</strong>
        <p class="text-xs text-ink-300 mt-1 mb-0">Opens <code>omiipulse.netlify.app/download/</code> directly on your Android device.</p>
      </div>
    </div>
  </div>`;
}

function releaseCenter(snapshot) {
  const primary = snapshot?.primary;
  const activeChannel = snapshot?.primaryChannel || 'beta';
  const stableActive = Boolean(snapshot?.channels?.stable?.release);
  const betaActive = Boolean(snapshot?.channels?.beta?.release);
  const rel = primary;
  const shareUrl = distributionConfig.canonicalDownloadUrl;
  const shareTitle = 'Download OmiiPulse Android App';
  const shareText = rel
    ? `Download OmiiPulse Android ${rel.versionTag} (${rel.channelLabel}) for NEET preparation.`
    : 'Download the official OmiiPulse Android app for NEET preparation.';

  return `<div class="download-release-card reveal" data-release-center aria-label="OmiiPulse Official Release Center">
    <div class="sr-only" aria-live="polite" data-release-live></div>
    <div class="release-card-header">
      <div class="channel-tabs" role="tablist" aria-label="Release Channels">
        <button type="button" class="channel-tab ${activeChannel === 'stable' ? 'is-active' : ''}" role="tab" aria-selected="${activeChannel === 'stable'}" data-channel-tab="stable">
          <span>Stable</span>
          <span class="channel-pill ${stableActive ? 'is-live' : ''}">${stableActive ? 'Live' : 'Not Published'}</span>
        </button>
        <button type="button" class="channel-tab ${activeChannel === 'beta' ? 'is-active' : ''}" role="tab" aria-selected="${activeChannel === 'beta'}" data-channel-tab="beta">
          <span>Beta / Early Access</span>
          <span class="channel-pill ${betaActive ? 'is-live' : ''}">${betaActive ? 'Live' : 'Unavailable'}</span>
        </button>
      </div>
      <div class="flex items-center gap-3">
        <span class="badge badge-cyan" data-center-field="channelBadge">${escapeHtml(rel ? rel.channelLabel : 'Checking')}</span>
        <button type="button" class="btn btn-secondary btn-sm" data-refresh-releases>Refresh</button>
      </div>
    </div>

    <p class="text-xs text-cyan-400 font-semibold mt-4 mb-0" data-channel-status-banner>
      ${rel?.channel === 'beta'
        ? 'Beta / Early Access channel active — features may evolve before Stable.'
        : (rel ? 'Official Stable channel active — recommended for all learners.' : 'Checking official channel manifests…')}
    </p>

    <div class="release-card-body" data-release-card-body ${rel ? '' : 'hidden'}>
      <div class="release-main-info">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <h2 class="text-2xl font-black text-white m-0" data-center-field="releaseTitle">${escapeHtml(rel ? `OmiiPulse Android ${rel.versionTag}` : 'OmiiPulse Android')}</h2>
          <span class="text-xs font-mono text-ink-300" data-center-field="versionCode">${rel ? `Build ${rel.versionCode}` : ''}</span>
        </div>
        <p class="text-sm text-ink-300 mt-2">Verified release package from <code>github.com/renomerx/omiipulse-releases</code>. No GitHub login or third-party wrapper required.</p>
      </div>

      <div class="release-meta-grid">
        <div class="meta-item"><span class="meta-label">Version</span><strong class="meta-val" data-center-field="version">${escapeHtml(rel?.versionTag || '—')}</strong></div>
        <div class="meta-item"><span class="meta-label">APK Filename</span><strong class="meta-val" data-center-field="fileName">${escapeHtml(rel?.fileName || '—')}</strong></div>
        <div class="meta-item"><span class="meta-label">File Size</span><strong class="meta-val" data-center-field="size">${escapeHtml(rel?.formattedSize || '—')}</strong></div>
        <div class="meta-item"><span class="meta-label">Published</span><strong class="meta-val" data-center-field="publishedAt">${escapeHtml(rel?.formattedDate || '—')}</strong></div>
      </div>

      <div class="release-actions-row">
        <a class="btn btn-primary btn-lg flex-1 justify-center py-4" href="${escapeHtml(rel?.apkUrl || '/download/')}" data-center-download target="_blank" rel="noopener noreferrer">
          ${icon('download', 'icon icon-lg')}
          <span data-center-field="downloadBtnText">${escapeHtml(rel ? `Download ${rel.channel === 'beta' ? 'Beta ' : ''}APK (${rel.versionTag})` : 'Download APK')}</span>
        </a>
        <a class="btn btn-secondary btn-lg justify-center py-4" href="${escapeHtml(rel?.releasePageUrl || distributionConfig.releasesPageUrl)}" data-center-github target="_blank" rel="noopener noreferrer">
          GitHub Release ${icon('external')}
        </a>
      </div>

      <details class="checksum-box">
        <summary class="checksum-summary">
          <span>${icon('shield')} Verify SHA-256 Checksum</span>
          <span class="text-xs text-ink-400">Expand</span>
        </summary>
        <div class="checksum-body">
          <code class="checksum-code" data-center-field="sha256">${escapeHtml(rel?.sha256 || '')}</code>
          <div class="flex items-center gap-3 mt-3">
            <button type="button" class="btn btn-secondary btn-sm" data-copy-sha256 data-copy-value="${escapeHtml(rel?.sha256 || '')}" data-copy-status="#sha-copy-status">Copy SHA-256</button>
            <span id="sha-copy-status" class="text-xs text-cyan-400 font-semibold" aria-live="polite"></span>
          </div>
        </div>
      </details>

      <div class="whats-new-box">
        <h3 class="text-sm font-bold text-white uppercase tracking-wider m-0">What's New in This Release</h3>
        <div class="mt-3" data-release-notes>
          ${renderReleaseNotesHtml(rel?.releaseNotes || '')}
        </div>
      </div>

      <div class="share-release-bar" aria-label="Share OmiiPulse download page">
        <span class="text-xs font-bold text-ink-300">Share Official Download:</span>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" class="btn btn-secondary btn-sm" data-share-native data-share-url="${shareUrl}" data-share-title="${shareTitle}" data-share-text="${escapeHtml(shareText)}">Share / Copy Link</button>
          <a class="btn btn-secondary btn-sm" href="https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a class="btn btn-secondary btn-sm" href="https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}" target="_blank" rel="noopener noreferrer">Telegram</a>
          <a class="btn btn-secondary btn-sm" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}" target="_blank" rel="noopener noreferrer">X</a>
          <span class="text-xs text-cyan-400 font-semibold" data-share-feedback aria-live="polite"></span>
        </div>
      </div>
    </div>

    <div class="release-unavailable-box" data-release-unavailable ${rel ? 'hidden' : ''}>
      <h3 class="text-lg font-bold text-white m-0" data-unavailable-title>Channel Not Currently Published</h3>
      <p class="text-sm text-ink-300 mt-2 mb-0" data-unavailable-desc>Select an active release channel or refresh to check the latest verified manifests.</p>
    </div>
  </div>`;
}

function releaseHistorySection(snapshot) {
  const history = Array.isArray(snapshot?.history) ? snapshot.history : [];
  return `<div class="history-updater-grid">
    <div class="history-panel reveal">
      <div class="flex items-center justify-between gap-4 mb-4">
        <h3 class="text-lg font-bold text-ink-900 m-0">Previous &amp; Active Releases</h3>
        <a class="card-link !mt-0" href="${distributionConfig.releasesPageUrl}" target="_blank" rel="noopener noreferrer">All on GitHub ${icon('external')}</a>
      </div>
      <div class="history-list" data-history-list>
        ${history.length ? history.slice(0, 3).map((item) => `
          <article class="history-item">
            <div class="history-item-top">
              <div>
                <h4 class="text-base font-bold text-white m-0">${escapeHtml(item.name || item.tag)}</h4>
                <p class="text-xs text-ink-300 mt-1 m-0">${escapeHtml(item.fileName)} • ${escapeHtml(item.formattedSize)} • ${escapeHtml(item.formattedDate)}</p>
              </div>
              <div class="flex flex-wrap gap-2">
                <span class="badge ${item.prerelease ? 'badge-amber' : 'badge-cyan'}">${item.prerelease ? 'Beta / Pre-release' : 'Stable'}</span>
                ${item.isHistorical ? '<span class="badge badge-dark">Historical Release</span>' : ''}
              </div>
            </div>
            <div class="history-item-actions">
              <a class="btn btn-secondary btn-sm" href="${escapeHtml(item.apkUrl)}" target="_blank" rel="noopener noreferrer">Download ${escapeHtml(item.tag)}</a>
              <a class="card-link !mt-0" href="${escapeHtml(item.releasePageUrl)}" target="_blank" rel="noopener noreferrer">View on GitHub</a>
            </div>
          </article>
        `).join('') : '<p class="text-sm text-ink-500">Release history loads automatically from GitHub Releases when online.</p>'}
      </div>
      <button type="button" class="btn btn-secondary btn-sm mt-4" data-history-more ${history.length > 3 ? '' : 'hidden'}>Show more releases</button>
    </div>

    <aside class="updater-panel reveal" aria-label="In-app updater information">
      <span class="badge badge-cyan">For Returning Users</span>
      <h3 class="text-lg font-bold text-white mt-4 mb-2">Built-in In-App Updater</h3>
      <p class="text-sm text-ink-300 leading-relaxed">Already have OmiiPulse installed on Android? You don't need to revisit the website for every release. OmiiPulse checks the exact same verified <code>stable.json</code> and <code>beta.json</code> manifests inside the app and notifies you when a new build is ready.</p>
      <ul class="list-check text-ink-300 mt-4">
        <li><span class="check-bullet">${icon('check')}</span><span><strong>Same SHA-256 verification:</strong> Every build is checked before installation.</span></li>
        <li><span class="check-bullet">${icon('check')}</span><span><strong>Channel-aware:</strong> Stable and Beta channels stay cleanly separated.</span></li>
      </ul>
    </aside>
  </div>`;
}

function installGuide(release) {
  const fileName = release ? release.fileName : 'the OmiiPulse APK';
  const steps = [
    {
      num: '01',
      title: 'Download the Official APK',
      desc: `Tap <strong>Download APK</strong> above. Your browser will download <code>${escapeHtml(fileName)}</code> directly from our verified GitHub Releases host.`,
      icon: 'download'
    },
    {
      num: '02',
      title: 'Open the APK File',
      desc: `When the download completes, tap the notification in your status bar or locate <code>${escapeHtml(fileName)}</code> in your browser Downloads / Files app.`,
      icon: 'file'
    },
    {
      num: '03',
      title: 'Allow Unknown Apps Permission',
      desc: 'If Android displays: <em>"For your security, your phone currently isn\'t allowed to install unknown apps from this source"</em>, tap <strong>Settings</strong> and enable <strong>Allow from this source</strong> for your browser or Files app.<br><small class="text-ink-400 block mt-1">Path: Settings → Apps → Special app access → Install unknown apps</small>',
      icon: 'shield'
    },
    {
      num: '04',
      title: 'Tap Install',
      desc: 'Return to the installation window and tap <strong>Install</strong>. Android will verify and install OmiiPulse within a few seconds.',
      icon: 'check'
    },
    {
      num: '05',
      title: 'Open OmiiPulse &amp; Start Preparing',
      desc: 'Launch OmiiPulse from your app drawer, sign in with your Google account, and start your focused NEET practice immediately.',
      icon: 'sparkles'
    }
  ];

  return `<div class="install-guide-section reveal" id="install-guide">
    <div class="section-head center mb-8">
      <span class="eyebrow">Step-by-step setup</span>
      <h2 class="title-lg text-white">How to Install OmiiPulse on Android</h2>
      <p class="lede">Follow these 5 simple steps to safely install and start using OmiiPulse on any compatible Android phone.</p>
    </div>

    <div class="install-steps-grid">
      ${steps.map((s) => `
        <article class="install-step-card">
          <div class="step-header">
            <span class="step-num">${s.num}</span>
            <span class="step-icon-wrap">${icon(s.icon)}</span>
          </div>
          <h3 class="step-title mt-4">${s.title}</h3>
          <p class="step-desc mt-2">${s.desc}</p>
        </article>
      `).join('')}
    </div>

    <div class="security-callout mt-8">
      <div class="flex items-start gap-4">
        <span class="security-icon">${icon('shield', 'icon icon-lg text-cyan-400')}</span>
        <div>
          <strong class="text-white text-base block font-bold">Official Distribution &amp; Security Guidance</strong>
          <p class="text-sm text-ink-300 mt-1">
            OmiiPulse is distributed directly through <code class="text-cyan-400">omiipulse.netlify.app/download/</code> and <code class="text-cyan-400">github.com/renomerx/omiipulse-releases</code>. Never download modified or repackaged APK copies from third-party forums or unknown file-sharing links.
          </p>
        </div>
      </div>
    </div>
  </div>`;
}

function pricingCards(release) {
  const downloadUrl = release ? release.apkUrl : '/download/';
  const ctaText = release ? `Download Free APK (${release.versionTag})` : 'Download Free APK';
  return `<div class="pricing-grid">
    <article class="price-card reveal"><span class="badge badge-cyan">Core Access</span><h3 class="price-name mt-5">OmiiPulse Free</h3><div class="price-value">₹0 <small>• no payment required</small></div><p class="price-description">Ongoing access to core NEET preparation tools while the Free tier remains available under the Terms.</p><ul class="list-check"><li><span class="check-bullet">${icon('check')}</span><span>Daily and topic-wise practice sessions</span></li><li><span class="check-bullet">${icon('check')}</span><span>Core PYQs, basic analytics and progress tracking</span></li><li><span class="check-bullet">${icon('check')}</span><span>Daily goals, XP, levels, leaderboard &amp; cloud sync</span></li></ul><a class="btn btn-secondary" href="${escapeHtml(downloadUrl)}" data-release-href="primary" ${downloadUrl.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}><span data-release-field="ctaLabel">${escapeHtml(ctaText)}</span></a></article>
    <article class="price-card featured reveal"><span class="badge">Current Early-Access Price</span><h3 class="price-name mt-5">OmiiPulse Pro Annual</h3><div class="price-value">₹99 <small>/ 365 days</small></div><p class="price-description">A fixed-term premium plan with manual renewal. The amount includes applicable taxes charged at checkout.</p><ul class="list-check"><li><span class="check-bullet">${icon('check')}</span><span>Unlimited practice &amp; full available PYQ library</span></li><li><span class="check-bullet">${icon('check')}</span><span>Advanced analytics, Mistake Vault and bookmarks</span></li><li><span class="check-bullet">${icon('check')}</span><span>Custom test builder and priority cloud sync</span></li></ul><a class="btn btn-primary" href="/pricing/">Review Pro Plan Terms</a><p class="text-xs text-ink-500 mt-3">Manual renewal • No free trial • Activated within 1–5 minutes after successful Cashfree verification.</p></article>
  </div>`;
}

let faqCounter = 0;
function faqList(faqs) {
  return `<div class="faq-list">${faqs.map(({q,a},index)=>{const id=`faq-${faqCounter++}-${index}`;return `<article class="faq-item reveal" data-faq-item><h3 class="m-0"><button class="faq-question" type="button" data-faq-button aria-expanded="false" aria-controls="${id}"><span>${q}</span><span class="faq-plus" aria-hidden="true"></span></button></h3><div id="${id}" class="faq-answer" data-faq-answer aria-hidden="true"><div><p>${a}</p></div></div></article>`;}).join('')}</div>`;
}

function newsletter(formName = 'release-updates') {
  return `<form class="newsletter" name="${formName}" method="POST" action="/thank-you/" data-netlify="true" netlify-honeypot="company-website"><input type="hidden" name="form-name" value="${formName}"><p class="honeypot"><label>Do not fill this out: <input name="company-website"></label></p><label class="sr-only" for="${formName}-email">Email address</label><input id="${formName}-email" name="email" type="email" autocomplete="email" required placeholder="you@example.com"><button class="btn btn-light" type="submit">Subscribe ${icon('arrow-right')}</button></form><p class="text-xs text-ink-400 mt-3">Product updates only. No payment or automatic plan enrolment.</p>`;
}

function cta({ title, text, primary, secondary, id = '', newsletter: includeNewsletter = false }) {
  const titleId = id || `cta-${Math.random().toString(36).slice(2,7)}`;
  const isPrimaryRelease = Boolean(primary[2]);
  return `<div class="cta-panel reveal" aria-labelledby="${titleId}"><h2 id="${titleId}">${title}</h2><p>${text}</p>${includeNewsletter ? newsletter('homepage-updates') : `<div class="cta-actions"><a class="btn btn-primary" href="${escapeHtml(primary[1])}" ${isPrimaryRelease ? 'data-release-href="primary"' : ''} ${primary[1].startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}><span ${isPrimaryRelease ? 'data-release-field="ctaLabel"' : ''}>${escapeHtml(primary[0])}</span> ${icon('download')}</a><a class="btn btn-secondary" href="${secondary[1]}">${secondary[0]}</a></div>`}</div>`;
}

function contactForm(name, title, supportMode = false) {
  return `<h2 class="title-md">${title}</h2><p class="text-sm text-ink-500 mt-3">Fields marked required help us route the request.</p><form class="form-grid mt-7" name="${name}" method="POST" action="/thank-you/" data-netlify="true" netlify-honeypot="company-website"><input type="hidden" name="form-name" value="${name}"><p class="honeypot"><label>Do not fill this out: <input name="company-website"></label></p><div class="form-grid two"><div class="field"><label for="${name}-name">Name *</label><input id="${name}-name" name="name" autocomplete="name" required></div><div class="field"><label for="${name}-email">Email *</label><input id="${name}-email" name="email" type="email" autocomplete="email" required></div></div><div class="field"><label for="${name}-type">Request type *</label><select id="${name}-type" name="request-type" required><option value="">Choose one</option><option>APK download or installation</option><option>Account or sign-in</option><option>Learning experience</option><option>Payment or refund</option><option>Privacy or data deletion</option><option>Accessibility</option><option>Security report</option><option>General enquiry</option></select></div>${supportMode?`<div class="field"><label for="${name}-reference">Order or account reference (optional)</label><input id="${name}-reference" name="reference" autocomplete="off"><span class="field-help">Never enter an OTP, password, UPI PIN, CVV or full card number.</span></div>`:''}<div class="field"><label for="${name}-message">How can we help? *</label><textarea id="${name}-message" name="message" required minlength="20"></textarea><span class="field-help">Include useful context (e.g. Android version or device model), but avoid sensitive credentials.</span></div><label class="flex gap-3 items-start text-xs text-ink-600"><input class="mt-1" type="checkbox" name="privacy-acknowledged" required><span>I have read the <a class="text-brand-700 font-bold" href="/privacy-policy/">Privacy Policy</a> and understand that my information will be used to respond.</span></label><button class="btn btn-primary" type="submit">Submit request ${icon('arrow-right')}</button></form>`;
}

function deletionForm() {
  return `<h2 class="title-md">Request account deletion</h2><p class="text-sm text-ink-500 mt-3">Use the email connected to the OmiiPulse account. Identity verification will be required before deletion.</p><form class="form-grid mt-7" name="data-deletion-request" method="POST" action="/thank-you/" data-netlify="true" netlify-honeypot="company-website"><input type="hidden" name="form-name" value="data-deletion-request"><p class="honeypot"><label>Do not fill this out: <input name="company-website"></label></p><div class="field"><label for="delete-name">Name *</label><input id="delete-name" name="name" autocomplete="name" required></div><div class="field"><label for="delete-email">Account email *</label><input id="delete-email" name="account-email" type="email" autocomplete="email" required></div><div class="field"><label for="delete-reason">Optional context</label><textarea id="delete-reason" name="context"></textarea><span class="field-help">Do not enter a password, Google password, OTP or payment secret.</span></div><label class="flex gap-3 items-start text-xs text-ink-600"><input class="mt-1" type="checkbox" name="deletion-confirmed" required><span>I understand that verified deletion is generally irreversible and may remove my learning progress.</span></label><button class="btn btn-primary" type="submit">Submit deletion request ${icon('trash')}</button></form>`;
}

function breadcrumbs(page) {
  const label = page.slug ? page.title.split(' — ')[0] : 'Home';
  return `<nav aria-label="Breadcrumb"><ol class="breadcrumb"><li><a href="/">Home</a></li><li aria-hidden="true">${icon('chevron-right')}</li><li aria-current="page">${label}</li></ol></nav>`;
}

function pageHero(page, eyebrow, title, intro, extra = '') {
  return `<section class="page-hero" aria-labelledby="page-title"><div class="site-shell">${breadcrumbs(page)}<span class="eyebrow">${eyebrow}</span><h1 id="page-title" class="title-lg">${title}</h1><p class="lede">${intro}</p>${extra?`<div class="mt-6">${extra}</div>`:''}</div></section>`;
}

function legalPage(page, title, intro, sections, release) {
  const pageIntro = pageHero(page, 'Legal, trust & transparency', title, intro);
  const toc = sections.map(([id,heading])=>`<a href="#${id}">${heading}</a>`).join('');
  const body = sections.map(([id,heading,content])=>`<section aria-labelledby="${id}"><h2 id="${id}">${heading}</h2>${content}</section>`).join('');
  const statusText = release
    ? `Official Android APK <code data-release-field="versionTag">${escapeHtml(release.versionTag)}</code> (${escapeHtml(release.channelLabel)}) is distributed via our <a href="/download/">Download Center</a>.`
    : `Official Android APK releases are distributed via our <a href="/download/">Download Center</a>.`;
  return `${pageIntro}<section class="section"><div class="site-shell prose-wrap"><aside class="prose-nav" aria-label="On this page"><div class="prose-nav-inner"><strong>On this page</strong>${toc}</div></aside><article class="legal-prose"><div class="legal-meta"><span><strong>Effective:</strong> ${site.effectiveDate}</span><span><strong>Last updated:</strong> ${site.lastUpdated}</span><span><strong>Jurisdiction:</strong> India</span></div><div class="legal-note"><p class="m-0 text-sm"><strong>Plain-language status:</strong> OmiiPulse is an independent EdTech platform. ${statusText} OmiiPulse Free and the fixed-term Pro Annual early-access plan are described in these policies; eligible payments are processed through Cashfree Payments.</p></div>${body}<div class="policy-contact"><strong>Need help with this document?</strong><p>Use the <a href="/contact/">official Contact page</a> and select the relevant request type.</p></div></article></div></section>`;
}

function header(page, release) {
  const nav = primaryNav.map(({label,href})=>`<a class="nav-link" href="${href}"${page.navKey===href.split('/')[1]?' aria-current="page"':''}>${label}</a>`).join('');
  const mobileExtras = [...productLinks, ...trustLinks].filter((item,index,array)=>array.findIndex(x=>x.href===item.href)===index).map(({label,href})=>`<a href="${href}">${label}</a>`).join('');
  const downloadUrl = release ? release.apkUrl : '/download/';
  const topbarText = release
    ? `OmiiPulse Android ${release.versionTag} (${release.channelLabel}) — Direct Verified APK`
    : 'OmiiPulse Official Android Distribution — Check Release Center';
  const shortBtnLabel = release ? `Download APK ${release.versionTag}` : 'Download APK';
  const fullBtnLabel = release ? `Download APK (${release.versionTag})` : 'Download APK';

  return `<div class="topbar">
    <div class="site-shell topbar-inner">
      <span class="topbar-dot"></span>
      <span data-release-field="topbarText">${escapeHtml(topbarText)}</span>
    </div>
  </div>
  <header class="site-header" data-header>
    <div class="site-shell-wide nav-wrap">
      <a class="brand" href="/" aria-label="OmiiPulse home">
        <img src="/assets/images/logo-mark.svg" width="36" height="36" alt="OmiiPulse Logo">
        <span class="brand-word">Omii<span class="brand-pulse">Pulse</span></span>
      </a>
      <nav class="desktop-nav" aria-label="Primary navigation">${nav}</nav>
      <div class="nav-actions">
        <button class="theme-toggle" type="button" data-theme-toggle aria-label="Toggle theme" title="Switch dark/light mode">
          ${icon('sun', 'icon theme-icon-sun')}
          ${icon('moon', 'icon theme-icon-moon')}
        </button>
        <a class="btn btn-secondary btn-sm" href="/download/">Release Center</a>
        <a class="btn btn-primary btn-sm" href="${escapeHtml(downloadUrl)}" data-release-href="primary" ${downloadUrl.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>
          <span data-release-field="ctaShortLabel">${escapeHtml(shortBtnLabel)}</span> ${icon('download')}
        </a>
        <button class="mobile-toggle" type="button" data-menu-toggle aria-expanded="false" aria-label="Open navigation" aria-controls="mobile-menu">
          ${icon('menu','icon icon-lg').replace('<svg','<svg data-menu-icon')}
        </button>
      </div>
    </div>
  </header>
  <nav id="mobile-menu" class="mobile-menu" data-mobile-menu aria-label="Mobile navigation">
    ${nav}
    <a class="nav-link text-cyan-400 font-bold" href="${escapeHtml(downloadUrl)}" data-release-href="primary" ${downloadUrl.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>
      <span data-release-field="ctaLabel">${escapeHtml(fullBtnLabel)}</span> ${icon('download')}
    </a>
    <div class="mobile-menu-grid">${mobileExtras}</div>
  </nav>`;
}

function communitySection(heading = 'Stay connected with official OmiiPulse channels.') {
  const tg = communityChannels.telegram;
  const wa = communityChannels.whatsapp;
  const bot = communityChannels.helpdesk;
  return `<div class="community-grid reveal">
    <article class="community-card community-card-primary">
      <div class="flex items-center justify-between gap-3">
        <span class="community-icon community-icon-telegram">${icon('telegram', 'icon icon-lg')}</span>
        <span class="badge badge-cyan">${escapeHtml(tg.badge)}</span>
      </div>
      <h3 class="mt-4">${escapeHtml(tg.name)}</h3>
      <p>${escapeHtml(tg.description)}</p>
      <p class="community-note">${icon('message')} <span>Associated discussion group is accessible natively inside Telegram from the channel.</span></p>
      <a class="btn btn-primary w-full justify-center mt-4" href="${tg.url}" target="_blank" rel="noopener noreferrer" data-community-link="telegram">
        Join Telegram Community ${icon('external')}
      </a>
    </article>

    <article class="community-card">
      <div class="flex items-center justify-between gap-3">
        <span class="community-icon community-icon-whatsapp">${icon('whatsapp', 'icon icon-lg')}</span>
        <span class="badge">${escapeHtml(wa.badge)}</span>
      </div>
      <h3 class="mt-4">${escapeHtml(wa.name)}</h3>
      <p>${escapeHtml(wa.description)}</p>
      <a class="btn btn-secondary w-full justify-center mt-auto" href="${wa.url}" target="_blank" rel="noopener noreferrer" data-community-link="whatsapp">
        Follow WhatsApp Channel ${icon('external')}
      </a>
    </article>

    <article class="community-card">
      <div class="flex items-center justify-between gap-3">
        <span class="community-icon community-icon-bot">${icon('bot', 'icon icon-lg')}</span>
        <span class="badge">${escapeHtml(bot.badge)}</span>
      </div>
      <h3 class="mt-4">${escapeHtml(bot.name)}</h3>
      <p>${escapeHtml(bot.description)}</p>
      <a class="btn btn-secondary w-full justify-center mt-auto" href="${bot.url}" target="_blank" rel="noopener noreferrer" data-community-link="helpdesk">
        Open Helpdesk Bot ${icon('external')}
      </a>
    </article>
  </div>
  <p class="sr-only">${escapeHtml(heading)}</p>`;
}

function contextualCommunityBanner({ eyebrow, title, text, showHelpdesk = false }) {
  const tg = communityChannels.telegram;
  const wa = communityChannels.whatsapp;
  const bot = communityChannels.helpdesk;
  return `<div class="community-banner reveal">
    <div>
      <span class="eyebrow">${escapeHtml(eyebrow)}</span>
      <h3 class="community-banner-title">${escapeHtml(title)}</h3>
      <p class="community-banner-text">${escapeHtml(text)}</p>
    </div>
    <div class="community-banner-actions">
      ${showHelpdesk
    ? `<a class="btn btn-primary btn-sm" href="${bot.url}" target="_blank" rel="noopener noreferrer" data-community-link="helpdesk">${icon('bot')} Open Helpdesk Bot</a>
       <a class="btn btn-secondary btn-sm" href="${tg.url}" target="_blank" rel="noopener noreferrer" data-community-link="telegram">${icon('telegram')} Telegram Channel</a>`
    : `<a class="btn btn-primary btn-sm" href="${tg.url}" target="_blank" rel="noopener noreferrer" data-community-link="telegram">${icon('telegram')} Join Telegram</a>
       <a class="btn btn-secondary btn-sm" href="${wa.url}" target="_blank" rel="noopener noreferrer" data-community-link="whatsapp">${icon('whatsapp')} Follow WhatsApp</a>`}
    </div>
  </div>`;
}

function communityInviteSheet() {
  const tg = communityChannels.telegram;
  const wa = communityChannels.whatsapp;
  return `<aside class="community-sheet" id="community-invite-sheet" data-community-sheet role="dialog" aria-modal="false" aria-labelledby="community-sheet-title" aria-describedby="community-sheet-desc" hidden>
    <div class="community-sheet-head">
      <div class="flex items-center gap-2">
        <span class="community-sheet-icon">${icon('telegram')}</span>
        <strong id="community-sheet-title" class="community-sheet-title">Join the OmiiPulse Community</strong>
      </div>
      <button type="button" class="community-sheet-close" data-community-dismiss aria-label="Dismiss community invitation">
        ${icon('x')}
      </button>
    </div>
    <p id="community-sheet-desc" class="community-sheet-desc">Get verified APK release alerts, NEET study tips, and transparent updates—optional and zero spam.</p>
    <div class="community-sheet-actions">
      <a class="btn btn-primary btn-sm" href="${tg.url}" target="_blank" rel="noopener noreferrer" data-community-cta="telegram">
        Join Telegram Community ${icon('external')}
      </a>
      <a class="btn btn-secondary btn-sm" href="${wa.url}" target="_blank" rel="noopener noreferrer" data-community-cta="whatsapp">
        Follow WhatsApp Channel
      </a>
    </div>
  </aside>`;
}

function footer(release, page) {
  const col = (title,links)=>`<div class="footer-col"><h3>${title}</h3>${links.map(({label,href})=>`<a href="${href}" ${href.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>`).join('')}</div>`;
  const downloadUrl = release ? release.apkUrl : '/download/';
  const footerRelLine = release
    ? `OmiiPulse Android ${release.versionTag} (${release.fileName})`
    : 'Verified GitHub Releases Distribution';
  const stickySub = release
    ? `${release.versionTag} • ${release.isPrerelease ? 'Beta APK' : 'Stable APK'} • ${release.formattedSize}`
    : 'Official Verified APK';
  const showSheet = !['community', 'thank-you', '404'].includes(page?.slug || '');

  return `<footer class="site-footer glass-footer">
    <div class="footer-glow-bar"></div>
    <div class="site-shell-wide footer-main">
      <div class="footer-brand">
        <a class="brand" href="/">
          <img src="/assets/images/logo-mark.svg" width="38" height="38" alt="OmiiPulse Logo">
          <span class="brand-word">Omii<span class="brand-pulse">Pulse</span></span>
        </a>
        <p class="mt-3">A modern, focused digital learning engine for serious NEET preparation. Topic-wise practice, PYQs, performance analytics, daily goals, and cloud synchronization.</p>

        <div class="footer-social-links mt-4" aria-label="Official OmiiPulse community and support channels">
          <a class="footer-social-link" href="${communityChannels.telegram.url}" target="_blank" rel="noopener noreferrer" aria-label="Join OmiiPulse Telegram Channel">${icon('telegram')} <span>Telegram</span></a>
          <a class="footer-social-link" href="${communityChannels.whatsapp.url}" target="_blank" rel="noopener noreferrer" aria-label="Follow OmiiPulse WhatsApp Channel">${icon('whatsapp')} <span>WhatsApp</span></a>
          <a class="footer-social-link" href="${communityChannels.helpdesk.url}" target="_blank" rel="noopener noreferrer" aria-label="Open OmiiPulse Helpdesk Bot on Telegram">${icon('bot')} <span>Helpdesk Bot</span></a>
        </div>
        
        <div class="legal-identity mt-5 glass-card-sm">
          <div class="flex items-center gap-2 mb-2">
            <span class="topbar-dot"></span>
            <strong class="text-white text-xs font-bold">Official Android Distribution:</strong>
          </div>
          <p class="text-xs text-ink-300"><span data-release-field="fileName">${escapeHtml(footerRelLine)}</span><br>Verified via <code>renomerx/omiipulse-releases</code></p>
          <div class="mt-3 pt-3 border-t border-white/10 text-xs text-ink-300">
            <strong class="text-white font-semibold">Business Identity:</strong><br>
            OmiiPulse, operated by Aryan (Renomerx)<br>
            Prayagraj, Uttar Pradesh 211002, India<br>
            Support &amp; Grievances: <a class="text-cyan-400 font-bold" href="mailto:mail@renomerx.is-a.dev">mail@renomerx.is-a.dev</a>
          </div>
        </div>
      </div>
      <div class="footer-links">${col('Company',companyLinks)}${col('Product',productLinks)}${col('Trust',trustLinks)}${col('Legal',legalLinks)}</div>
    </div>
    <div class="site-shell-wide footer-bottom">
      <p>© <span data-current-year>${new Date().getFullYear()}</span> OmiiPulse. All rights reserved.</p>
      <p class="footer-legal-note">Independent educational platform. Not affiliated with NTA, NEET, the Government of India, or any medical college unless explicitly stated in writing.</p>
    </div>
  </footer>
  
  <div class="mobile-sticky-bar" aria-label="Quick APK Download Bar">
    <div class="mobile-sticky-inner">
      <div>
        <span class="text-xs font-bold text-white block">OmiiPulse Android</span>
        <span class="text-xs text-cyan-400 font-medium block" data-release-field="stickySubLabel">${escapeHtml(stickySub)}</span>
      </div>
      <a class="btn btn-primary btn-sm" href="${escapeHtml(downloadUrl)}" data-release-href="primary" ${downloadUrl.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>
        Download APK ${icon('download')}
      </a>
    </div>
  </div>

  ${showSheet ? communityInviteSheet() : ''}
  <button class="scroll-top" type="button" data-scroll-top aria-label="Scroll to top">${icon('arrow-up')}</button>`;
}

const SOFTWARE_APP_SLUGS = new Set(['', 'download', 'features', 'pricing']);

function parseSiteDateIso(value) {
  const ts = Date.parse(`${value} UTC`);
  if (Number.isNaN(ts)) return null;
  return new Date(ts).toISOString().slice(0, 10);
}

function schemaFor(page, releaseSnapshot) {
  const rel = releaseSnapshot?.primary;
  const base = [
    { '@type':'Organization', '@id':`${site.baseUrl}/#organization`, name:site.name, legalName:site.legalDisplayName, url:`${site.baseUrl}/`, logo:`${site.baseUrl}/assets/icons/icon-512.png`, description:site.description, sameAs:[...officialSameAsUrls], founder:{'@type':'Person',name:site.foundedBy,url:site.portfolioUrl}, address:{'@type':'PostalAddress',addressLocality:site.city,addressRegion:site.state,postalCode:site.postalCode,addressCountry:'IN'}, contactPoint:[{'@type':'ContactPoint',contactType:'customer support',email:site.supportEmail,availableLanguage:['English','Hindi']},{'@type':'ContactPoint',contactType:'privacy and grievance',email:site.privacyEmail}], areaServed:{'@type':'Country',name:'India'} },
    { '@type':'WebSite', '@id':`${site.baseUrl}/#website`, url:`${site.baseUrl}/`, name:site.name, publisher:{'@id':`${site.baseUrl}/#organization`}, inLanguage:'en-IN' },
  ];
  if (SOFTWARE_APP_SLUGS.has(page.slug)) {
    const softwareApp = {
      '@type': 'SoftwareApplication',
      '@id': `${site.baseUrl}/#app`,
      name: rel?.isPrerelease ? 'OmiiPulse Android (Beta)' : 'OmiiPulse Android',
      operatingSystem: 'Android',
      applicationCategory: 'EducationalApplication',
      downloadUrl: rel ? rel.apkUrl : `${site.baseUrl}/download/`,
      fileFormat: 'application/vnd.android.package-archive',
      offers: [
        { '@type': 'Offer', name: 'OmiiPulse Free', price: '0', priceCurrency: 'INR' },
        { '@type': 'Offer', name: 'OmiiPulse Pro Annual (365 days)', price: '99', priceCurrency: 'INR' },
      ],
    };
    if (rel) {
      softwareApp.softwareVersion = rel.version;
      softwareApp.fileSize = rel.formattedSize;
      softwareApp.datePublished = rel.publishedAt;
      softwareApp.releaseNotes = rel.releaseNotes;
    }
    base.push(softwareApp);
  }
  if (page.slug) base.push({ '@type':'BreadcrumbList', itemListElement:[
    {'@type':'ListItem',position:1,name:'Home',item:`${site.baseUrl}/`},
    {'@type':'ListItem',position:2,name:page.title.split(' — ')[0],item:`${site.baseUrl}/${page.slug}/`}
  ]});
  if (page.faqSchema) base.push({ '@type':'FAQPage', mainEntity:commonFaqs.map(({q,a})=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}})) });
  return safeJsonForScript({'@context':'https://schema.org','@graph':base});
}

function helpersFor(page, releaseSnapshot) {
  const release = releaseSnapshot?.primary || null;
  return {
    icon, phoneMock, productPhone, studyDashboard, featureCard, carousel, screenshotGallery,
    primary: release,
    releaseSnapshot,
    versionTag: () => release ? release.versionTag : 'Android',
    channelBadge: () => release ? `${release.versionTag} ${release.isPrerelease ? 'Beta' : 'Stable'}` : 'Release Center',
    downloadUrl: () => release ? release.apkUrl : '/download/',
    ctaLabel: () => release ? `Download APK (${release.versionTag})` : 'View Release Center',
    featureVisual: (iconName, title) => featureVisual(iconName, title, release),
    interactiveShowcase: () => interactiveShowcase(release),
    roadmap: (full = false) => roadmap(full, release),
    downloadSummaryCard: () => downloadSummaryCard(release),
    deviceBanner: () => deviceBanner(),
    releaseCenter: () => releaseCenter(releaseSnapshot),
    releaseHistorySection: () => releaseHistorySection(releaseSnapshot),
    installGuide: () => installGuide(release),
    pricingCards: () => pricingCards(release),
    faqList, newsletter, cta, contactForm, deletionForm, communitySection, contextualCommunityBanner, communityChannels,
    pageHero: (eyebrow,title,intro,extra='') => pageHero(page,eyebrow,title,intro,extra),
    legalPage: (title,intro,sections) => legalPage(page,title,intro,sections,release)
  };
}

function renderDocument(page, body, releaseSnapshot) {
  const canonical = page.slug ? `${site.baseUrl}/${page.slug}/` : `${site.baseUrl}/`;
  const title = page.title;
  const description = page.description || site.description;
  const ogImgPath = `${page.ogImage || '/assets/images/og-cover.jpg'}?v=${site.ogVersion}`;
  const ogImgUrl = `${site.baseUrl}${ogImgPath}`;
  const ogImgAlt = page.ogAlt || 'OmiiPulse — Study with clarity. Progress with purpose. NEET preparation platform.';
  const release = releaseSnapshot?.primary || null;
  const embeddedData = page.slug === 'download'
    ? `\n  <script id="omiipulse-release-data" type="application/json">${safeJsonForScript(releaseSnapshot)}</script>`
    : '';

  return `<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  ${page.keywords?`<meta name="keywords" content="${escapeHtml(page.keywords)}">`:''}
  <meta name="author" content="OmiiPulse">
  <meta name="robots" content="${isNonProductionContext ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'}">
  <meta name="theme-color" content="#6938ef">
  <link rel="canonical" href="${canonical}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/assets/icons/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preload" href="/assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/css/site.css">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="OmiiPulse">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ogImgUrl}">
  <meta property="og:image:secure_url" content="${ogImgUrl}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeHtml(ogImgAlt)}">
  <meta property="og:locale" content="en_IN">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${ogImgUrl}">
  <meta name="twitter:image:alt" content="${escapeHtml(ogImgAlt)}">
  <script type="application/ld+json">${schemaFor(page, releaseSnapshot)}</script>${embeddedData}
  <script type="module" src="/assets/js/main.js"></script>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  ${header(page, release)}
  <main id="main-content">${body}</main>
  ${footer(release, page)}
</body>
</html>`;
}

function specialPage({slug,title,description,content,noIndex=false}, releaseSnapshot) {
  const page = {slug,navKey:'',title,description};
  let html = renderDocument(page,content,releaseSnapshot);
  if (noIndex && !isNonProductionContext) html = html.replace('content="index, follow, max-image-preview:large"','content="noindex, follow"');
  return {page,html};
}

async function build() {
  const releaseSnapshot = await loadBuildReleaseSnapshot();

  await rm(out,{recursive:true,force:true});
  await mkdir(out,{recursive:true});
  await cp(staticDir,out,{recursive:true});
  await mkdir(path.join(out,'assets','css'),{recursive:true});

  for (const page of allPages) {
    faqCounter = 0;
    const body = page.render(helpersFor(page, releaseSnapshot));
    const html = renderDocument(page, body, releaseSnapshot);
    const dir = page.slug ? path.join(out,page.slug) : out;
    await mkdir(dir,{recursive:true});
    await writeFile(path.join(dir,'index.html'),html);
  }

  const thankYou = specialPage({slug:'thank-you',title:'Thank You — OmiiPulse',description:'Your request has been received by OmiiPulse.',noIndex:true,content:`<section class="not-found"><div class="site-shell"><span class="badge badge-cyan">Request received</span><h1 class="title-lg mt-6">Thank you for reaching out.</h1><p class="lede mx-auto mt-5">Your form was submitted. Keep a copy of any relevant reference information and return to the official website for product updates.</p><div class="hero-actions justify-center"><a class="btn btn-primary" href="/">Return home ${icon('arrow-right')}</a><a class="btn btn-secondary" href="/support/">Visit support</a></div></div></section>`}, releaseSnapshot);
  await mkdir(path.join(out,'thank-you'),{recursive:true});
  await writeFile(path.join(out,'thank-you','index.html'),thankYou.html);

  const notFound = specialPage({slug:'404',title:'Page Not Found — OmiiPulse',description:'The requested OmiiPulse page could not be found.',noIndex:true,content:`<section class="not-found"><div class="site-shell"><div class="not-found-code">404</div><h1 class="title-md mt-8">This page missed the study plan.</h1><p class="lede mx-auto mt-4">The link may be outdated or the page may have moved. Use the official navigation to continue.</p><div class="hero-actions justify-center"><a class="btn btn-primary" href="/">Return home ${icon('arrow-right')}</a><a class="btn btn-secondary" href="/support/">Get support</a></div></div></section>`}, releaseSnapshot);
  await writeFile(path.join(out,'404.html'),notFound.html);

  const releaseDateIso = releaseSnapshot?.primary?.publishedAt
    ? releaseSnapshot.primary.publishedAt.slice(0, 10)
    : null;
  const siteDateIso = parseSiteDateIso(site.lastUpdated);

  const sitemapEntries = allPages.map((page) => {
    const loc = `${site.baseUrl}${page.slug ? `/${page.slug}/` : '/'}`;
    const isDynamic = page.slug === '' || page.slug === 'download';
    const lastmod = (isDynamic && releaseDateIso) ? releaseDateIso : siteDateIso;
    const freq = isDynamic ? 'weekly' : 'monthly';
    const priority = page.slug === '' ? '1.0' : (page.slug === 'download' ? '0.9' : '0.7');
    const lastmodTag = lastmod ? `<lastmod>${lastmod}</lastmod>` : '';
    return `  <url><loc>${loc}</loc>${lastmodTag}<changefreq>${freq}</changefreq><priority>${priority}</priority></url>`;
  });
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries.join('\n')}\n</urlset>\n`;
  await writeFile(path.join(out,'sitemap.xml'),sitemap);

  await writeFile(path.join(out,'robots.txt'),`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /.netlify/\n\nSitemap: ${site.baseUrl}/sitemap.xml\n`);
  await writeFile(path.join(out,'_redirects'),`/api/releases /.netlify/functions/releases 200\n/home / 301\n/privacy /privacy-policy/ 301\n/terms /terms-and-conditions/ 301\n`);

  console.log(`Generated ${allPages.length + 2} HTML pages in ${out} (release source: ${releaseSnapshot.source}, primary: ${releaseSnapshot.primary?.versionTag || 'none'})`);
}

await build();
