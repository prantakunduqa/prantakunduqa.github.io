window.Portfolio = window.Portfolio || {};

window.Portfolio.certs = (function () {
  const AWARD_SVG =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="5"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>';

  function init() {
    const grid = document.getElementById("certs-grid");
    const certs = window.Portfolio.DATA.CERTIFICATIONS || [];
    if (!grid) return;

    const { el } = window.Portfolio.utils;
    grid.className = "swiss-certs-clean";

    const items = certs.map((cert, idx) => {
      const card = el(
        "button",
        {
          type: "button",
          className: "swiss-cert-clean-card",
          "aria-label": `Preview ${cert.title} certificate`
        },
        [
          el("span", { className: "swiss-cert-icon" }),
          el("span", { className: "swiss-cert-clean-body" }, [
            el("span", { className: "swiss-cert-clean-title", text: cert.title }),
            el("span", { className: "swiss-cert-clean-badge", text: cert.badge })
          ]),
          el("span", { className: "swiss-cert-clean-meta", "aria-hidden": "true" }, [
            el("span", { className: "swiss-cert-clean-num", text: String(idx + 1).padStart(2, "0") }),
            el("span", { className: "swiss-cert-clean-arrow", text: "↗" })
          ])
        ]
      );
      const iconEl = card.querySelector(".swiss-cert-icon");
      if (iconEl) iconEl.innerHTML = AWARD_SVG;

      card.addEventListener("click", () => window.Portfolio.modal.openCertificate(cert, card));
      return card;
    });

    grid.replaceChildren(...items);
  }

  return { init };
})();
