window.Portfolio = window.Portfolio || {};

window.Portfolio.expertise = (function () {
  const GROUPS = [
    {
      id: "quality",
      index: "01",
      tag: "Quality",
      title: "Quality Engineering",
      summary:
        "Owning quality across the delivery lifecycle: strategy, risk, coverage and the final release call.",
      skills: [
        { name: "Risk-based testing", detail: "Focus effort where change, complexity and impact overlap." },
        { name: "Test strategy", detail: "Define what to test, how deep, and with which tooling." },
        { name: "Regression strategy", detail: "Select and maintain suites that protect critical workflows." },
        { name: "Release validation", detail: "Smoke, sanity and release-critical workflow checks." },
        { name: "QA sign-off", detail: "Evidence-based release readiness with known open risks." },
        { name: "Requirements analysis", detail: "Acceptance criteria review and gap identification." },
        { name: "Defect lifecycle", detail: "Reproduction, triage, fix validation and closure." }
      ]
    },
    {
      id: "automation",
      index: "02",
      tag: "Automation",
      title: "Test Automation",
      summary:
        "Web and mobile automation frameworks that are stable enough to trust and readable enough to maintain.",
      skills: [
        { name: "Playwright", detail: "Scalable end-to-end suites with fixtures, tracing and parallel runs." },
        { name: "Selenium & Cypress", detail: "Browser automation frameworks for regression and UI validation." },
        { name: "Appium & WebdriverIO", detail: "Android and iOS mobile app automation following industry standards." },
        { name: "Web scraping & BOT", detail: "Python, Selenium and Playwright crawlers and task automation." },
        { name: "Framework architecture", detail: "Reusable page objects and fixtures that keep suites maintainable." },
        { name: "Flake investigation", detail: "Root-causing unstable tests instead of retrying them." }
      ]
    },
    {
      id: "api",
      index: "03",
      tag: "APIs",
      title: "API & Integration",
      summary:
        "Validating what the UI cannot show: contracts, status codes, data consistency and service boundaries.",
      skills: [
        { name: "REST API testing", detail: "Manual and automated request/response validation across environments." },
        { name: "API automation", detail: "Fast regression coverage that cuts verification effort on every deploy." },
        { name: "Integration testing", detail: "Behaviour across web, mobile, backend services and third-party APIs." },
        { name: "Data validation", detail: "Backend consistency behind user-facing workflows." },
        { name: "Contract & status checks", detail: "Codes, schemas, payloads and error handling." }
      ]
    },
    {
      id: "delivery",
      index: "04",
      tag: "Delivery",
      title: "CI/CD & Delivery",
      summary:
        "Making automated checks part of the pipeline so every build tells the team something useful.",
      skills: [
        { name: "CI/CD quality gates", detail: "Scheduled and triggered automated test execution on every release." },
        { name: "Build verification", detail: "Fast smoke and pipeline health checks before deployment." },
        { name: "Failed-run triage", detail: "Separating real product defects from environment noise." },
        { name: "Regression feedback", detail: "Turning test results and reports into actionable signals." },
        { name: "Release readiness", detail: "Go/no-go input grounded in executed evidence." }
      ]
    },
    {
      id: "engineering",
      index: "05",
      tag: "Stack",
      title: "Engineering",
      summary:
        "Hands-on technical depth to design scalable frameworks, debug failures and collaborate with developers as a peer.",
      chipsOnly: true,
      skills: [
        { name: "JavaScript" },
        { name: "TypeScript" },
        { name: "Java" },
        { name: "Python" },
        { name: "Playwright" },
        { name: "Selenium" },
        { name: "Appium" },
        { name: "WebdriverIO" },
        { name: "Cypress" },
        { name: "REST APIs" },
        { name: "Git & GitHub" },
        { name: "CI/CD" }
      ]
    },
    {
      id: "leadership",
      index: "06",
      tag: "Leadership",
      title: "Leadership",
      summary:
        "Leading SQE effort, mentoring engineers and communicating release risk in language the business understands.",
      skills: [
        { name: "QA coordination", detail: "Regression planning and release-cycle ownership across teams." },
        { name: "Mentoring", detail: "Test case reviews, automation guidance and defect reporting feedback." },
        { name: "Cross-functional work", detail: "Collaborating with devs, product owners and global remote teams." },
        { name: "Risk communication", detail: "Clear release-risk reporting to stakeholders." },
        { name: "Agile quality culture", detail: "Embedding quality-first practices throughout every sprint." }
      ]
    },
    {
      id: "ai",
      index: "07",
      tag: "AI / LLM",
      title: "AI-assisted QA",
      summary:
        "Applying AI quality engineering, agentic workflows and LLM evaluations inside the daily QA loop with human review as a hard gate.",
      skills: [
        { name: "AI-assisted test strategy", detail: "Drafting scenarios from requirements and reviewing for edge cases." },
        { name: "Agentic AI & LLM evals", detail: "Evaluating reliability, accuracy and guardrails in AI workflows." },
        { name: "Automation authoring", detail: "Scaffolding and refactoring Playwright and Appium suites faster." },
        { name: "Failure triage", detail: "Summarising traces and grouping failures before root-causing." },
        { name: "Human review gates", detail: "Nothing AI produces counts as evidence until verified by an engineer." }
      ]
    }
  ];

  function createEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === "string") node.textContent = text;
    return node;
  }

  function initSwissToggle() {
    const list = document.getElementById("expertise-list");
    const toggleBtn = document.getElementById("expertise-toggle");
    if (!list || !toggleBtn) return;

    const labelEl = toggleBtn.querySelector(".swiss-index-toggle-label");
    const totalCount = list.querySelectorAll(".swiss-index-row").length;
    const totalLabel = `View all ${String(totalCount).padStart(2, "0")}`;

    toggleBtn.addEventListener("click", () => {
      const isCollapsed = list.classList.toggle("is-collapsed");
      const expanded = !isCollapsed;
      toggleBtn.setAttribute("aria-expanded", String(expanded));
      if (labelEl) labelEl.textContent = expanded ? "Show less" : totalLabel;
    });
  }

  function init() {
    initSwissToggle();

    const root = document.getElementById("expertise-explorer");
    if (!root) return;

    const tabs = Array.from(root.querySelectorAll(".exp-tab"));
    const panel = root.querySelector(".exp-panel");
    const specEl = root.querySelector(".exp-spec-pill");
    const countEl = root.querySelector(".exp-count-pill");
    const titleEl = root.querySelector(".exp-panel-title");
    const summaryEl = root.querySelector(".exp-panel-summary");
    const listEl = root.querySelector(".exp-skill-list");

    if (!tabs.length || !panel || !listEl) return;

    let activeId = GROUPS[0].id;

    function render(id) {
      const group = GROUPS.find(g => g.id === id) || GROUPS[0];
      activeId = group.id;

      tabs.forEach(tab => {
        const isSelected = tab.dataset.group === activeId;
        tab.classList.toggle("is-active", isSelected);
        tab.setAttribute("aria-selected", isSelected ? "true" : "false");
        tab.setAttribute("tabindex", isSelected ? "0" : "-1");
      });

      panel.setAttribute("aria-labelledby", `exp-tab-${group.id}`);
      if (specEl) specEl.textContent = `${group.index} · ${group.tag}`;
      if (countEl) {
        countEl.textContent = group.chipsOnly
          ? `${group.skills.length} tools`
          : `${group.skills.length} capabilities`;
      }
      if (titleEl) titleEl.textContent = group.title;
      if (summaryEl) summaryEl.textContent = group.summary;

      listEl.classList.toggle("is-chips", Boolean(group.chipsOnly));

      const frag = document.createDocumentFragment();
      group.skills.forEach((skill, i) => {
        const li = createEl("li", group.chipsOnly ? "exp-chip" : "exp-skill-card");
        li.style.setProperty("--rise-delay", `${i * 35}ms`);

        const nameWrap = createEl("span", "exp-skill-name");
        const dot = createEl("span", "exp-skill-dot");
        dot.setAttribute("aria-hidden", "true");
        nameWrap.appendChild(dot);
        nameWrap.appendChild(document.createTextNode(skill.name));
        li.appendChild(nameWrap);

        if (!group.chipsOnly && skill.detail) {
          li.appendChild(createEl("span", "exp-skill-detail", skill.detail));
        }

        frag.appendChild(li);
      });

      listEl.replaceChildren(frag);
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => {
        render(tab.dataset.group);
      });

      tab.addEventListener("keydown", event => {
        let nextIndex = null;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          nextIndex = (index + 1) % GROUPS.length;
        } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
          nextIndex = (index - 1 + GROUPS.length) % GROUPS.length;
        } else if (event.key === "Home") {
          nextIndex = 0;
        } else if (event.key === "End") {
          nextIndex = GROUPS.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          const targetId = GROUPS[nextIndex].id;
          render(targetId);
          const targetTab = document.getElementById(`exp-tab-${targetId}`);
          if (targetTab) targetTab.focus();
        }
      });
    });

    render(activeId);
  }

  return { init };
})();
