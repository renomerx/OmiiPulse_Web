import { initNavigation } from './navigation.js';
import { initFaq, initReveal, initParallax, initScrollTop, setDynamicValues } from './interactions.js';
import { initCarousels } from './carousel.js';
import { initShowcase } from './showcase.js';
import { initTheme } from './theme.js';
import { initReleases } from './releases.js';
import { initCommunityInvite } from './community.js';

function boot() {
  document.documentElement.classList.add('js-ready');
  initTheme();
  initNavigation();
  initFaq();
  initReveal();
  initParallax();
  initScrollTop();
  initCarousels();
  initShowcase();
  initReleases();
  initCommunityInvite();
  setDynamicValues();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
