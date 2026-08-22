import { initNavigation } from './navigation.js';
import { initFaq, initReveal, initScrollTop, setDynamicValues } from './interactions.js';
import { initCarousels } from './carousel.js';
import { initShowcase } from './showcase.js';
import { initTheme } from './theme.js';

function boot() {
  document.documentElement.classList.add('js-ready');
  initTheme();
  initNavigation();
  initFaq();
  initReveal();
  initScrollTop();
  initCarousels();
  initShowcase();
  setDynamicValues();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
