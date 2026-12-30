window.Portfolio = window.Portfolio || {};

window.Portfolio.router = (function () {
  const VALID_PANELS = ["about", "resume", "works", "blog", "contact"];
  const DEFAULT_PANEL = "about";

  let contentScroll;
  let siteHeader;
  let navButtons = [];
  let panels = [];
  let currentActiveId = null;
  let scrollRafId = null;
  let unlockTimerId = null;
  let isProgrammaticScroll = false;

  function syncHeaderScrolledState() {
    if (!siteHeader) return;
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
  }

  function resolvePanelFromHash() {
    const raw = window.location.hash.replace(/^#/, "").trim().toLowerCase();
    return VALID_PANELS.includes(raw) ? raw : null;
  }

  function isContainerScrollable() {
    if (!contentScroll) return false;
    const style = window.getComputedStyle(contentScroll);
    const overflowY = style.overflowY;
    return (
      (overflowY === "auto" || overflowY === "scroll") &&
      contentScroll.scrollHeight > contentScroll.clientHeight + 2
    );
  }

  function updateNavAndHash(panelId, options = {}) {
    const { updateHash = false, replaceHash = true, focusTab = false } = options;

    if (currentActiveId !== panelId) {
      currentActiveId = panelId;

      panels.forEach(panel => {
        const isActive = panel.id === `panel-${panelId}`;
        panel.classList.toggle("active", isActive);
      });

      navButtons.forEach(btn => {
        const isActive = btn.dataset.target === panelId;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
        btn.setAttribute("tabindex", isActive ? "0" : "-1");
      });
    }

    if (focusTab) {
      const targetBtn = navButtons.find(btn => btn.dataset.target === panelId);
      if (targetBtn) targetBtn.focus({ preventScroll: true });
    }

    if (updateHash) {
      const nextHash = `#${panelId}`;
      if (window.location.hash !== nextHash) {
        if (replaceHash) {
          window.history.replaceState(null, "", nextHash);
        } else {
          window.history.pushState(null, "", nextHash);
        }
      }
    }
  }

  function getStickyHeaderOffset() {
    const header = siteHeader || document.querySelector(".site-header") || document.querySelector(".left-rail");
    if (!header) return 16;
    const style = window.getComputedStyle(header);
    if (style.position === "sticky" || style.position === "fixed") {
      return header.getBoundingClientRect().height + 16;
    }
    return 16;
  }

  function scrollToPanel(panelId, behavior = "smooth") {
    const targetPanel = document.getElementById(`panel-${panelId}`);
    if (!targetPanel) return;

    const reducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scrollBehavior = reducedMotion ? "auto" : behavior;

    if (isContainerScrollable()) {
      const containerRect = contentScroll.getBoundingClientRect();
      const targetRect = targetPanel.getBoundingClientRect();
      const offsetTop = targetRect.top - containerRect.top + contentScroll.scrollTop - 16;
      contentScroll.scrollTo({
        top: Math.max(0, offsetTop),
        behavior: scrollBehavior
      });
    } else {
      const targetRect = targetPanel.getBoundingClientRect();
      const offset = getStickyHeaderOffset();
      const targetY = targetRect.top + window.scrollY - offset;
      window.scrollTo({
        top: Math.max(0, targetY),
        behavior: scrollBehavior
      });
    }
  }

  function activatePanel(target, options = {}) {
    const panelId = VALID_PANELS.includes(target) ? target : DEFAULT_PANEL;
    const {
      updateHash = true,
      replaceHash = false,
      focusTab = false,
      behavior = "smooth"
    } = options;

    isProgrammaticScroll = true;
    if (unlockTimerId !== null) window.clearTimeout(unlockTimerId);

    updateNavAndHash(panelId, { updateHash, replaceHash, focusTab });
    scrollToPanel(panelId, behavior);

    unlockTimerId = window.setTimeout(
      () => {
        isProgrammaticScroll = false;
        unlockTimerId = null;
      },
      behavior === "auto" ? 60 : 750
    );
  }

  function detectActiveSection() {
    if (!panels.length || isProgrammaticScroll) return;

    const useContainer = isContainerScrollable();

    if (useContainer) {
      const scrollTop = contentScroll.scrollTop;
      const maxScroll = contentScroll.scrollHeight - contentScroll.clientHeight;
      if (maxScroll > 0 && scrollTop >= maxScroll - 24) {
        const lastId = panels[panels.length - 1].id.replace(/^panel-/, "");
        updateNavAndHash(lastId, { updateHash: true, replaceHash: true });
        return;
      }

      const containerTop = contentScroll.getBoundingClientRect().top;
      const triggerY = containerTop + Math.min(contentScroll.clientHeight * 0.3, 180);
      let activeId = panels[0].id.replace(/^panel-/, "");

      for (const panel of panels) {
        const top = panel.getBoundingClientRect().top;
        if (top <= triggerY) {
          activeId = panel.id.replace(/^panel-/, "");
        } else {
          break;
        }
      }

      updateNavAndHash(activeId, { updateHash: true, replaceHash: true });
    } else {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll > 0 && window.scrollY >= maxScroll - 24) {
        const lastId = panels[panels.length - 1].id.replace(/^panel-/, "");
        updateNavAndHash(lastId, { updateHash: true, replaceHash: true });
        return;
      }

      const triggerY = getStickyHeaderOffset() + Math.min(window.innerHeight * 0.22, 140);
      let activeId = panels[0].id.replace(/^panel-/, "");

      for (const panel of panels) {
        const top = panel.getBoundingClientRect().top;
        if (top <= triggerY) {
          activeId = panel.id.replace(/^panel-/, "");
        } else {
          break;
        }
      }

      updateNavAndHash(activeId, { updateHash: true, replaceHash: true });
    }
  }

  function onScroll() {
    syncHeaderScrolledState();
    if (scrollRafId !== null) return;
    scrollRafId = window.requestAnimationFrame(() => {
      scrollRafId = null;
      detectActiveSection();
    });
  }

  function handleTabKeydown(event) {
    const currentIndex = navButtons.indexOf(event.currentTarget);
    if (currentIndex === -1) return;

    let nextIndex = -1;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % navButtons.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + navButtons.length) % navButtons.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = navButtons.length - 1;
    }

    if (nextIndex !== -1) {
      event.preventDefault();
      activatePanel(navButtons[nextIndex].dataset.target, {
        updateHash: true,
        replaceHash: false,
        focusTab: true,
        behavior: "smooth"
      });
    }
  }

  function init() {
    contentScroll = document.getElementById("content-scroll");
    siteHeader = document.getElementById("site-header");
    navButtons = Array.from(document.querySelectorAll(".nav-item[data-target]"));
    panels = Array.from(document.querySelectorAll(".module-panel"));
    syncHeaderScrolledState();

    // Keep all modules continuously visible for uninterrupted scrolling
    panels.forEach(panel => {
      panel.hidden = false;
      panel.removeAttribute("hidden");
    });

    navButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        activatePanel(btn.dataset.target, {
          updateHash: true,
          replaceHash: false,
          behavior: "smooth"
        });
      });
      btn.addEventListener("keydown", handleTabKeydown);
    });

    document.querySelectorAll("[data-nav]").forEach(trigger => {
      trigger.addEventListener("click", () => {
        if (trigger.classList.contains("site-brand")) {
          isProgrammaticScroll = true;
          if (unlockTimerId !== null) window.clearTimeout(unlockTimerId);
          updateNavAndHash(DEFAULT_PANEL, { updateHash: true, replaceHash: false });
          const reducedMotion =
            window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
          unlockTimerId = window.setTimeout(() => {
            isProgrammaticScroll = false;
            unlockTimerId = null;
          }, reducedMotion ? 60 : 750);
          return;
        }
        activatePanel(trigger.dataset.nav, {
          updateHash: true,
          replaceHash: false,
          behavior: "smooth"
        });
      });
    });

    if (contentScroll) {
      contentScroll.addEventListener("scroll", onScroll, { passive: true });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    window.addEventListener("hashchange", () => {
      const hashPanel = resolvePanelFromHash();
      if (hashPanel) {
        activatePanel(hashPanel, {
          updateHash: false,
          behavior: "smooth"
        });
      }
    });

    const initialHash = resolvePanelFromHash();
    if (initialHash && initialHash !== DEFAULT_PANEL) {
      // Wait one frame for injected partials/layout to settle before jumping directly
      updateNavAndHash(initialHash, { updateHash: false });
      window.requestAnimationFrame(() => {
        activatePanel(initialHash, {
          updateHash: false,
          behavior: "auto"
        });
      });
    } else {
      updateNavAndHash(DEFAULT_PANEL, { updateHash: false });
    }
  }

  return { init, switchPanel: activatePanel };
})();
