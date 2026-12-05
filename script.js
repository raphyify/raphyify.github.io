(function () {
  "use strict";

  const root = document.documentElement;

  /* -----------------------------------------------------
     0. Safe localStorage (wrapped — never breaks the page
        if storage is disabled, e.g. on file:// or private mode)
     ----------------------------------------------------- */
  const storage = {
    get(key) {
      try { return localStorage.getItem(key); }
      catch (e) { return null; }
    },
    set(key, value) {
      try { localStorage.setItem(key, value); }
      catch (e) { /* ignore */ }
    }
  };

  /* -----------------------------------------------------
     1. Theme toggle
     ----------------------------------------------------- */
  const THEME_KEY = "rn-theme";
  const themeToggle = document.getElementById("themeToggle");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "light" ? "#f7f9fc" : "#070b11");
    }
  }

  const savedTheme = storage.get(THEME_KEY);
  applyTheme(savedTheme === "light" ? "light" : "dark");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      storage.set(THEME_KEY, next);
    });
  }

  /* -----------------------------------------------------
     2. Mobile menu — bulletproof toggle
     ----------------------------------------------------- */
  const menuToggle = document.getElementById("menuToggle");
  const navLinks   = document.getElementById("navLinks");

  function setMenu(open) {
    if (!navLinks || !menuToggle) return;
    navLinks.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      setMenu(!navLinks.classList.contains("is-open"));
    });

    /* Close when a nav link is tapped */
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    /* Close when tapping outside the menu */
    document.addEventListener("click", (e) => {
      if (!navLinks.classList.contains("is-open")) return;
      if (navLinks.contains(e.target) || menuToggle.contains(e.target)) return;
      setMenu(false);
    });

    /* Close on resize to desktop */
    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) setMenu(false);
    });

    /* Close on Escape key */
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenu(false);
    });
  }

  /* -----------------------------------------------------
     3. Navbar shadow + active link on scroll
     ----------------------------------------------------- */
  const nav = document.getElementById("nav");
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navAnchors = Array.from(document.querySelectorAll(".nav__link"));

  function onScroll() {
    if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 10);

    const scrollPos = window.scrollY + 120;
    let currentId = "home";

    sections.forEach((section) => {
      if (section.offsetTop <= scrollPos) currentId = section.id;
    });

    navAnchors.forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("href") === "#" + currentId);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* -----------------------------------------------------
     4. Typing effect
     ----------------------------------------------------- */
  const typedEl = document.getElementById("typed");
  const roles = ["Junior Developer", "Graphics Designer", "Forex Trader", "Child of God"];

  if (typedEl) {
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const TYPE_SPEED = 85;
    const DELETE_SPEED = 45;
    const HOLD_TIME = 1400;

    const tick = () => {
      const current = roles[roleIndex];

      if (!deleting) {
        charIndex++;
        typedEl.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(tick, HOLD_TIME);
          return;
        }
        setTimeout(tick, TYPE_SPEED);
      } else {
        charIndex--;
        typedEl.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          setTimeout(tick, 350);
          return;
        }
        setTimeout(tick, DELETE_SPEED);
      }
    };

    setTimeout(tick, 500);
  }

  /* -----------------------------------------------------
     5. Project filtering
     ----------------------------------------------------- */
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const projects = Array.from(document.querySelectorAll(".project"));
  const emptyMsg = document.getElementById("projectsEmpty");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");

      let visibleCount = 0;

      projects.forEach((project) => {
        const matches = filter === "all" || project.dataset.category === filter;
        project.classList.toggle("is-hidden", !matches);
        if (matches) visibleCount++;
      });

      if (emptyMsg) emptyMsg.hidden = visibleCount > 0;
    });
  });

  /* -----------------------------------------------------
     6. Scroll reveal
     ----------------------------------------------------- */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* -----------------------------------------------------
     7. Footer year
     ----------------------------------------------------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
