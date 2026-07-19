/**
 * Shared component loader
 * Loads nav, footer, and search modal HTML fragments via fetch()
 * and marks the current page's nav link as active.
 */

(function () {
  const components = [
    { id: 'site-nav', src: '/github-portfolio/components/nav.html' },
    { id: 'site-footer', src: '/github-portfolio/components/footer.html' },
    { id: 'search-modal', src: '/github-portfolio/components/search-modal.html' },
  ];

  async function loadComponent({ id, src }) {
    const el = document.getElementById(id);
    if (!el) return;

    try {
      const res = await fetch(src);
      if (!res.ok) return;
      el.innerHTML = await res.text();
    } catch {
      // Component file not found — fail silently
    }
  }

  function setActiveNav() {
    const path = window.location.pathname;
    const links = document.querySelectorAll('.nav__link');

    links.forEach((link) => {
      const href = link.getAttribute('href');
      if (!href) return;

      // Home page
      if (href.endsWith('/github-portfolio/') && (path === '/github-portfolio/' || path === '/github-portfolio/index.html')) {
        link.classList.add('nav__link--active');
      }
      // Section pages — match if path starts with href
      else if (!href.endsWith('/github-portfolio/') && path.startsWith(href.replace(/index\.html$/, ''))) {
        link.classList.add('nav__link--active');
      }
    });
  }

  function setupMobileMenu() {
    const toggle = document.querySelector('.nav__menu-toggle');
    const links = document.querySelector('.nav__links');
    if (!toggle || !links) return;

    toggle.addEventListener('click', () => {
      links.classList.toggle('nav__links--open');
      const isOpen = links.classList.contains('nav__links--open');
      toggle.setAttribute('aria-expanded', isOpen);
    });
  }

  function setFooterYear() {
    const el = document.getElementById('footer-year');
    if (el) el.textContent = new Date().getFullYear();
  }

  // Load all components, then run post-load setup
  Promise.all(components.map(loadComponent)).then(() => {
    setActiveNav();
    setupMobileMenu();
    setFooterYear();

    // Dispatch event so other scripts (theme.js, search.js) can hook in
    document.dispatchEvent(new CustomEvent('components:loaded'));
  });
})();
