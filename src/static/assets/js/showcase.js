export function initShowcase() {
  const container = document.querySelector('[data-interactive-showcase]');
  if (!container) return;

  const tabs = [...container.querySelectorAll('[data-showcase-tab]')];
  const panels = [...container.querySelectorAll('[data-showcase-panel]')];

  function activate(tab) {
    const targetId = tab.getAttribute('data-showcase-tab');
    if (!targetId) return;

    tabs.forEach((t) => {
      const isActive = t === tab;
      t.classList.toggle('is-active', isActive);
      t.setAttribute('aria-selected', String(isActive));
      t.setAttribute('tabindex', isActive ? '0' : '-1');
    });

    panels.forEach((panel) => {
      const isTarget = panel.getAttribute('data-showcase-panel') === targetId;
      panel.classList.toggle('is-active', isTarget);
    });
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', (e) => {
      let nextIdx = idx;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;
      else return;
      e.preventDefault();
      tabs[nextIdx].focus();
      activate(tabs[nextIdx]);
    });
  });
}
