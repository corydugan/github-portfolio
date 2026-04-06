/**
 * Project gallery filtering
 * Reads data-tags from .project-card elements, toggles visibility via data-hidden attribute.
 * Syncs filter state to URL hash.
 */

(function () {
  function init() {
    const pills = document.querySelectorAll('.filter-pill');
    const cards = document.querySelectorAll('.project-card');
    if (!pills.length || !cards.length) return;

    let activeFilter = getHashFilter() || 'all';

    function getHashFilter() {
      const hash = window.location.hash;
      if (!hash) return null;
      const match = hash.match(/tag=([^&]+)/);
      return match ? decodeURIComponent(match[1]) : null;
    }

    function applyFilter(tag) {
      activeFilter = tag;

      pills.forEach((pill) => {
        pill.classList.toggle('filter-pill--active', pill.dataset.filter === tag);
      });

      cards.forEach((card) => {
        if (tag === 'all') {
          card.dataset.hidden = 'false';
        } else {
          const tags = (card.dataset.tags || '').split(',').map((t) => t.trim());
          card.dataset.hidden = tags.includes(tag) ? 'false' : 'true';
        }
      });

      // Update URL hash
      if (tag === 'all') {
        history.replaceState(null, '', window.location.pathname);
      } else {
        history.replaceState(null, '', `#tag=${encodeURIComponent(tag)}`);
      }
    }

    pills.forEach((pill) => {
      pill.addEventListener('click', () => applyFilter(pill.dataset.filter));
    });

    // Apply initial filter from hash
    applyFilter(activeFilter);

    // Listen for hash changes (back/forward)
    window.addEventListener('hashchange', () => {
      const tag = getHashFilter() || 'all';
      applyFilter(tag);
    });
  }

  // Run on DOM ready (filters are inline, not loaded via components.js)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
