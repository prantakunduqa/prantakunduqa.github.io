window.Portfolio = window.Portfolio || {};

window.Portfolio.modal = (function () {
  let backdrop;
  let dialog;
  let img;
  let cat;
  let title;
  let desc;
  let tech;
  let actions;
  let codeLink;
  let liveLink;
  let closeBtn;
  let lastTrigger = null;

  const FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])"
  ].join(",");

  function getFocusableElements() {
    return Array.from(dialog.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      node => node.offsetParent !== null
    );
  }

  function showModal(triggerEl) {
    lastTrigger = triggerEl || document.activeElement;
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function close() {
    if (!backdrop || !backdrop.classList.contains("open")) return;
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
    dialog.classList.remove("modal-box--cert");
    document.body.style.overflow = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
    lastTrigger = null;
  }

  function handleKeydown(event) {
    if (!backdrop.classList.contains("open")) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab") return;

    const focusables = getFocusableElements();
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function openProject(project, triggerEl) {
    const { el, getSafeUrl } = window.Portfolio.utils;
    dialog.classList.remove("modal-box--cert");
    img.src = getSafeUrl(project.image);
    img.alt = `${project.title} preview`;
    cat.textContent = project.category;
    title.textContent = project.title;
    desc.textContent = project.details;
    desc.hidden = false;

    tech.replaceChildren(
      ...project.technologies.map(item => el("span", { className: "pill", text: item }))
    );
    tech.hidden = project.technologies.length === 0;

    codeLink.href = getSafeUrl(project.codeLink);
    codeLink.textContent = project.filter === "manual" ? "Project View" : "View Code";

    if (project.liveLink) {
      liveLink.href = getSafeUrl(project.liveLink);
      liveLink.hidden = false;
      liveLink.style.display = "block";
    } else {
      liveLink.removeAttribute("href");
      liveLink.hidden = true;
      liveLink.style.display = "none";
    }
    actions.hidden = false;
    showModal(triggerEl);
  }

  function openCertificate(cert, triggerEl) {
    const { getSafeUrl } = window.Portfolio.utils;
    dialog.classList.add("modal-box--cert");
    img.src = getSafeUrl(cert.image);
    img.alt = `${cert.title} certificate`;
    cat.textContent = cert.badge;
    title.textContent = cert.title;
    desc.textContent = "";
    desc.hidden = true;
    tech.replaceChildren();
    tech.hidden = true;

    if (cert.credentialUrl) {
      codeLink.href = getSafeUrl(cert.credentialUrl);
      codeLink.textContent = "Verify Credential";
      liveLink.removeAttribute("href");
      liveLink.hidden = true;
      liveLink.style.display = "none";
      actions.hidden = false;
    } else {
      codeLink.removeAttribute("href");
      actions.hidden = true;
    }
    showModal(triggerEl);
  }

  function init() {
    backdrop = document.getElementById("project-modal");
    dialog = backdrop.querySelector(".modal-box");
    img = document.getElementById("modal-img");
    cat = document.getElementById("modal-cat");
    title = document.getElementById("modal-title");
    desc = document.getElementById("modal-desc");
    tech = document.getElementById("modal-tech");
    actions = document.getElementById("modal-actions");
    codeLink = document.getElementById("modal-code");
    liveLink = document.getElementById("modal-live");
    closeBtn = document.getElementById("modal-close");

    closeBtn.addEventListener("click", close);
    backdrop.addEventListener("click", event => {
      if (event.target === backdrop) close();
    });
    document.addEventListener("keydown", handleKeydown);
  }

  return { init, openProject, openCertificate, close };
})();
