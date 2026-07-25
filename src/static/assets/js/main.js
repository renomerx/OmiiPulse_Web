import { initNavigation } from './navigation.js';
import { initFaq, initReveal, initScrollTop, setDynamicValues } from './interactions.js';
import { initCarousels } from './carousel.js';

function boot() {
  document.documentElement.classList.add('js-ready');
  initNavigation();
  initFaq();
  initReveal();
  initScrollTop();
  initCarousels();
  setDynamicValues();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
