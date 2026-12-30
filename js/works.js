window.Portfolio = window.Portfolio || {};

window.Portfolio.works = (function () {
  let grid;
  let filterButtons = [];

  function updateSummaryCounts(projects) {
    const manualCount = projects.filter(p => p.filter === "manual").length;
    const automationCount = projects.filter(p => p.filter === "automation").length;
    const apiCount = projects.filter(p => p.filter === "api").length;

    const allEl = document.getElementById("filter-all-count");
    const manualEl = document.getElementById("stat-manual");
    const autoEl = document.getElementById("stat-automation");
    const apiEl = document.getElementById("stat-api");

    if (allEl) allEl.textContent = String(projects.length);
    if (manualEl) manualEl.textContent = `${manualCount} ${manualCount === 1 ? "Project" : "Projects"}`;
    if (autoEl) autoEl.textContent = `${automationCount} ${automationCount === 1 ? "Project" : "Projects"}`;
    if (apiEl) apiEl.textContent = `${apiCount} ${apiCount === 1 ? "Project" : "Projects"}`;
  }

  function render(projects, filter = "all") {
    const { el, getSafeUrl } = window.Portfolio.utils;
    const filtered = projects.filter(p => filter === "all" || p.filter === filter);

    const cards = filtered.map((project, index) => {
      const card = el(
        "button",
        {
          type: "button",
          className: "swiss-work-card",
          "aria-label": `View ${project.title} (${project.category}) project details`
        },
        [
          el("div", { className: "swiss-work-thumb" }, [
            el("img", {
              src: getSafeUrl(project.image),
              alt: `${project.title} screenshot`,
              loading: "lazy"
            }),
            el("span", { className: "swiss-work-cat", text: project.category }),
            el("span", { className: "swiss-work-open", "aria-hidden": "true", text: "↗" })
          ]),
          el("div", { className: "swiss-work-body" }, [
            el("div", { className: "swiss-work-title", text: project.title }),
            el("div", {
              className: "swiss-work-stack",
              text: project.technologies.join(" · ")
            })
          ])
        ]
      );
      card.style.setProperty("--work-delay", `${Math.min(index * 28, 220)}ms`);
      card.addEventListener("click", () => window.Portfolio.modal.openProject(project, card));
      return card;
    });

    grid.replaceChildren(...cards);
  }

  function init() {
    const projects = window.Portfolio.DATA.PROJECTS || [];
    grid = document.getElementById("works-grid");
    filterButtons = Array.from(document.querySelectorAll(".filter-link[data-filter]"));
    if (!grid) return;

    updateSummaryCounts(projects);
    render(projects, "all");

    filterButtons.forEach(btn => {
      btn.setAttribute("aria-pressed", String(btn.classList.contains("active")));
      btn.addEventListener("click", () => {
        filterButtons.forEach(other => {
          const isActive = other === btn;
          other.classList.toggle("active", isActive);
          other.setAttribute("aria-pressed", String(isActive));
        });
        render(projects, btn.dataset.filter);
      });
    });
  }

  return { init };
})();
