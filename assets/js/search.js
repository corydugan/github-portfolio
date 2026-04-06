/**
 * Client-side search
 * Loads search-index.json and filters by token matching.
 * Triggered by Cmd/Ctrl+K or clicking the search button.
 */

(function () {
  let index = null;
  let modal = null;
  let input = null;
  let results = null;

  async function loadIndex() {
    if (index) return index;
    try {
      const res = await fetch('/github-portfolio/assets/js/search-index.json');
      if (res.ok) index = await res.json();
    } catch {
      index = [];
    }
    return index;
  }

  function search(query) {
    if (!index || !query.trim()) return [];
    const tokens = query.toLowerCase().split(/\s+/);
    return index.filter((item) => {
      const text = `${item.title} ${item.content} ${(item.tags || []).join(' ')}`.toLowerCase();
      return tokens.every((t) => text.includes(t));
    }).slice(0, 10);
  }

  function renderResults(items, query) {
    if (!results) return;
    if (!query.trim()) {
      results.innerHTML = '<div class="search-modal__empty">Start typing to search...</div>';
      return;
    }
    if (items.length === 0) {
      results.innerHTML = '<div class="search-modal__empty">No results found.</div>';
      return;
    }
    results.innerHTML = items.map((item) =>
      `<a class="search-modal__result" href="${item.url}">
        <div class="search-modal__result-title">${item.title}</div>
        <div class="search-modal__result-desc">${item.content}</div>
      </a>`
    ).join('');
  }

  function openModal() {
    if (!modal) return;
    modal.classList.add('search-modal--open');
    loadIndex();
    if (input) {
      input.value = '';
      input.focus();
    }
    if (results) {
      results.innerHTML = '<div class="search-modal__empty">Start typing to search...</div>';
    }
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('search-modal--open');
  }

  document.addEventListener('components:loaded', () => {
    modal = document.querySelector('.search-modal');
    input = document.querySelector('.search-modal__input');
    results = document.querySelector('.search-modal__results');

    if (input) {
      input.addEventListener('input', async () => {
        await loadIndex();
        const items = search(input.value);
        renderResults(items, input.value);
      });
    }

    // Close on backdrop click
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        openModal();
      }
    });

    // Search trigger button
    const trigger = document.querySelector('.search-trigger');
    if (trigger) trigger.addEventListener('click', openModal);
  });
})();
