export function initShowcase() {
  const container = document.querySelector('[data-interactive-showcase]');
  if (!container) return;

  const tabs = container.querySelectorAll('[data-showcase-tab]');
  const panels = container.querySelectorAll('[data-showcase-panel]');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-showcase-tab');
      if (!targetId) return;

      tabs.forEach((t) => {
        const isActive = t === tab;
        t.classList.toggle('is-active', isActive);
        t.setAttribute('aria-selected', String(isActive));
      });

      panels.forEach((panel) => {
        const isTarget = panel.getAttribute('data-showcase-panel') === targetId;
        panel.classList.toggle('is-active', isTarget);
      });
    });
  });
}
