import { cp, mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, apkConfig, primaryNav, companyLinks, productLinks, trustLinks, legalLinks } from '../src/content/site.mjs';
import { pages, commonFaqs } from '../src/content/pages.mjs';
import { legalPages } from '../src/content/legal.mjs';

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

const icon = (name, className = 'icon') => `<svg class="${className}" aria-hidden="true"><use href="/assets/icons/sprite.svg#${name}"></use></svg>`;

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

function featureVisual(iconName, title) {
  return `<div class="mock-window"><div class="mock-head"><i></i><i></i><i></i><span class="ml-auto badge badge-cyan">${apkConfig.version} Feature</span></div><div class="mock-body"><div class="flex items-center gap-3 mb-5"><span class="card-icon !mb-0">${icon(iconName,'icon icon-lg')}</span><div><span class="tiny-label">OmiiPulse Android</span><strong class="block mt-1">${title}</strong></div></div><div class="mock-row purple w-4/5"></div><div class="mock-row w-full"></div><div class="mock-row w-2/3"></div><div class="grid-2 mt-6"><div class="rounded-xl bg-brand-50 min-h-24 p-4"><span class="tiny-label">Next action</span><div class="mock-row purple mt-4"></div></div><div class="rounded-xl bg-ink-50 min-h-24 p-4"><span class="tiny-label">Progress cue</span><div class="mock-row mt-4"></div></div></div></div></div>`;
}

function interactiveShowcase() {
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
        <button class="showcase-tab ${idx === 0 ? 'is-active' : ''}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" aria-controls="showcase-panel-${tab.id}" id="showcase-tab-${tab.id}" data-showcase-tab="${tab.id}">
          <span>${tab.label}</span>
        </button>
      `).join('')}
    </div>
    
    <div class="showcase-stage">
      ${tabs.map((tab, idx) => `
        <div class="showcase-panel ${idx === 0 ? 'is-active' : ''}" id="showcase-panel-${tab.id}" role="tabpanel" aria-labelledby="showcase-tab-${tab.id}" data-showcase-panel="${tab.id}">
          <div class="showcase-content-grid">
            <div class="showcase-text">
              <span class="badge badge-cyan mb-4">${apkConfig.releaseName}</span>
              <h3 class="title-md text-white mt-2">${tab.title}</h3>
              <p class="lede mt-3 text-ink-300">${tab.desc}</p>
              <div class="flex items-center gap-4 mt-6">
                <a class="btn btn-primary btn-sm" href="${apkConfig.downloadUrl}" target="_blank" rel="noopener noreferrer">
                  Download APK (${apkConfig.version}) ${icon('download')}
                </a>
                <a class="btn btn-secondary btn-sm" href="/download/">
                  Installation Guide ${icon('arrow-right')}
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

function carousel() {
  const slides = [
    ['Build a focused practice set.','Choose a chapter, filter by topic and set the question count before starting a session.','/assets/images/product/practice-topics.webp','OmiiPulse topic-wise practice setup screen'],
    ['Stay inside the question.','A distraction-free session keeps the timer, navigation, bookmark controls and answer choices within reach.','/assets/images/product/question-session.webp','OmiiPulse timed question session'],
    ['Turn completion into feedback.','Review score, accuracy, correct and incorrect responses, grade and performance breakdown after a test.','/assets/images/product/test-results.webp','OmiiPulse test result and performance breakdown']
  ];
  return `<div class="carousel reveal" data-carousel aria-roledescription="carousel" aria-label="Product screen 1 of 3"><div class="carousel-viewport"><div class="carousel-track" data-carousel-track data-index="0">${slides.map(([title,text,src,alt],index)=>`<article class="carousel-slide" data-carousel-slide aria-hidden="${index !== 0}"><div class="preview-card"><div class="preview-copy"><span class="badge badge-cyan">${apkConfig.version} • Screen ${index+1}</span><h3 class="mt-5">${title}</h3><p>${text}</p></div><div class="device-showcase"><div class="device-frame"><img src="${src}" width="606" height="1280" loading="lazy" alt="${alt}"></div></div></div></article>`).join('')}</div></div><div class="carousel-controls"><button class="carousel-btn" type="button" data-carousel-prev aria-label="Previous screenshot">${icon('arrow-left')}</button>${slides.map((_,i)=>`<button class="carousel-dot${i===0?' is-active':''}" type="button" data-carousel-dot aria-label="Show screenshot ${i+1}" aria-current="${i===0?'true':'false'}"></button>`).join('')}<button class="carousel-btn" type="button" data-carousel-next aria-label="Next screenshot">${icon('arrow-right')}</button></div></div>`;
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

function roadmap(full = false) {
  const items = [
    ['Now','Official APK Release','Topic-wise practice, PYQs, test results, goals, XP, leaderboards, saved questions, analytics and cloud accounts via Android APK v1.1.2.','current'],
    ['Next','Platform Polish & Content','Content expansion, performance tuning, support operations and broader distribution channels.','future'],
    ['Later','Intelligent Study Tools','AI-assisted study features after accuracy, safety, disclosure and learner-value review.','future'],
    ['Future','Platform Growth','Deeper community features, institutional partners, new exam categories and cross-platform clients.','future']
  ];
  const visible = full ? items : items.slice(0,3);
  return `<div class="roadmap reveal" aria-label="OmiiPulse roadmap">${visible.map(([label,title,text,status])=>`<article class="roadmap-item"><div class="roadmap-marker ${status === 'future' ? 'future' : ''}">${status === 'current' ? icon('check') : label.slice(0,1)}</div><div class="roadmap-content"><span class="badge ${status==='current'?'badge-cyan':''}">${label}</span><h3 class="mt-3">${title}</h3><p>${text}</p></div></article>`).join('')}</div>`;
}

function downloadCard() {
  return `<div class="download-release-card reveal" aria-label="OmiiPulse Official Software Release Presentation">
    <div class="release-card-header">
      <div class="flex items-center gap-3">
        <span class="release-platform-badge">${icon('download')} Android</span>
        <span class="badge badge-cyan">${apkConfig.version} Stable</span>
      </div>
      <span class="release-tag font-bold text-xs text-brand-300">Official Web Distribution</span>
    </div>

    <div class="release-card-body">
      <div class="release-main-info">
        <h2 class="text-2xl font-black text-white">${apkConfig.releaseName}</h2>
        <p class="text-sm text-ink-300 mt-2">Official release file for Android devices. Includes complete topic-wise practice, PYQ library, mistake vault, daily goals, XP, and cloud sync.</p>
      </div>

      <div class="release-meta-grid">
        <div class="meta-item"><span class="meta-label">File Name</span><strong class="meta-val">${apkConfig.fileName}</strong></div>
        <div class="meta-item"><span class="meta-label">Version</span><strong class="meta-val">${apkConfig.version}</strong></div>
        <div class="meta-item"><span class="meta-label">Platform</span><strong class="meta-val">${apkConfig.platform} (${apkConfig.minAndroidVersion})</strong></div>
        <div class="meta-item"><span class="meta-label">Source</span><strong class="meta-val">Official Google Drive Host</strong></div>
      </div>

      <div class="release-action-block">
        <a class="btn btn-primary btn-lg w-full text-center justify-center py-4" href="${apkConfig.downloadUrl}" target="_blank" rel="noopener noreferrer">
          ${icon('download', 'icon icon-lg')}
          <span>Download APK (${apkConfig.version})</span>
        </a>
        <p class="release-note mt-3 text-xs text-center text-ink-400">
          Direct secure link to Google Drive storage: <code class="text-cyan-400 font-mono text-[11px]">${apkConfig.downloadUrl}</code>
        </p>
      </div>
    </div>
  </div>`;
}

function installGuide() {
  const steps = [
    {
      num: '01',
      title: 'Download the Official APK',
      desc: 'Tap the <strong>Download APK</strong> button on this official website. Your browser will download <code>OmiiPulse_v1.1.2.apk</code> directly from our official Google Drive source.',
      icon: 'download'
    },
    {
      num: '02',
      title: 'Open the APK File',
      desc: 'When the download completes, tap the notification in your status bar or locate <code>OmiiPulse_v1.1.2.apk</code> in your browser Downloads / Files app.',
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
      desc: 'Launch OmiiPulse from your app drawer, sign in with your Google account, and start your focused NEET practice immediately!',
      icon: 'sparkles'
    }
  ];

  return `<div class="install-guide-section reveal" id="install-guide">
    <div class="section-head center mb-8">
      <span class="eyebrow">Step-by-step setup</span>
      <h2 class="title-lg text-white">How to Install OmiiPulse on Android</h2>
      <p class="lede">Follow these 5 simple steps to safely install and start using OmiiPulse on any Android phone.</p>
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
            OmiiPulse is currently distributed directly through its official website (<code class="text-cyan-400">omiipulse.netlify.app</code>). Always ensure you download the APK only from our verified Google Drive link. Never download modified or repackaged copies from third-party forums or unknown file-sharing links.
          </p>
        </div>
      </div>
    </div>
  </div>`;
}

function pricingCards() {
  return `<div class="pricing-grid">
    <article class="price-card reveal"><span class="badge badge-cyan">Core Access</span><h3 class="price-name mt-5">OmiiPulse Free</h3><div class="price-value">₹0 <small>• no payment required</small></div><p class="price-description">Ongoing access to core NEET preparation tools while the Free tier remains available under the Terms.</p><ul class="list-check"><li><span class="check-bullet">${icon('check')}</span><span>Daily and topic-wise practice sessions</span></li><li><span class="check-bullet">${icon('check')}</span><span>Core PYQs, basic analytics and progress tracking</span></li><li><span class="check-bullet">${icon('check')}</span><span>Daily goals, XP, levels, leaderboard &amp; cloud sync</span></li></ul><a class="btn btn-secondary" href="${apkConfig.downloadUrl}" target="_blank" rel="noopener noreferrer">Download Free APK (${apkConfig.version})</a></article>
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
  return `<div class="cta-panel reveal" aria-labelledby="${titleId}"><h2 id="${titleId}">${title}</h2><p>${text}</p>${includeNewsletter ? newsletter('homepage-updates') : `<div class="cta-actions"><a class="btn btn-primary" href="${primary[1]}" ${primary[1].startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>${primary[0]} ${icon('download')}</a><a class="btn btn-secondary" href="${secondary[1]}">${secondary[0]}</a></div>`}</div>`;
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

function legalPage(page, title, intro, sections) {
  const pageIntro = pageHero(page, 'Legal, trust & transparency', title, intro);
  const toc = sections.map(([id,heading])=>`<a href="#${id}">${heading}</a>`).join('');
  const body = sections.map(([id,heading,content])=>`<section aria-labelledby="${id}"><h2 id="${id}">${heading}</h2>${content}</section>`).join('');
  return `${pageIntro}<section class="section"><div class="site-shell prose-wrap"><aside class="prose-nav" aria-label="On this page"><div class="prose-nav-inner"><strong>On this page</strong>${toc}</div></aside><article class="legal-prose"><div class="legal-meta"><span><strong>Effective:</strong> ${site.effectiveDate}</span><span><strong>Last updated:</strong> ${site.lastUpdated}</span><span><strong>Jurisdiction:</strong> India</span></div><div class="legal-note"><p class="m-0 text-sm"><strong>Plain-language status:</strong> OmiiPulse is an independent EdTech platform. Official Android APK version <code>${apkConfig.version}</code> is available for direct web download. OmiiPulse Free and the fixed-term Pro Annual early-access plan are described in these policies; eligible payments are processed through Cashfree Payments.</p></div>${body}<div class="policy-contact"><strong>Need help with this document?</strong><p>Use the <a href="/contact/">official Contact page</a> and select the relevant request type.</p></div></article></div></section>`;
}

function header(page) {
  const nav = primaryNav.map(({label,href})=>`<a class="nav-link" href="${href}"${page.navKey===href.split('/')[1]?' aria-current="page"':''}>${label}</a>`).join('');
  const mobileExtras = [...productLinks, ...trustLinks].filter((item,index,array)=>array.findIndex(x=>x.href===item.href)===index).map(({label,href})=>`<a href="${href}">${label}</a>`).join('');
  return `<div class="topbar">
    <div class="site-shell topbar-inner">
      <span class="topbar-dot"></span>
      <span>Official OmiiPulse Android APK ${apkConfig.version} is live — Direct Web Download Available</span>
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
        <a class="btn btn-secondary btn-sm" href="/download/">Install Guide</a>
        <a class="btn btn-primary btn-sm" href="${apkConfig.downloadUrl}" target="_blank" rel="noopener noreferrer">
          Download APK ${apkConfig.version} ${icon('download')}
        </a>
        <button class="mobile-toggle" type="button" data-menu-toggle aria-expanded="false" aria-label="Open navigation" aria-controls="mobile-menu">
          ${icon('menu','icon icon-lg').replace('<svg','<svg data-menu-icon')}
        </button>
      </div>
    </div>
  </header>
  <nav id="mobile-menu" class="mobile-menu" data-mobile-menu aria-label="Mobile navigation">
    ${nav}
    <a class="nav-link text-cyan-400 font-bold" href="${apkConfig.downloadUrl}" target="_blank" rel="noopener noreferrer">
      Download APK (${apkConfig.version}) ${icon('download')}
    </a>
    <div class="mobile-menu-grid">${mobileExtras}</div>
  </nav>`;
}

function footer() {
  const col = (title,links)=>`<div class="footer-col"><h3>${title}</h3>${links.map(({label,href})=>`<a href="${href}" ${href.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>`).join('')}</div>`;
  return `<footer class="site-footer glass-footer">
    <div class="footer-glow-bar"></div>
    <div class="site-shell-wide footer-main">
      <div class="footer-brand">
        <a class="brand" href="/">
          <img src="/assets/images/logo-mark.svg" width="38" height="38" alt="OmiiPulse Logo">
          <span class="brand-word">Omii<span class="brand-pulse">Pulse</span></span>
        </a>
        <p class="mt-3">A modern, focused digital learning engine for serious NEET preparation. Topic-wise practice, PYQs, performance analytics, daily goals, and cloud synchronization.</p>
        
        <div class="legal-identity mt-5 glass-card-sm">
          <div class="flex items-center gap-2 mb-2">
            <span class="topbar-dot"></span>
            <strong class="text-white text-xs font-bold">Official Android Release:</strong>
          </div>
          <p class="text-xs text-ink-300">OmiiPulse Android ${apkConfig.version} (<code>${apkConfig.fileName}</code>)<br>Direct Web Host Distribution</p>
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
        <span class="text-xs text-cyan-400 font-medium block">${apkConfig.version} • Direct APK</span>
      </div>
      <a class="btn btn-primary btn-sm" href="${apkConfig.downloadUrl}" target="_blank" rel="noopener noreferrer">
        Download APK ${icon('download')}
      </a>
    </div>
  </div>

  <button class="scroll-top" type="button" data-scroll-top aria-label="Scroll to top">${icon('arrow-up')}</button>`;
}

function schemaFor(page) {
  const base = [
    { '@type':'Organization', '@id':`${site.baseUrl}/#organization`, name:site.name, legalName:site.legalDisplayName, url:`${site.baseUrl}/`, logo:`${site.baseUrl}/assets/icons/icon-512.png`, description:site.description, founder:{'@type':'Person',name:site.foundedBy,url:site.portfolioUrl}, address:{'@type':'PostalAddress',addressLocality:site.city,addressRegion:site.state,postalCode:site.postalCode,addressCountry:'IN'}, contactPoint:[{'@type':'ContactPoint',contactType:'customer support',email:site.supportEmail,availableLanguage:['English','Hindi']},{'@type':'ContactPoint',contactType:'privacy and grievance',email:site.privacyEmail}], areaServed:{'@type':'Country',name:'India'} },
    { '@type':'WebSite', '@id':`${site.baseUrl}/#website`, url:`${site.baseUrl}/`, name:site.name, publisher:{'@id':`${site.baseUrl}/#organization`}, inLanguage:'en-IN' },
    { '@type':'SoftwareApplication', '@id':`${site.baseUrl}/#app`, name:'OmiiPulse Android', operatingSystem:'Android', applicationCategory:'EducationalApplication', softwareVersion:apkConfig.version, downloadUrl:apkConfig.downloadUrl, fileFormat:'application/vnd.android.package-archive', offers:{'@type':'Offer',price:'0',priceCurrency:'INR'} }
  ];
  if (page.slug) base.push({ '@type':'BreadcrumbList', itemListElement:[
    {'@type':'ListItem',position:1,name:'Home',item:`${site.baseUrl}/`},
    {'@type':'ListItem',position:2,name:page.title.split(' — ')[0],item:`${site.baseUrl}/${page.slug}/`}
  ]});
  if (page.faqSchema) base.push({ '@type':'FAQPage', mainEntity:commonFaqs.map(({q,a})=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}})) });
  return JSON.stringify({'@context':'https://schema.org','@graph':base});
}

function helpersFor(page) {
  return {
    icon, phoneMock, productPhone, studyDashboard, featureCard, featureVisual, interactiveShowcase, carousel, screenshotGallery, roadmap, downloadCard, installGuide, pricingCards, faqList, newsletter, cta, contactForm, deletionForm,
    pageHero: (eyebrow,title,intro,extra='') => pageHero(page,eyebrow,title,intro,extra),
    legalPage: (title,intro,sections) => legalPage(page,title,intro,sections)
  };
}


function renderDocument(page, body) {
  const canonical = page.slug ? `${site.baseUrl}/${page.slug}/` : `${site.baseUrl}/`;
  const title = page.title;
  const description = page.description || site.description;
  return `<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  ${page.keywords?`<meta name="keywords" content="${escapeHtml(page.keywords)}">`:''}
  <meta name="author" content="OmiiPulse">
  <meta name="robots" content="index, follow, max-image-preview:large">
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
  <meta property="og:image" content="${site.baseUrl}/assets/images/og-cover.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:locale" content="en_IN">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${site.baseUrl}/assets/images/og-cover.png">
  <script type="application/ld+json">${schemaFor(page)}</script>
  <script type="module" src="/assets/js/main.js"></script>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  ${header(page)}
  <main id="main-content">${body}</main>
  ${footer()}
</body>
</html>`;
}

function specialPage({slug,title,description,content,noIndex=false}) {
  const page = {slug,navKey:'',title,description};
  let html = renderDocument(page,content);
  if (noIndex) html = html.replace('content="index, follow, max-image-preview:large"','content="noindex, follow"');
  return {page,html};
}

async function generateImages() {
  const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#07111f"/><stop offset=".55" stop-color="#14213b"/><stop offset="1" stop-color="#251660"/></linearGradient><linearGradient id="g"><stop stop-color="#987cff"/><stop offset="1" stop-color="#22d3d6"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="70"/></filter></defs><rect width="1200" height="630" fill="url(#bg)"/><circle cx="940" cy="110" r="210" fill="#22d3d6" opacity=".12" filter="url(#b)"/><circle cx="210" cy="80" r="240" fill="#7c5cff" opacity=".2" filter="url(#b)"/><g transform="translate(95 105)"><rect width="82" height="82" rx="24" fill="#fff"/><path d="M63 34A22 22 0 1 0 64 50" fill="none" stroke="url(#g)" stroke-width="10" stroke-linecap="round"/><path d="M21 43h11l4-9 7 20 5-11h17" fill="none" stroke="#06b6bb" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g><text x="200" y="165" fill="#fff" font-family="Inter,Arial,sans-serif" font-size="58" font-weight="800">Omii<tspan fill="#987cff">Pulse</tspan></text><text x="95" y="315" fill="#fff" font-family="Inter,Arial,sans-serif" font-size="72" font-weight="800">Study with clarity.</text><text x="95" y="395" fill="url(#g)" font-family="Inter,Arial,sans-serif" font-size="72" font-weight="800">Progress with purpose.</text><text x="98" y="475" fill="#b3bfd0" font-family="Inter,Arial,sans-serif" font-size="28">A focused digital learning platform for NEET preparation.</text><g opacity=".7" fill="none" stroke="url(#g)" stroke-width="3"><path d="M905 250c80 85-20 180 85 275"/><path d="M1030 250c-80 85 20 180-85 275"/></g></svg>`;
  await writeFile(path.join(out,'assets','images','og-cover.svg'),ogSvg);
}

async function build() {
  await rm(out,{recursive:true,force:true});
  await mkdir(out,{recursive:true});
  await cp(staticDir,out,{recursive:true});
  await mkdir(path.join(out,'assets','css'),{recursive:true});
  await generateImages();

  for (const page of allPages) {
    faqCounter = 0;
    const body = page.render(helpersFor(page));
    const html = renderDocument(page,body);
    const dir = page.slug ? path.join(out,page.slug) : out;
    await mkdir(dir,{recursive:true});
    await writeFile(path.join(dir,'index.html'),html);
  }

  const thankYou = specialPage({slug:'thank-you',title:'Thank You — OmiiPulse',description:'Your request has been received by OmiiPulse.',noIndex:true,content:`<section class="not-found"><div class="site-shell"><span class="badge badge-cyan">Request received</span><h1 class="title-lg mt-6">Thank you for reaching out.</h1><p class="lede mx-auto mt-5">Your form was submitted. Keep a copy of any relevant reference information and return to the official website for product updates.</p><div class="hero-actions justify-center"><a class="btn btn-primary" href="/">Return home ${icon('arrow-right')}</a><a class="btn btn-secondary" href="/support/">Visit support</a></div></div></section>`});
  await mkdir(path.join(out,'thank-you'),{recursive:true});
  await writeFile(path.join(out,'thank-you','index.html'),thankYou.html);

  const notFound = specialPage({slug:'404',title:'Page Not Found — OmiiPulse',description:'The requested OmiiPulse page could not be found.',noIndex:true,content:`<section class="not-found"><div class="site-shell"><div class="not-found-code">404</div><h1 class="title-md mt-8">This page missed the study plan.</h1><p class="lede mx-auto mt-4">The link may be outdated or the page may have moved. Use the official navigation to continue.</p><div class="hero-actions justify-center"><a class="btn btn-primary" href="/">Return home ${icon('arrow-right')}</a><a class="btn btn-secondary" href="/support/">Get support</a></div></div></section>`});
  await writeFile(path.join(out,'404.html'),notFound.html);

  const urls = allPages.map(page=>`${site.baseUrl}${page.slug?`/${page.slug}/`:'/'}`);
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url,index)=>`  <url><loc>${url}</loc><lastmod>2026-07-25</lastmod><changefreq>${index===0?'weekly':'monthly'}</changefreq><priority>${index===0?'1.0':'0.7'}</priority></url>`).join('\n')}\n</urlset>\n`;
  await writeFile(path.join(out,'sitemap.xml'),sitemap);
  await writeFile(path.join(out,'robots.txt'),`User-agent: *\nAllow: /\nDisallow: /thank-you/\n\nSitemap: ${site.baseUrl}/sitemap.xml\n`);
  await writeFile(path.join(out,'_redirects'),`/home / 301\n/privacy /privacy-policy/ 301\n/terms /terms-and-conditions/ 301\n`);

  console.log(`Generated ${allPages.length + 2} HTML pages in ${out}`);
}

await build();
