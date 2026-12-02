/**
 * Moonshot CSS Framework - Responsive navigation disclosure
 */

const instances = new WeakMap();

function pagePath(path) {
  return path.replace(/\/index\.html$/, '/').replace(/\/$/, '') || '/';
}

export class Navigation {
  constructor(options = {}) {
    this.toggleSelector = options.toggleSelector || '#navbar-toggle';
    this.menuSelector = options.menuSelector || '#navbar-menu';
    this.activeClass = options.activeClass || 'ms-navbar__menu--open';
    this.init();
  }

  init() {
    if (this.listeners) return;
    this.toggle = document.querySelector(this.toggleSelector);
    this.menu = document.querySelector(this.menuSelector);
    if (!this.toggle || !this.menu) return;

    instances.get(this.toggle)?.destroy();
    instances.set(this.toggle, this);
    this.listeners = new AbortController();
    this.nav = this.toggle.closest('.ms-navbar');
    this.nav?.setAttribute('data-ms-nav-ready', '');
    if (this.menu.id) this.toggle.setAttribute('aria-controls', this.menu.id);
    this.syncLayout();
    this.setActiveLink();
    this.bindEvents();
  }

  setActiveLink() {
    const links = Array.from(this.menu.querySelectorAll('a.ms-navbar__link[href]'));
    // Restore template state before resolving the URL again on client-side navigation.
    this.clearActiveLink();
    const authored = links.find(link => link.getAttribute('aria-current') === 'page');
    if (authored) {
      authored.classList.add('ms-navbar__link--active');
      return;
    }

    const current = links.find(
      link =>
        link.origin === window.location.origin &&
        !link.getAttribute('href').startsWith('#') &&
        !link.hash &&
        pagePath(link.pathname) === pagePath(window.location.pathname)
    );
    // On detail pages a template may highlight the parent section.
    if (!current) return;
    this.currentLink = current;
    this.sectionLinks = links.filter(link => link.classList.contains('ms-navbar__link--active'));
    for (const link of links) {
      link.classList.toggle('ms-navbar__link--active', link === current);
    }
    current.setAttribute('aria-current', 'page');
  }

  clearActiveLink() {
    if (!this.currentLink) return;
    this.currentLink.removeAttribute('aria-current');
    this.currentLink.classList.remove('ms-navbar__link--active');
    for (const link of this.sectionLinks) link.classList.add('ms-navbar__link--active');
    this.currentLink = null;
  }

  syncLayout() {
    const mobile = window.getComputedStyle(this.toggle).display !== 'none';
    if (mobile === this.mobile) return;
    this.mobile = mobile;
    if (mobile && this.menu.contains(document.activeElement)) this.toggle.focus();
    this.closeMenu();
  }

  bindEvents() {
    const options = { signal: this.listeners.signal };
    this.toggle.addEventListener('click', () => this.toggleMenu(), options);
    this.menu.addEventListener(
      'click',
      event => {
        if (this.mobile && event.target.closest('a[href]')) this.closeMenu();
      },
      options
    );
    document.addEventListener(
      'click',
      event => {
        if (this.isMenuOpen() && !this.isClickInside(event)) this.closeMenu();
      },
      options
    );
    document.addEventListener(
      'focusin',
      event => {
        if (this.isMenuOpen() && !this.isClickInside(event)) this.closeMenu();
      },
      options
    );
    document.addEventListener(
      'keydown',
      event => {
        if (event.key === 'Escape' && this.isMenuOpen()) {
          this.toggle.focus();
          this.closeMenu();
        }
      },
      options
    );
    window.addEventListener('resize', () => this.syncLayout(), options);
  }

  toggleMenu() {
    if (this.isMenuOpen()) this.closeMenu();
    else this.openMenu();
  }

  openMenu() {
    if (!this.mobile) return;
    this.menu.classList.add(this.activeClass);
    this.toggle.setAttribute('aria-expanded', 'true');
    this.menu.removeAttribute('aria-hidden');
    // Older templates put the button after the links in tab order.
    if (this.toggle.compareDocumentPosition(this.menu) & Node.DOCUMENT_POSITION_PRECEDING) {
      this.menu.querySelector('a[href]')?.focus();
    }
  }

  closeMenu() {
    this.menu.classList.remove(this.activeClass);
    this.toggle.setAttribute('aria-expanded', 'false');
    // CSS display:none also removes the collapsed links from the accessibility tree.
    this.menu.removeAttribute('aria-hidden');
  }

  isMenuOpen() {
    return this.menu.classList.contains(this.activeClass);
  }

  isClickInside(event) {
    return this.toggle.contains(event.target) || this.menu.contains(event.target);
  }

  destroy() {
    if (!this.listeners) return;
    this.listeners.abort();
    this.clearActiveLink();
    this.listeners = null;
    this.mobile = undefined;
    this.closeMenu();
    this.nav?.removeAttribute('data-ms-nav-ready');
    instances.delete(this.toggle);
  }
}

export function initNavigation() {
  const toggle = document.querySelector('#navbar-toggle');
  if (toggle && !instances.has(toggle)) new Navigation();
}

// Direct component imports retain opt-in initialization.
function initMarkedNavigation() {
  if (document.querySelector('[data-ms-nav]')) initNavigation();
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMarkedNavigation);
} else {
  initMarkedNavigation();
}
