window.Portfolio = window.Portfolio || {};

window.Portfolio.pipeline = (function () {
  const STAGE_DURATION_MS = 2400;

  const CHECK_SVG =
    '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

  const STAGES = [
    {
      id: "requirements",
      label: "Requirements",
      detail: "acceptance criteria reviewed · edge cases mapped"
    },
    {
      id: "strategy",
      label: "Test strategy",
      detail: "risk ranked · web, mobile & API coverage scoped"
    },
    {
      id: "automation",
      label: "Automation",
      detail: "playwright · appium · webdriverio suites built"
    },
    {
      id: "ci-cd",
      label: "CI/CD",
      detail: "automated run triggered · reports & artifacts stored"
    },
    {
      id: "validation",
      label: "Validation",
      detail: "failures triaged · fixes verified with evidence"
    },
    {
      id: "release",
      label: "Release",
      detail: "release readiness confirmed · sign-off given"
    }
  ];

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function init() {
    const root = document.getElementById("quality-pipeline");
    if (!root) return;

    const buttons = Array.from(root.querySelectorAll(".pipeline-step-btn"));
    const connectors = Array.from(root.querySelectorAll(".pipeline-connector"));
    const pillEl = root.querySelector(".pipeline-stage-pill");
    const outEl = root.querySelector(".pipeline-term-out");
    const counterEl = root.querySelector(".pipeline-step-counter");
    const statusTextEl = root.querySelector(".pipeline-status-text");
    const statusDotEl = root.querySelector(".pipeline-status-dot");

    if (!buttons.length) return;

    const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    let reducedMotion = mq ? mq.matches : false;
    let activeIndex = 0;
    let isPaused = false;
    let cycle = 0;
    let timerId = null;

    function clearTimer() {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    }

    function updateStatusUI() {
      if (statusTextEl) {
        statusTextEl.textContent = reducedMotion ? "complete" : isPaused ? "paused" : "running";
      }
      if (statusDotEl) {
        statusDotEl.classList.remove("is-pass", "is-warn");
        statusDotEl.classList.add(reducedMotion ? "is-pass" : isPaused ? "is-warn" : "is-pass");
      }
    }

    function render() {
      const stage = STAGES[activeIndex];

      if (counterEl) {
        counterEl.textContent = reducedMotion
          ? `${pad(STAGES.length)} / ${pad(STAGES.length)}`
          : `${pad(activeIndex + 1)} / ${pad(STAGES.length)}`;
      }

      buttons.forEach((btn, i) => {
        const li = btn.closest(".pipeline-step");
        const node = btn.querySelector(".pipeline-node");
        if (!li || !node) return;

        const isDone = reducedMotion || i < activeIndex;
        const isActive = !reducedMotion && i === activeIndex;

        li.classList.remove("is-done", "is-active", "is-pending");
        if (isDone) {
          li.classList.add("is-done");
          node.innerHTML = CHECK_SVG;
          btn.removeAttribute("aria-current");
          btn.setAttribute("aria-label", `${STAGES[i].label}: complete`);
        } else if (isActive) {
          li.classList.add("is-active");
          node.textContent = String(i + 1);
          btn.setAttribute("aria-current", "step");
          btn.setAttribute("aria-label", `${STAGES[i].label}: in progress`);
        } else {
          li.classList.add("is-pending");
          node.textContent = String(i + 1);
          btn.removeAttribute("aria-current");
          btn.setAttribute("aria-label", `${STAGES[i].label}: pending`);
        }

        const conn = connectors[i];
        if (conn) {
          conn.innerHTML = "";
          if (isDone) {
            const bar = document.createElement("span");
            bar.className = "pipeline-connector-done";
            conn.appendChild(bar);
          } else if (isActive) {
            const bar = document.createElement("span");
            bar.className = "pipeline-connector-progress";
            bar.style.setProperty("--pipeline-duration", `${STAGE_DURATION_MS}ms`);
            if (isPaused) bar.classList.add("is-paused");
            bar.dataset.cycle = String(cycle);
            conn.appendChild(bar);
          }
        }
      });

      if (pillEl) {
        pillEl.textContent = reducedMotion ? "release" : stage.id;
      }
      if (outEl) {
        outEl.textContent = reducedMotion
          ? STAGES[STAGES.length - 1].detail
          : stage.detail;
        outEl.classList.toggle("pipeline-caret", !reducedMotion);
      }

      updateStatusUI();
    }

    function scheduleNext() {
      clearTimer();
      if (isPaused || reducedMotion) return;
      timerId = window.setTimeout(() => {
        const next = (activeIndex + 1) % STAGES.length;
        if (next === 0) cycle += 1;
        activeIndex = next;
        render();
        scheduleNext();
      }, STAGE_DURATION_MS);
    }

    function selectStage(index) {
      activeIndex = index;
      render();
      scheduleNext();
    }

    function setPaused(paused) {
      isPaused = paused;
      clearTimer();
      updateStatusUI();
      const activeBar = root.querySelector(".pipeline-connector-progress");
      if (activeBar) {
        activeBar.classList.toggle("is-paused", isPaused);
      }
      if (!isPaused) scheduleNext();
    }

    buttons.forEach((btn, i) => {
      btn.addEventListener("click", () => selectStage(i));
      btn.addEventListener("mouseenter", () => {
        activeIndex = i;
        render();
      });
    });

    root.addEventListener("mouseenter", () => setPaused(true));
    root.addEventListener("mouseleave", () => setPaused(false));
    root.addEventListener("focusin", () => setPaused(true));
    root.addEventListener("focusout", event => {
      if (!root.contains(event.relatedTarget)) {
        setPaused(false);
      }
    });

    if (mq && mq.addEventListener) {
      mq.addEventListener("change", event => {
        reducedMotion = event.matches;
        render();
        scheduleNext();
      });
    }

    render();
    scheduleNext();
  }

  return { init };
})();
