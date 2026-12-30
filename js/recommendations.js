window.Portfolio = window.Portfolio || {};

window.Portfolio.recommendations = (function () {
  function init() {
    const buttons = Array.from(document.querySelectorAll(".rec-toggle-btn[aria-controls]"));
    if (!buttons.length) return;

    buttons.forEach(btn => {
      const targetId = btn.getAttribute("aria-controls");
      const bodyEl = targetId ? document.getElementById(targetId) : null;
      const labelEl = btn.querySelector(".rec-toggle-label");
      if (!bodyEl) return;

      btn.addEventListener("click", () => {
        const isExpanded = btn.getAttribute("aria-expanded") === "true";
        const nextExpanded = !isExpanded;

        btn.setAttribute("aria-expanded", String(nextExpanded));
        btn.classList.toggle("is-expanded", nextExpanded);
        bodyEl.classList.toggle("is-collapsed", !nextExpanded);

        if (labelEl) {
          labelEl.textContent = nextExpanded ? "Show less" : "Read full recommendation";
        }
      });
    });
  }

  return { init };
})();
