/* Generated from src/js/standalone-entry.js; edit the source and run npm run build:js. */
(() => {
  // src/js/components/navigation.js
  var instances = /* @__PURE__ */ new WeakMap();
  function pagePath(path) {
    return path.replace(/\/index\.html$/, "/").replace(/\/$/, "") || "/";
  }
  var Navigation = class {
    constructor(options = {}) {
      this.toggleSelector = options.toggleSelector || "#navbar-toggle";
      this.menuSelector = options.menuSelector || "#navbar-menu";
      this.activeClass = options.activeClass || "ms-navbar__menu--open";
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
      this.nav = this.toggle.closest(".ms-navbar");
      this.nav?.setAttribute("data-ms-nav-ready", "");
      if (this.menu.id) this.toggle.setAttribute("aria-controls", this.menu.id);
      this.syncLayout();
      this.setActiveLink();
      this.bindEvents();
    }
    setActiveLink() {
      const links = Array.from(this.menu.querySelectorAll("a.ms-navbar__link[href]"));
      this.clearActiveLink();
      const authored = links.find((link) => link.getAttribute("aria-current") === "page");
      if (authored) {
        authored.classList.add("ms-navbar__link--active");
        return;
      }
      const current = links.find(
        (link) => link.origin === window.location.origin && !link.getAttribute("href").startsWith("#") && !link.hash && pagePath(link.pathname) === pagePath(window.location.pathname)
      );
      if (!current) return;
      this.currentLink = current;
      this.sectionLinks = links.filter((link) => link.classList.contains("ms-navbar__link--active"));
      for (const link of links) {
        link.classList.toggle("ms-navbar__link--active", link === current);
      }
      current.setAttribute("aria-current", "page");
    }
    clearActiveLink() {
      if (!this.currentLink) return;
      this.currentLink.removeAttribute("aria-current");
      this.currentLink.classList.remove("ms-navbar__link--active");
      for (const link of this.sectionLinks) link.classList.add("ms-navbar__link--active");
      this.currentLink = null;
    }
    syncLayout() {
      const mobile = window.getComputedStyle(this.toggle).display !== "none";
      if (mobile === this.mobile) return;
      this.mobile = mobile;
      if (mobile && this.menu.contains(document.activeElement)) this.toggle.focus();
      this.closeMenu();
    }
    bindEvents() {
      const options = { signal: this.listeners.signal };
      this.toggle.addEventListener("click", () => this.toggleMenu(), options);
      this.menu.addEventListener(
        "click",
        (event) => {
          if (this.mobile && event.target.closest("a[href]")) this.closeMenu();
        },
        options
      );
      document.addEventListener(
        "click",
        (event) => {
          if (this.isMenuOpen() && !this.isClickInside(event)) this.closeMenu();
        },
        options
      );
      document.addEventListener(
        "focusin",
        (event) => {
          if (this.isMenuOpen() && !this.isClickInside(event)) this.closeMenu();
        },
        options
      );
      document.addEventListener(
        "keydown",
        (event) => {
          if (event.key === "Escape" && this.isMenuOpen()) {
            this.toggle.focus();
            this.closeMenu();
          }
        },
        options
      );
      window.addEventListener("resize", () => this.syncLayout(), options);
    }
    toggleMenu() {
      if (this.isMenuOpen()) this.closeMenu();
      else this.openMenu();
    }
    openMenu() {
      if (!this.mobile) return;
      this.menu.classList.add(this.activeClass);
      this.toggle.setAttribute("aria-expanded", "true");
      this.menu.removeAttribute("aria-hidden");
      if (this.toggle.compareDocumentPosition(this.menu) & Node.DOCUMENT_POSITION_PRECEDING) {
        this.menu.querySelector("a[href]")?.focus();
      }
    }
    closeMenu() {
      this.menu.classList.remove(this.activeClass);
      this.toggle.setAttribute("aria-expanded", "false");
      this.menu.removeAttribute("aria-hidden");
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
      this.mobile = void 0;
      this.closeMenu();
      this.nav?.removeAttribute("data-ms-nav-ready");
      instances.delete(this.toggle);
    }
  };
  function initNavigation() {
    const toggle = document.querySelector("#navbar-toggle");
    if (toggle && !instances.has(toggle)) new Navigation();
  }
  function initMarkedNavigation() {
    if (document.querySelector("[data-ms-nav]")) initNavigation();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMarkedNavigation);
  } else {
    initMarkedNavigation();
  }

  // src/js/standalone-entry.js
  (function(window2) {
    "use strict";
    class AnimatedStats {
      constructor(options = {}) {
        this.options = {
          duration: 2e3,
          easing: "easeOutCubic",
          startDelay: 100,
          staggerDelay: 100,
          selector: "[data-stat-value]",
          ...options
        };
        this.stats = [];
        this.observer = null;
        this.init();
      }
      init() {
        const statElements = document.querySelectorAll(this.options.selector);
        if (statElements.length === 0) {
          return;
        }
        statElements.forEach((element, index) => {
          const targetValue = this.parseValue(element.getAttribute("data-stat-value"));
          const prefix = element.getAttribute("data-stat-prefix") || "";
          const suffix = element.getAttribute("data-stat-suffix") || "";
          if (targetValue !== null) {
            this.stats.push({
              element,
              targetValue,
              prefix,
              suffix,
              index,
              animated: false
            });
          }
        });
        this.setupObserver();
      }
      parseValue(value) {
        if (!value) return null;
        const cleanValue = value.replace(/[^0-9.]/g, "");
        const numValue = parseFloat(cleanValue);
        if (isNaN(numValue)) return null;
        if (value.includes("K") || value.toLowerCase().includes("k")) {
          return numValue * 1e3;
        }
        if (value.includes("M") || value.toLowerCase().includes("m")) {
          return numValue * 1e6;
        }
        if (value.includes("B") || value.toLowerCase().includes("b")) {
          return numValue * 1e9;
        }
        return numValue;
      }
      formatValue(value, originalValue) {
        const stat = this.stats.find((s) => s.targetValue === value);
        const prefix = stat?.prefix || "";
        const suffix = stat?.suffix || "";
        let finalSuffix = suffix;
        if (!finalSuffix && originalValue) {
          const match = originalValue.match(/[^0-9.KMBkmb]+$/);
          if (match) {
            finalSuffix = match[0];
          }
        }
        if (originalValue) {
          if (originalValue.includes("K") || originalValue.toLowerCase().includes("k")) {
            return prefix + (value / 1e3).toFixed(value % 1e3 === 0 ? 0 : 1) + "K" + finalSuffix;
          }
          if (originalValue.includes("M") || originalValue.toLowerCase().includes("m")) {
            return prefix + (value / 1e6).toFixed(value % 1e6 === 0 ? 0 : 1) + "M" + finalSuffix;
          }
          if (originalValue.includes("B") || originalValue.toLowerCase().includes("b")) {
            return prefix + (value / 1e9).toFixed(value % 1e9 === 0 ? 0 : 1) + "B" + finalSuffix;
          }
          if (originalValue.includes("%") && !finalSuffix.includes("%")) {
            return prefix + Math.round(value) + "%" + finalSuffix;
          }
          if (originalValue.includes("$")) {
            return prefix + "$" + Math.round(value).toLocaleString() + finalSuffix;
          }
          if (originalValue.includes("+") && !finalSuffix.includes("+")) {
            return prefix + Math.round(value) + "+" + finalSuffix;
          }
          if (originalValue.includes("<")) {
            return prefix + "< " + Math.round(value) + finalSuffix;
          }
          if (originalValue.includes("\u221E")) {
            return prefix + "\u221E" + finalSuffix;
          }
        }
        return prefix + Math.round(value).toLocaleString() + finalSuffix;
      }
      setupObserver() {
        if (!("IntersectionObserver" in window2)) {
          this.animateAll();
          return;
        }
        this.observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                const statContainer = entry.target.closest("[data-stats-section]") || entry.target;
                this.animateStatsInContainer(statContainer);
                this.observer.unobserve(entry.target);
              }
            });
          },
          {
            threshold: 0.2,
            rootMargin: "0px 0px -50px 0px"
          }
        );
        this.stats.forEach((stat) => {
          const container = stat.element.closest("section") || stat.element.parentElement;
          if (container) {
            this.observer.observe(container);
          }
        });
      }
      animateStatsInContainer(container) {
        const containerStats = this.stats.filter((stat) => {
          return container.contains(stat.element) && !stat.animated;
        });
        containerStats.forEach((stat, index) => {
          setTimeout(
            () => {
              this.animateStat(stat);
            },
            this.options.startDelay + index * this.options.staggerDelay
          );
        });
      }
      animateStat(stat) {
        if (stat.animated) return;
        stat.animated = true;
        const originalValue = stat.element.getAttribute("data-stat-value");
        const startValue = 0;
        const endValue = stat.targetValue;
        const startTime = performance.now();
        const duration = this.options.duration;
        const animate = (currentTime) => {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const easedProgress = this.ease(progress, this.options.easing);
          const currentValue = startValue + (endValue - startValue) * easedProgress;
          stat.element.textContent = this.formatValue(currentValue, originalValue);
          if (progress < 1) {
            requestAnimationFrame(animate);
          } else {
            stat.element.textContent = this.formatValue(endValue, originalValue);
          }
        };
        requestAnimationFrame(animate);
      }
      animateAll() {
        this.stats.forEach((stat, index) => {
          setTimeout(
            () => {
              this.animateStat(stat);
            },
            this.options.startDelay + index * this.options.staggerDelay
          );
        });
      }
      ease(t, type) {
        switch (type) {
          case "easeOutCubic":
            return 1 - Math.pow(1 - t, 3);
          case "easeOutQuad":
            return 1 - (1 - t) * (1 - t);
          case "easeInOutCubic":
            return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          case "linear":
            return t;
          default:
            return 1 - Math.pow(1 - t, 3);
        }
      }
      destroy() {
        if (this.observer) {
          this.observer.disconnect();
          this.observer = null;
        }
        this.stats = [];
      }
    }
    class BackToTop {
      constructor(options = {}) {
        this.selector = options.selector || ".ms-back-to-top";
        this.visibleClass = options.visibleClass || "ms-back-to-top--visible";
        this.threshold = options.threshold || 300;
        this.button = null;
        this.init();
      }
      init() {
        this.button = document.querySelector(this.selector);
        if (!this.button) return;
        window2.addEventListener(
          "scroll",
          () => {
            if (window2.scrollY > this.threshold) {
              this.button.classList.add(this.visibleClass);
            } else {
              this.button.classList.remove(this.visibleClass);
            }
          },
          { passive: true }
        );
        this.button.addEventListener("click", (e) => {
          e.preventDefault();
          window2.scrollTo({ top: 0, behavior: "smooth" });
        });
      }
    }
    class CookieBanner {
      constructor(options = {}) {
        this.selector = options.selector || ".ms-cookie-banner";
        this.visibleClass = options.visibleClass || "ms-cookie-banner--visible";
        this.storageKey = options.storageKey || "ms-cookie-consent";
        this.banner = null;
        this.init();
      }
      init() {
        this.banner = document.querySelector(this.selector);
        if (!this.banner) return;
        if (!this.hasConsent()) {
          requestAnimationFrame(() => {
            this.banner.classList.add(this.visibleClass);
          });
        }
        const acceptBtn = this.banner.querySelector("[data-cookie-accept]");
        const rejectBtn = this.banner.querySelector("[data-cookie-reject]");
        if (acceptBtn) {
          acceptBtn.addEventListener("click", () => this.accept());
        }
        if (rejectBtn) {
          rejectBtn.addEventListener("click", () => this.reject());
        }
      }
      hasConsent() {
        return localStorage.getItem(this.storageKey) !== null;
      }
      accept() {
        localStorage.setItem(this.storageKey, "accepted");
        this.hide();
      }
      reject() {
        localStorage.setItem(this.storageKey, "rejected");
        this.hide();
      }
      hide() {
        if (this.banner) {
          this.banner.classList.remove(this.visibleClass);
        }
      }
    }
    function initMoonshot() {
      const navElement = document.querySelector(".ms-navbar");
      if (navElement) {
        initNavigation();
      }
      const statsElements = document.querySelectorAll("[data-stat-value]");
      if (statsElements.length > 0) {
        new AnimatedStats();
      }
      const backToTopElement = document.querySelector(".ms-back-to-top");
      if (backToTopElement) {
        new BackToTop();
      }
      const cookieBannerElement = document.querySelector(".ms-cookie-banner");
      if (cookieBannerElement) {
        new CookieBanner();
      }
    }
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initMoonshot);
    } else {
      initMoonshot();
    }
    window2.Moonshot = {
      Navigation,
      AnimatedStats,
      BackToTop,
      CookieBanner,
      version: "0.1.0",
      init: initMoonshot
    };
  })(window);
})();
/**
 * Moonshot CSS Framework - Standalone Build (No modules)
 * Bundled for classic scripts at dist/moonshot.js and src/js/moonshot.standalone.js
 *
 * @version 0.1.0
 * @license MIT
 */
