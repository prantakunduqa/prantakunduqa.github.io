window.Portfolio = window.Portfolio || {};

window.Portfolio.loader = (function () {
  const SECTION_FILES = [
    "./sections/about.html",
    "./sections/resume.html",
    "./sections/works.html",
    "./sections/blog.html",
    "./sections/contact.html"
  ];

  async function fetchPartial(path) {
    const url = `${path}?v=${Date.now()}`;
    const response = await fetch(url, {
      cache: "no-store",
      headers: { Accept: "text/plain" }
    });
    if (!response.ok) {
      throw new Error(`Failed to load ${path} (${response.status})`);
    }
    const html = await response.text();
    const expected = response.headers.get("content-length");
    if (!html.includes("</section>")) {
      console.warn(
        `[Portfolio Loader] Truncated ${path}: ${html.length}/${expected || "?"} chars`
      );
    }
    return html;
  }

  function buildErrorBanner(failedDetails) {
    const { el } = window.Portfolio.utils;
    return el("div", { className: "contact-status err", role: "alert" }, [
      el("strong", { text: "Could not load portfolio sections: " }),
      el("span", { text: failedDetails.join(", ") }),
      ". If you opened index.html directly via file://, start VS Code Live Server (port 5501) or run ",
      el("code", { text: "python3 -m http.server 5505" }),
      " and open ",
      el("code", { text: "http://localhost:5505/" }),
      "."
    ]);
  }

  async function loadSections() {
    const container = document.getElementById("content-scroll");
    if (!container) return false;

    container.setAttribute("aria-busy", "true");
    try {
      const results = await Promise.allSettled(SECTION_FILES.map(fetchPartial));
      const parser = new DOMParser();
      const fragment = document.createDocumentFragment();
      const failedDetails = [];
      let loadedCount = 0;

      results.forEach((result, index) => {
        if (result.status === "fulfilled") {
          const parsed = parser.parseFromString(result.value, "text/html");
          Array.from(parsed.body.childNodes).forEach(node => {
            fragment.appendChild(document.importNode(node, true));
          });
          loadedCount += 1;
        } else {
          const reason = result.reason && result.reason.message ? result.reason.message : String(result.reason);
          failedDetails.push(`${SECTION_FILES[index]} (${reason})`);
          console.error("[Portfolio Loader]", SECTION_FILES[index], result.reason);
        }
      });

      if (failedDetails.length) {
        fragment.prepend(buildErrorBanner(failedDetails));
      }

      container.replaceChildren(fragment);
      return loadedCount > 0;
    } finally {
      container.setAttribute("aria-busy", "false");
    }
  }

  return { loadSections };
})();
