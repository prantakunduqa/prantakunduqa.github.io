window.Portfolio = window.Portfolio || {};

window.Portfolio.works = (function () {
  let root;
  let filterButtons = [];
  let currentFilter = "all";
  let selectedKey = null;

  const SVG_NS = "http://www.w3.org/2000/svg";

  function getProjectKey(project) {
    return `${project.filter}:${project.title}:${project.codeLink}`;
  }

  function inferApproach(project) {
    const tech = (project.technologies || []).map(t => String(t).toLowerCase());
    if (project.filter === "api") {
      return tech.includes("rest assured")
        ? "Rest Assured + Schema Validation"
        : "API Contract & Endpoint Validation";
    }
    if (project.filter === "manual") {
      return "Test Cases & Defect Reports";
    }
    if (tech.includes("cucumber")) {
      return "BDD (Cucumber) + POM + TestNG";
    }
    if (tech.includes("cypress")) {
      return "Cypress POM + Mocha-Chai";
    }
    if (tech.includes("appium")) {
      return tech.includes("pom")
        ? "Appium POM + TestNG + Allure"
        : "Appium + JUnit + Allure";
    }
    if (tech.includes("junit")) {
      return "JUnit + Allure Reporting";
    }
    return tech.includes("pom")
      ? "Page Object Model (POM) + Allure"
      : "Automated Regression Suite";
  }

  function inferPlatform(project) {
    const cat = String(project.category || "").toLowerCase();
    if (project.filter === "api") return "REST API Endpoints";
    if (cat.includes("mobile")) return "Mobile Application";
    if (cat.includes("web")) return "Web Application";
    return "Web & Cross-Browser";
  }

  function createSvgIcon(pathD, attrs = {}) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", attrs.className || "repo-icon");

    if (attrs.fill === "currentColor") {
      svg.setAttribute("fill", "currentColor");
    } else {
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", attrs.strokeWidth || "2.2");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
    }

    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", pathD);
    svg.appendChild(path);
    return svg;
  }

  function createGithubIcon() {
    return createSvgIcon(
      "M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z",
      { className: "repo-icon repo-icon-gh", fill: "currentColor" }
    );
  }

  function createExternalIcon() {
    return createSvgIcon("M7 17 17 7M7 7h10v10", {
      className: "repo-icon repo-icon-ext"
    });
  }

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

  function renderDetail(project, index, total) {
    const { el, getSafeUrl } = window.Portfolio.utils;
    const typeClass = `is-${project.filter || "automation"}`;

    const actionChildren = [];
    if (project.codeLink) {
      actionChildren.push(
        el(
          "a",
          {
            className: "repo-btn repo-btn-primary",
            href: getSafeUrl(project.codeLink),
            target: "_blank",
            rel: "noopener noreferrer"
          },
          [
            createGithubIcon(),
            el("span", { text: "Inspect GitHub Repo" }),
            createExternalIcon()
          ]
        )
      );
    }

    if (project.liveLink) {
      actionChildren.push(
        el(
          "a",
          {
            className: "repo-btn repo-btn-secondary",
            href: getSafeUrl(project.liveLink),
            target: "_blank",
            rel: "noopener noreferrer"
          },
          [el("span", { text: "Open Target App" }), createExternalIcon()]
        )
      );
    } else {
      actionChildren.push(
        el("span", {
          className: "repo-local-note",
          text: "Mobile / Local APK build"
        })
      );
    }

    const indexLabel = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

    return el(
      "article",
      {
        className: "repo-detail",
        "aria-live": "polite",
        "aria-label": `${project.title} QA specification`
      },
      [
        el("div", { className: "repo-detail-top" }, [
          el("div", { className: "repo-detail-head" }, [
            el("span", { className: `repo-cat-badge ${typeClass}` }, [
              el("span", { className: `repo-dot ${typeClass}`, "aria-hidden": "true" }),
              el("span", { text: project.category })
            ]),
            el("span", { className: "repo-spec-index", text: `QA SPEC · ${indexLabel}` })
          ]),

          el("div", { className: "repo-detail-intro" }, [
            el("h3", { className: "repo-detail-title", text: project.title }),
            el("p", { className: "repo-detail-desc", text: project.details })
          ]),

          el("dl", { className: "repo-spec-grid" }, [
            el("div", { className: "repo-spec-cell" }, [
              el("dt", { className: "repo-spec-key", text: "Architecture / Approach" }),
              el("dd", { className: "repo-spec-val", text: inferApproach(project) })
            ]),
            el("div", { className: "repo-spec-cell" }, [
              el("dt", { className: "repo-spec-key", text: "Target Platform" }),
              el("dd", { className: "repo-spec-val", text: inferPlatform(project) })
            ])
          ]),

          el("div", { className: "repo-stack-block" }, [
            el("div", { className: "repo-spec-key", text: "Tools & Stack" }),
            el(
              "div",
              { className: "repo-tech-list" },
              (project.technologies || []).map(tech =>
                el("span", { className: "repo-tech-chip", text: tech })
              )
            )
          ])
        ]),

        el("div", { className: "repo-detail-actions" }, actionChildren)
      ]
    );
  }

  function render(projects, filter = "all", options = {}) {
    const { el } = window.Portfolio.utils;
    const filtered = projects.filter(p => filter === "all" || p.filter === filter);

    if (!filtered.length) {
      root.replaceChildren(
        el("div", { className: "repo-empty", text: "No projects found in this category." })
      );
      return;
    }

    let selectedIndex = filtered.findIndex(p => getProjectKey(p) === selectedKey);
    if (selectedIndex === -1) {
      selectedIndex = 0;
      selectedKey = getProjectKey(filtered[0]);
    }

    const selectedProject = filtered[selectedIndex];

    const listItems = filtered.map((project, idx) => {
      const key = getProjectKey(project);
      const isActive = idx === selectedIndex;
      const typeClass = `is-${project.filter || "automation"}`;

      const itemBtn = el(
        "button",
        {
          type: "button",
          className: `repo-list-item${isActive ? " is-active" : ""}`,
          role: "option",
          "aria-selected": String(isActive),
          dataset: { key }
        },
        [
          el("span", { className: "repo-list-main" }, [
            el("span", { className: `repo-dot ${typeClass}`, "aria-hidden": "true" }),
            el("span", { className: "repo-list-copy" }, [
              el("span", { className: "repo-list-title", text: project.title }),
              el("span", { className: "repo-list-cat", text: project.category })
            ])
          ]),
          el("span", {
            className: "repo-list-arrow",
            "aria-hidden": "true",
            text: isActive ? "→" : ""
          })
        ]
      );

      itemBtn.addEventListener("click", () => {
        if (selectedKey === key) return;
        selectedKey = key;
        render(projects, currentFilter, { focusKey: key });
      });

      itemBtn.addEventListener("keydown", e => {
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        e.preventDefault();
        const delta = e.key === "ArrowDown" ? 1 : -1;
        const nextIdx = (idx + delta + filtered.length) % filtered.length;
        const nextKey = getProjectKey(filtered[nextIdx]);
        selectedKey = nextKey;
        render(projects, currentFilter, { focusKey: nextKey });
      });

      return itemBtn;
    });

    const listPane = el(
      "div",
      {
        className: "repo-explorer-list",
        role: "listbox",
        "aria-label": "QA projects list"
      },
      listItems
    );

    const detailPane = renderDetail(selectedProject, selectedIndex, filtered.length);
    root.replaceChildren(listPane, detailPane);

    if (options.focusKey) {
      const targetBtn = listPane.querySelector(`[data-key="${CSS.escape(options.focusKey)}"]`);
      if (targetBtn) {
        targetBtn.focus({ preventScroll: true });
        targetBtn.scrollIntoView({ block: "nearest" });
      }
    }
  }

  function init() {
    const projects = window.Portfolio.DATA.PROJECTS || [];
    root = document.getElementById("works-grid");
    filterButtons = Array.from(document.querySelectorAll(".filter-link[data-filter]"));
    if (!root) return;

    updateSummaryCounts(projects);

    // Default to a strong automation BDD project if present, otherwise first item
    const preferred = projects.find(p => p.title === "Kabum Ecommerce");
    if (preferred) selectedKey = getProjectKey(preferred);

    render(projects, currentFilter);

    filterButtons.forEach(btn => {
      btn.setAttribute("aria-pressed", String(btn.classList.contains("active")));
      btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter || "all";
        filterButtons.forEach(other => {
          const isActive = other === btn;
          other.classList.toggle("active", isActive);
          other.setAttribute("aria-pressed", String(isActive));
        });
        render(projects, currentFilter);
      });
    });
  }

  return { init };
})();
