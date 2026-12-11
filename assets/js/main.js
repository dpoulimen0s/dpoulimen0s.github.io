/**
 * ============================================================
 * Author:   dpoulimen0s (Dimitrios Poulimenos)
 * Site:     https://dpoulimen0s.github.io/
 * File:     assets/js/main.js — page behaviour
 * Based on: iPortfolio template by BootstrapMade.com
 *           (https://bootstrapmade.com/license/)
 *
 * Needs (loaded before this file in index.html):
 *   particles.js (CDN), AOS, Isotope, Typed.js
 *
 * Features:
 *   - Sidebar link highlighting while scrolling
 *   - Smooth scrolling for in-page links
 *   - Back-to-top button
 *   - Mobile menu toggle
 *   - Typed text in the hero
 *   - Project filtering (Isotope)
 *   - Scroll animations (AOS)
 *   - Particles background
 *   - Spam-safe email reveal + "Request my CV" button
 *   - Dark/light toggle (starting theme set by theme.js)
 *   - Current year in the footer
 * ============================================================
 */
(function () {
  "use strict";

  /* ----------------------------------------------------------
   * Helpers
   * -------------------------------------------------------- */

  /**
   * Select one element, or all matching elements as an array.
   * @param {string} selector - CSS selector.
   * @param {boolean} [all=false] - Return every match instead of the first.
   * @returns {Element|Element[]|null}
   */
  const select = (selector, all = false) =>
    all ? [...document.querySelectorAll(selector)] : document.querySelector(selector);

  /**
   * Attach an event listener to one or all matching elements.
   * @param {string} type - Event name, e.g. "click".
   * @param {string} selector - CSS selector.
   * @param {Function} listener - Handler; `this` is the element.
   * @param {boolean} [all=false] - Attach to every match.
   */
  const on = (type, selector, listener, all = false) => {
    const target = select(selector, all);
    if (!target) return;
    (all ? target : [target]).forEach((el) => el.addEventListener(type, listener));
  };

  /* ----------------------------------------------------------
   * Contact details
   * The address is split into parts so it never appears as one
   * string in the HTML or JS that spam bots scan for.
   * -------------------------------------------------------- */

  /**
   * Build the email address at runtime.
   * @returns {string}
   */
  const getEmail = () => ["dpoulimenos.cs", "gmail.com"].join("@");

  /* ----------------------------------------------------------
   * Sidebar: highlight the link of the section in view
   * -------------------------------------------------------- */
  const navbarLinks = select("#navbar .scrollto", true);

  /** Mark the nav link whose section contains the scroll position. */
  const updateActiveLink = () => {
    const position = window.scrollY + 200;
    navbarLinks.forEach((link) => {
      const section = link.hash && select(link.hash);
      if (!section) return;
      const inView = position >= section.offsetTop &&
                     position <= section.offsetTop + section.offsetHeight;
      link.classList.toggle("active", inView);
    });
  };
  window.addEventListener("load", updateActiveLink);
  document.addEventListener("scroll", updateActiveLink, { passive: true });

  /* ----------------------------------------------------------
   * Smooth scrolling
   * -------------------------------------------------------- */

  /**
   * Smoothly scroll to a section.
   * @param {string} hash - Element selector such as "#about".
   */
  const scrollToSection = (hash) => {
    const el = select(hash);
    if (el) window.scrollTo({ top: el.offsetTop, behavior: "smooth" });
  };

  /* ----------------------------------------------------------
   * Mobile menu
   * -------------------------------------------------------- */
  const toggleButton = select(".mobile-nav-toggle");

  /**
   * Open or close the mobile sidebar and keep the button's
   * icon and aria attributes in sync.
   * @param {boolean} open
   */
  const setMobileNav = (open) => {
    document.body.classList.toggle("mobile-nav-active", open);
    if (!toggleButton) return;
    const icon = toggleButton.querySelector("i");
    icon.classList.toggle("bi-list", !open);
    icon.classList.toggle("bi-x", open);
    toggleButton.setAttribute("aria-expanded", String(open));
    toggleButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  on("click", ".mobile-nav-toggle", () => {
    setMobileNav(!document.body.classList.contains("mobile-nav-active"));
  });

  // In-page links: close the mobile menu, then scroll
  on("click", ".scrollto", function (e) {
    if (!select(this.hash)) return;
    e.preventDefault();
    setMobileNav(false);
    scrollToSection(this.hash);
  }, true);

  // Opening the page with a #hash in the URL
  window.addEventListener("load", () => {
    if (window.location.hash) scrollToSection(window.location.hash);
  });

  /* ----------------------------------------------------------
   * Back-to-top button
   * -------------------------------------------------------- */
  const backToTop = select(".back-to-top");
  if (backToTop) {
    /** Show the button after 100px of scrolling. */
    const toggleBackToTop = () => backToTop.classList.toggle("active", window.scrollY > 100);
    window.addEventListener("load", toggleBackToTop);
    document.addEventListener("scroll", toggleBackToTop, { passive: true });
    backToTop.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ----------------------------------------------------------
   * Hero typed text
   * Phrases come from the data-typed-items attribute.
   * -------------------------------------------------------- */
  const typedEl = select(".typed");
  if (typedEl && typeof Typed !== "undefined") {
    const strings = typedEl.dataset.typedItems.split(",").map((s) => s.trim());
    new Typed(".typed", {
      strings,
      loop: true,
      typeSpeed: 100,
      backSpeed: 50,
      backDelay: 2000
    });
  }

  /**
   * Give every project card the height of the tallest one so the
   * grid lines up, then let Isotope re-position the cards.
   * @param {Isotope} iso - The project grid's Isotope instance.
   */
  const equalizeCards = (iso) => {
    const cards = select(".portfolio-card", true);
    cards.forEach((card) => (card.style.height = "auto"));
    const tallest = Math.max(...cards.map((card) => card.offsetHeight));
    cards.forEach((card) => (card.style.height = tallest + "px"));
    iso.layout();
  };

  /* ----------------------------------------------------------
   * Project filtering (Isotope)
   * Runs on "load" so images have their size before layout.
   * -------------------------------------------------------- */
  window.addEventListener("load", () => {
    const container = select(".portfolio-container");
    if (!container || typeof Isotope === "undefined") return;

    const iso = new Isotope(container, {
      itemSelector: ".portfolio-item",
      layoutMode: "fitRows"
    });

    // Equal card heights now, after web fonts load, and on resize
    // (text wraps differently at each width)
    equalizeCards(iso);
    if (document.fonts) document.fonts.ready.then(() => equalizeCards(iso));
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => equalizeCards(iso), 150);
    });

    // Registered once (the old code added a new listener on every click)
    iso.on("arrangeComplete", () => AOS.refresh());

    const filterButtons = select("#portfolio-filters button", true);
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("filter-active"));
        btn.classList.add("filter-active");
        iso.arrange({ filter: btn.dataset.filter });
      });
    });
  });

  /* ----------------------------------------------------------
   * Scroll animations (AOS)
   * -------------------------------------------------------- */
  window.addEventListener("load", () => {
    if (typeof AOS === "undefined") return;
    AOS.init({
      duration: 1000,
      easing: "ease-in-out",
      once: true,
      mirror: false
    });
  });

  /* ----------------------------------------------------------
   * Particles background in the hero
   * (moved here from an inline <script> so the CSP can block
   * all inline scripts)
   * -------------------------------------------------------- */
  if (typeof particlesJS !== "undefined" && select("#particles-js")) {
    particlesJS("particles-js", {
      particles: {
        number: { value: 80, density: { enable: true, value_area: 800 } },
        color: { value: "#ffffff" },
        shape: { type: "circle" },
        opacity: { value: 1, random: false },
        size: { value: 3, random: true },
        line_linked: { enable: true, distance: 150, color: "#ffffff", opacity: 0.4, width: 1 },
        move: { enable: true, speed: 6, direction: "none", random: false, straight: false, out_mode: "out", bounce: false }
      },
      interactivity: {
        detect_on: "canvas",
        events: {
          onhover: { enable: true, mode: "repulse" },
          onclick: { enable: true, mode: "push" },
          resize: true
        },
        modes: {
          repulse: { distance: 200, duration: 0.4 },
          push: { particles_nb: 4 }
        }
      },
      retina_detect: true
    });
  }

  /* ----------------------------------------------------------
   * Email reveal (About section)
   * First click shows the address; after that it is a normal
   * mailto: link.
   * -------------------------------------------------------- */
  select(".email-reveal", true).forEach((link) => {
    link.addEventListener("click", (e) => {
      if (link.dataset.revealed) return;  // already a mailto: link
      e.preventDefault();
      const email = getEmail();
      link.textContent = email;
      link.href = "mailto:" + email;
      link.dataset.revealed = "true";
    });
  });

  /* ----------------------------------------------------------
   * "Request my CV" button
   * A plain mailto: link does nothing on computers without a
   * default mail app, so the button opens a small panel instead:
   * the address, plus "Write in Gmail", "Open mail app" and
   * "Copy email". Everything is built on click (spam protection).
   * -------------------------------------------------------- */
  const cvButton = select(".cv-request");
  const cvPanel = select("#cv-panel");

  /** Fill the panel's address and links (runs on first open). */
  const fillCvPanel = () => {
    const email = getEmail();
    const subject = "CV request";
    const body = "Hi Dimitrios,\n\nI came across your portfolio and would like to receive your CV.\n\nThanks,\n";
    const q = (s) => encodeURIComponent(s);
    select(".cv-email").textContent = email;
    select(".cv-mailto").href = `mailto:${email}?subject=${q(subject)}&body=${q(body)}`;
    select(".cv-gmail").href =
      `https://mail.google.com/mail/?view=cm&fs=1&to=${q(email)}&su=${q(subject)}&body=${q(body)}`;
    cvPanel.dataset.filled = "true";
  };

  if (cvButton && cvPanel) {
    cvButton.addEventListener("click", () => {
      if (!cvPanel.dataset.filled) fillCvPanel();
      const open = cvPanel.hidden;  // toggle open/closed
      cvPanel.hidden = !open;
      cvButton.setAttribute("aria-expanded", String(open));
    });

    // Copy the address; shows "Copied" for 2 seconds
    on("click", ".cv-copy", function () {
      const label = this.querySelector("span");
      const done = (text) => {
        label.textContent = text;
        setTimeout(() => (label.textContent = "Copy email"), 2000);
      };
      if (navigator.clipboard) {
        navigator.clipboard.writeText(getEmail()).then(() => done("Copied"), () => done("Copy failed"));
      } else {
        done("Copy failed");
      }
    });
  }

  /* ----------------------------------------------------------
   * Dark/light toggle
   * theme.js already set the starting theme; this keeps the
   * button in sync and saves the visitor's choice.
   * -------------------------------------------------------- */
  const themeButton = select(".theme-toggle");

  /**
   * Apply a theme and update the toggle's icon and label.
   * @param {"light"|"dark"} theme
   * @param {boolean} [save=false] - Remember the choice for next visit.
   */
  const applyTheme = (theme, save = false) => {
    document.documentElement.setAttribute("data-bs-theme", theme);
    if (themeButton) {
      const dark = theme === "dark";
      const icon = themeButton.querySelector("i");
      icon.classList.toggle("bi-moon-stars", !dark);
      icon.classList.toggle("bi-sun", dark);
      themeButton.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    }
    if (save) {
      try { localStorage.setItem("theme", theme); } catch (e) { /* storage blocked */ }
    }
  };

  applyTheme(document.documentElement.getAttribute("data-bs-theme") || "light");

  on("click", ".theme-toggle", () => {
    const current = document.documentElement.getAttribute("data-bs-theme");
    applyTheme(current === "dark" ? "light" : "dark", true);
  });

  /* ----------------------------------------------------------
   * Footer year
   * -------------------------------------------------------- */
  const year = select("#year");
  if (year) year.textContent = new Date().getFullYear();

})();
